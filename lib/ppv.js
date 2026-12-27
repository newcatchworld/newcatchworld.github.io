// Pages des PPV, PLE et évènements spéciaux : tableau d'infos (champ « ppv_infos ») et tableau des résultats.
import { drapeau } from "./profil.js";

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const val = (v) => { const t = String(v ?? "").trim(); return /^[-–]*$/.test(t) ? "" : t; };
const iso = (d) => ((d instanceof Date ? d.toISOString() : String(d ?? "")).match(/^\d{4}-\d{2}-\d{2}/) || [""])[0];
const jourFr = (j) => (j === 1 ? "1er" : String(j));

function dates(debut, fin) {
  const a = iso(debut), b = iso(fin);
  if (!a) return "";
  const [ya, ma, ja] = a.split("-").map(Number), texte = `${jourFr(ja)} ${MOIS[ma - 1]} ${ya}`;
  if (!b || b === a) return texte;
  const [yb, mb, jb] = b.split("-").map(Number), fini = `${jourFr(jb)} ${MOIS[mb - 1]} ${yb}`;
  if (ya !== yb) return `${texte} – ${fini}`;
  return ma === mb ? `${jourFr(ja)} et ${fini}` : `${jourFr(ja)} ${MOIS[ma - 1]} – ${fini}`;
}

// ---------- résultats ----------
const DEF = /\sdef\.?\s/i;
const sansFormat = (t) => String(t ?? "").replace(/\*\*(.+?)\*\*/g, "$1").trim();

// Type de match quand rien n'est écrit, d'après le nombre de participants
function stipulationParDefaut(match) {
  if (!DEF.test(match) && !/\svs\.?\s/i.test(match)) return "";
  const cotes = match.replace(/\([^)]*\)/g, (x) => (/&|,|\set\s/.test(x) ? "&" : "")).split(/\sdef\.?\s|\svs\.?\s/i);
  if (cotes.some((c) => /&|\set\s/.test(c)) && !/,/.test(cotes.at(-1))) return "Tag Team Match";
  const n = cotes.reduce((s, c) => s + c.split(",").length, 0);
  return n === 2 ? "Match simple" : n === 3 ? "Triple Threat Match" : n === 4 ? "Fatal 4-Way Match" : "";
}

// Bloc « tableau » (N° | match | stipulation) -> lignes ; la 1re ligne est ignorée si c'est l'en-tête
export function lignesTableau(bloc) {
  return (bloc?.lignes || []).slice(bloc?.entete ? 1 : 0)
    .map((l) => String(l ?? "").split("|").map((c) => c.trim()))
    .filter((c) => c.slice(1).some(Boolean))
    .map(([n, match, ...reste]) => ({ n: sansFormat(n), match, stipulation: reste.filter(Boolean).join(" / ") || stipulationParDefaut(match) }));
}

// Bloc « texte » (« - <strong>Stipulation :</strong> A def. B ») -> { lignes, reste } ; reste = ce qui n'est pas un match
export function lignesTexte(html) {
  const lignes = [], reste = [];
  for (const p of String(html || "").split(/(?<=<\/p>|<\/li>)/i)) {
    const t = p.replace(/<\/?(p|ul|li)\b[^>]*>/gi, "").replace(/&nbsp;|\u00a0/g, " ").trim();
    if (!t) continue;
    const m = t.replace(/^((?:<strong>)?)\s*[-–]\s+/i, "$1").match(/^(?:<strong>(.*?)\s*:\s*<\/strong>\s*:?\s*)?(.*)$/is);
    if (!m[1] && !DEF.test(t) && !/match\s+nul/i.test(t)) { reste.push(p); continue; }
    lignes.push({ n: String(lignes.length + 1), match: m[2], stipulation: m[1] || stipulationParDefaut(m[2].replace(/&amp;/g, "&")) });
  }
  return { lignes, reste: reste.join("") };
}

// Dernier match du tableau, sans dévoiler le vainqueur : « Darth vs. Granpita »
function mainEvent(sections) {
  let dernier = null;
  for (const s of sections || []) for (const c of s?.colonnes || []) for (const b of c?.blocs || [])
    if (b?._block === "tableau") dernier = lignesTableau(b).at(-1) || dernier;
  if (!dernier) return "";
  const m = sansFormat(dernier.match);
  if (/^vainqueu/i.test(m)) return dernier.stipulation;
  return m.replace(/^match\s+nul\s+entre\s+(.*?)\s+et\s+(?=[A-Z])/i, "$1 vs. ").replace(/\s*\(c\)/gi, "").replace(DEF, " vs. ").trim();
}

// Lignes du tableau d'infos ; vide si rien n'est rempli (la page garde alors sa présentation normale)
export function infosPpv(i, sections) {
  if (!i) return [];
  const date = dates(i.date, i.date_fin), l = [];
  const ajoute = (nom, v, plus = {}) => { if (val(v)) l.push({ nom, valeur: val(v), ...plus }); };
  ajoute("Type d'évènement", i.type);
  ajoute("Année", iso(i.date).slice(0, 4));
  ajoute("Date", date);
  ajoute("Pays", i.pays, { drapeau: drapeau(i.pays) });
  ajoute("Ville", i.ville);
  ajoute("Salle", i.salle);
  ajoute("Série", i.serie, { lien: val(i.serie_lien) });
  ajoute("Diffusion", i.diffusion);
  ajoute("Durée", i.duree);
  ajoute("Theme song", i.theme);
  if (l.length) ajoute("Main event", String(i.main_event ?? "").trim() || mainEvent(sections));
  return l;
}

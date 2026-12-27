// Statistiques des superstars : lit toutes les pages de résultats et de championnats à chaque construction du site.
// Rien n'est à saisir dans les fiches : victoires, défaites, nuls, règnes et trophées se mettent à jour seuls.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

// Superstars écrites de plusieurs façons dans les résultats -> titre de leur fiche.
// (les « Anciens Noms » des fiches sont ajoutés automatiquement)
const AUTRES_NOMS = {
  "Darth Honest": "Darth", "Pector El Polo": "Pector", "Queen Hope": "Hope", "The Princess Naksyh": "Naksyh", "Hacksaw Clown": "Hacksaw",
  "Tito": "Hollywood Tito", "HollywoodTito": "Hollywood Tito", "The Titorup": "Hollywood Tito", "Sora": "Sora Knight", "Yoko Yamamoto": "Yoko Yamomoto",
};
// Équipes : les membres sont appris dans les résultats (« Équipe (A & B) »).
// Ici, seulement les équipes de 3 citées sans leurs membres.
const TRIOS = {
  "Les Petits Gigolos": ["Duc Geosta", "Kermitt", "Sundae"],
  "Les Loubards": ["Granpita", "R32", "Rider"],
  "The Killer Clowns": ["Hacksaw", "Malus", "Mumpo"],
};
const MEME_EQUIPE = { "anarchistes": "anarchists", "disciples of darkness": "disciples des tenebres", "killers clowns": "killer clowns" };

const MOIS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"];
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[“”"'’*.]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
const cleEquipe = (s) => { const k = norm(s).replace(/^(the|les|la|le) /, ""); return MEME_EQUIPE[k] || k; };
const pad = (n) => String(n).padStart(2, "0");
const jourMs = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
const ecart = (a, b) => (a && b ? Math.abs(jourMs(a) - jourMs(b)) / 864e5 : 1e6);
const isoDe = (d) => (d instanceof Date ? d.toISOString() : String(d || "")).slice(0, 10);

function fichiers(dossier) {
  if (!fs.existsSync(dossier)) return [];
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dossier, e.name);
    return e.isDirectory() ? fichiers(p) : e.name.endsWith(".md") ? [p] : [];
  });
}
function lire(f) {
  const m = fs.readFileSync(f, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  try { const data = yaml.load(m[1]) || {}; return data.brouillon ? null : { ...data, _suite: m[2] }; } catch { return null; }
}
// tous les textes d'une page, titres d'abord
function chaines(o, out = []) {
  if (typeof o === "string") out.push(o);
  else if (Array.isArray(o)) o.forEach((v) => chaines(v, out));
  else if (o && typeof o === "object") {
    const cles = Object.keys(o);
    for (const k of [...cles.filter((k) => /^titre$|^title$/.test(k)), ...cles.filter((k) => !/^titre$|^title$/.test(k))]) chaines(o[k], out);
  }
  return out;
}
const lignes = (t) => t.replace(/\s+/g, " ").replace(/<\/(li|p|tr|h\d|div)>|<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "")
  .replace(/&amp;/g, "&").replace(/&nbsp;|\u00a0/g, " ").replace(/&[a-z]+;/g, " ").replace(/\*\*(.+?)\*\*/g, "$1")
  .split("\n").map((l) => l.replace(/^\s*[-•]\s*/, "").trim()).filter(Boolean);

function trouverDate(l) {
  let m = l.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return `${m[3]}-${pad(m[2])}-${pad(m[1])}`;
  m = norm(l).match(/(\d{1,2})(?:er)? ([a-z]+) (\d{4})/);
  return m && MOIS.includes(m[2]) ? `${m[3]}-${pad(MOIS.indexOf(m[2]) + 1)}-${pad(m[1])}` : "";
}
const premiereImage = (o) => {
  if (!o || typeof o !== "object") return "";
  if (!Array.isArray(o) && (o.image || o.adresse)) return o.image || o.adresse;
  for (const v of Object.values(o)) { const i = premiereImage(v); if (i) return i; }
  return "";
};
// une seule faute de frappe de différence (« Cynnthia Garcia »)
function presque(a, b) {
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 8) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}

// ---------- lecture d'un match ----------
const DEF = /\sdef\.?\s/i;
const nettoyer = (s) => s.replace(/\*+(,\d)?\s*$/, "").replace(/\s[—→].*$/, "").replace(/\s+par (soumission|disqualification|dq|décompte).*$/i, "").trim();
const separateurs = /\s*[,&?]\s*|\s+et\s+|\s+vs\.?\s+/i;
// "Équipe (A & B) et C w/ D" -> [{equipe, membres:[A,B]}, {nom:C}]
function decouperCote(texte) {
  let t = texte.replace(/\(c\)/gi, " ").replace(/\sw\/\s.*$/i, "").replace(/\s+/g, " ").trim();
  const out = [], groupes = [];
  t = t.replace(/\(([^)]*)\)/g, (_, x) => { const n = x.split(separateurs).map((y) => y.trim()).filter(Boolean); if (n.length < 2) return " "; groupes.push(n); return `#${groupes.length - 1}#`; });
  for (const brut of t.split(separateurs)) {
    const m = brut.match(/^(.*?)\s*#(\d+)#/);
    if (m) out.push({ equipe: m[1].trim(), membres: groupes[+m[2]] });
    else if (brut.trim()) out.push({ nom: brut.trim() });
  }
  return out;
}
function lireMatch(ligne, tableau) {
  let texte = ligne, stip = "";
  if (tableau) {
    const c = ligne.split("|").map((x) => x.trim());
    let i = c.findIndex((x) => DEF.test(x) || /match\s+nul/i.test(x));
    if (i < 0) i = 1;
    texte = c[i] || ""; stip = c.filter((_, j) => j > i).join(" ");
  } else {
    const fin = ligne.search(DEF), avant = fin < 0 ? ligne : ligne.slice(0, fin), k = avant.lastIndexOf(":");
    if (k >= 0) { stip = ligne.slice(0, k).trim(); texte = ligne.slice(k + 1).trim(); }
  }
  texte = nettoyer(" " + texte);
  if (/match\s+annul/i.test(texte)) return null;
  const nul = texte.match(/match\s+nul\s+entre\s+(.*)$/i);
  if (nul) return { nul: true, stip, cotes: [decouperCote(nul[1])], c: /\(c\)/i.test(texte) ? texte.slice(0, texte.search(/\(c\)/i)) : "" };
  const d = texte.search(DEF);
  if (d >= 0) {
    const g = texte.slice(0, d), p = texte.slice(d).replace(DEF, "");
    return { stip, cotes: [decouperCote(g), decouperCote(p)], champion: /\(c\)/i.test(g) ? "g" : /\(c\)/i.test(p) ? "p" : "" };
  }
  // Battle Royale / Royal Rumble : seul le vainqueur est indiqué
  if (/battle royal|royal rumble/i.test(stip)) {
    const v = decouperCote(texte.replace(/^\s*vainqueu(r|se)s?\s*:\s*/i, ""));
    if (v.length === 1) return { stip, cotes: [v, []], seul: true };
  }
  return null;
}

// ---------- championnats ----------
function categorie(texte) {
  const t = norm(texte).replace(/iron league/g, "");
  if (!/championship|\btitle|\btitre/.test(t)) return "";
  const type = /trios/.test(t) ? "trios" : /tag team/.test(t) ? (/diamond/.test(t) ? "diamond-tag" : "tag") : /diamond/.test(t) ? "diamond"
    : /national/.test(t) ? "national" : /television|twitch|intercontinental|\btv\b/.test(t) ? "tv" : /pure/.test(t) ? "pure" : /\biron\b/.test(t) ? "iron" : "world";
  return (/women/.test(t) ? "f-" : "") + type;
}
function trophee(stip, annee) {
  const t = norm(stip);
  if (/qualif|contender|challenge(r|ur|use)/.test(t) && !/royal rumble/.test(t)) return null;
  const taille = +(t.match(/(\d+)[ -]?(?:wo)?mens? (?:battle|royal)/) || [])[1] || 0;
  if (/royal rumble/.test(t) || (/battle royal/.test(t) && taille >= 10)) return { type: "rumble", nom: `${/royal rumble/.test(t) ? "Royal Rumble" : "Battle Royale"} ${annee}` };
  if (/mallette|money in the bank|catch attack contract/.test(t) && !/cash/.test(t)) return { type: "mallette", nom: `Mallette d'opportunité ${annee}` };
  if (/\bfinale?s?\b/.test(t) && !/demi|semi|quart/.test(t)) {
    for (const n of ["King of the Ring", "Queen of the Ring", "Mixed Match Challenge", "Iron League"]) if (t.includes(n.toLowerCase())) return { type: "tournoi", nom: `${n} ${annee}` };
    if (/tournoi|tournament|\bcup\b|coupe|classic/.test(t)) return { type: "tournoi", nom: `${stip.replace(/\s*[-/:]?\s*\bfinale?s?\b\s*/i, " ").trim()} ${annee}` };
  }
  return null;
}

// ---------- calcul complet pour une fédération ----------
export function calculer({ resultats, titres, urlTitres, roster = ["src/pages/roster"] }) {
  const noms = new Map(); // nom normalisé -> titre de la fiche
  const alumni = new Set();
  const ceintures = new Map(); // page du championnat -> image de la ceinture (prise sur la fiche du champion)
  for (const f of roster.flatMap(fichiers).sort((a, b) => a.includes("alumni") - b.includes("alumni"))) {
    if (f.endsWith("index.md")) continue;
    const d = lire(f); if (!d?.title) continue;
    if (d.ceinture_image && d.ceinture_lien) ceintures.set(path.basename(d.ceinture_lien, ".html"), d.ceinture_image);
    if (!noms.has(norm(d.title))) { noms.set(norm(d.title), d.title); if (f.includes("alumni")) alumni.add(d.title); }
    for (const i of d.infos || []) if (/anciens? noms?/i.test(i?.titre || "")) for (const n of String(i.valeur || "").split(/[,/]/)) if (n.trim() && !noms.has(norm(n))) noms.set(norm(n), d.title);
  }
  for (const [a, b] of Object.entries(AUTRES_NOMS)) if (noms.has(norm(b)) && !noms.has(norm(a))) noms.set(norm(a), noms.get(norm(b)));
  const memo = new Map();
  const personne = (n) => {
    const k = norm(n);
    if (noms.has(k)) return noms.get(k);
    if (!memo.has(k)) { const p = [...noms.keys()].find((x) => presque(x, k)); memo.set(k, p ? noms.get(p) : null); }
    return memo.get(k);
  };

  // règnes
  const championnats = [];
  for (const f of titres.flatMap(fichiers)) {
    const d = f.endsWith("index.md") ? null : lire(f);
    if (d) championnats.push({ nom: d.title, image: (urlTitres.startsWith("/zpw/") ? "" : ceintures.get(path.basename(f, ".md"))) || premiereImage(d.sections) || d.vignette || d.vignette_adresse || "", url: urlTitres + path.basename(f, ".md") + ".html", ordre: d.ordre ?? 999, cat: categorie(d.title), regnes: (d.regnes || []).filter((r) => r && r.champion) });
  }

  // matchs
  const bruts = [], inconnus = new Set(), nonLus = [];
  for (const f of resultats.flatMap(fichiers)) {
    if (/[\\/](roster|articles|championships)[\\/]|iron-league\.md$/.test(f)) continue;
    const data = lire(f); if (!data) continue;
    let date = isoDe(data.ppv_infos?.date), show = data.title || ""; // PPV : date du tableau d'infos
    for (const l of chaines(data).flatMap(lignes)) {
      const estMatch = DEF.test(l) || /match\s+nul\s+entre/i.test(l);
      if (!estMatch && (l.length < 110 || /^date\s*:/i.test(l)) && !l.startsWith("http")) {
        const d = trouverDate(l);
        if (d) { date = d; if (!/^date\s*:/i.test(l)) show = l.replace(/\s*[-–:]?\s*(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}(er)?\s+[^\s\d]+\s+\d{4}).*$/, "").trim() || show; continue; }
      }
      if (!estMatch && !/battle royal|royal rumble/i.test(l)) continue;
      const m = lireMatch(l, l.includes("|"));
      if (!m) { if (estMatch) nonLus.push(l); continue; }
      if (m.seul && !personne(m.cotes[0][0].nom || "")) continue;
      if (!date) { nonLus.push("(sans date) " + l); continue; }
      bruts.push({ ...m, date, show, f, ligne: l });
    }
  }
  // composition des équipes, apprise dans les résultats et les règnes
  const equipes = new Map();
  const apprendre = (nom, membres, date) => { const k = cleEquipe(nom); if (!k) return; if (!equipes.has(k)) equipes.set(k, []); equipes.get(k).push({ date, membres, nom }); };
  for (const m of bruts) for (const c of m.cotes) for (const x of c) if (x.membres) apprendre(x.equipe, x.membres, m.date);
  for (const t of championnats) for (const r of t.regnes) for (const x of decouperCote(r.champion)) if (x.membres) apprendre(x.equipe, x.membres, isoDe(r.debut));
  for (const [n, mb] of Object.entries(TRIOS)) apprendre(n, mb, "");
  const estEquipe = (x) => !x.membres && !personne(x.nom) && equipes.has(cleEquipe(x.nom));
  const membresDe = (x, date, taille) => {
    const l = equipes.get(cleEquipe(x.nom));
    const bons = l.filter((e) => e.membres.length === taille);
    return (bons.length ? bons : l.filter((e) => e.date).length ? l.filter((e) => e.date) : l).reduce((a, b) => (ecart(b.date, date) < ecart(a.date, date) ? b : a)).membres;
  };
  // taille d'une équipe citée sans ses membres : connue si elle a toujours eu le même nombre de membres
  const tailleFixe = (x) => { const t = new Set(equipes.get(cleEquipe(x.nom)).map((e) => e.membres.length)); return t.size === 1 ? [...t][0] : 0; };
  const compte = (c) => c.reduce((n, x) => n + (x.membres ? x.membres.length : estEquipe(x) ? tailleFixe(x) || NaN : 1), 0);

  const appartenances = new Map(); // superstar -> [{date, equipe}]
  const nomEquipe = (n) => Object.keys(TRIOS).find((t) => cleEquipe(t) === cleEquipe(n)) || n;
  const actifs = (mb) => mb.filter((n) => personne(n) && !alumni.has(personne(n))).length;
  const resoudre = (m, i) => {
    const cote = m.cotes[i], adverse = m.cotes[1 - i] || [];
    const out = [];
    for (const x of cote) {
      let mb = x.membres, eq = x.equipe;
      if (estEquipe(x)) {
        const taille = (m.cotes.length > 1 && compte(adverse) - compte(cote.filter((y) => y !== x))) || 2;
        mb = membresDe(x, m.date, taille); eq = x.nom;
      }
      for (const n of mb || [x.nom]) {
        const p = personne(n);
        if (!p) inconnus.add(n);
        out.push(p || norm(n));
        if (p && eq && !/^team /i.test(eq) && actifs(mb) >= 2) { if (!appartenances.has(p)) appartenances.set(p, []); appartenances.get(p).push({ date: m.date, equipe: nomEquipe(eq) }); }
      }
    }
    return [...new Set(out)];
  };
  // le même match est souvent écrit sur plusieurs pages : il ne compte qu'une fois
  const parCle = new Map();
  bruts.forEach((m, ordre) => {
    const g = resoudre(m, 0), p = m.cotes.length > 1 ? resoudre(m, 1) : [];
    const cle = m.date + "|" + [...g, ...p].sort().join("+");
    if (!parCle.has(cle)) parCle.set(cle, new Map());
    const parPage = parCle.get(cle);
    if (!parPage.has(m.f)) parPage.set(m.f, []);
    parPage.get(m.f).push({ ...m, gagnants: g, perdants: p, ordre });
  });
  const matchs = [];
  for (const parPage of parCle.values()) {
    const pages = [...parPage.values()].sort((a, b) => b.length - a.length);
    pages[0].forEach((m, i) => {
      const memes = pages.map((x) => x[i]).filter(Boolean);
      matchs.push({ ...m, ordre: Math.min(...memes.map((x) => x.ordre)), stips: memes.map((x) => x.stip), champion: memes.map((x) => x.champion).find(Boolean) || "" });
    });
  }
  matchs.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.ordre - b.ordre));

  // par superstar
  const fiches = new Map();
  const fiche = (n) => { if (!fiches.has(n)) fiches.set(n, { matchs: [], trophees: [], regnes: [] }); return fiches.get(n); };
  const connus = new Set(noms.values());
  for (const m of matchs) {
    const ajoute = (liste, r) => { for (const n of liste) if (connus.has(n)) fiche(n).matchs.push({ date: m.date, r, show: m.show, ligne: m.ligne }); };
    ajoute(m.gagnants, m.nul ? "N" : "V"); ajoute(m.perdants, "D");
    if (!m.nul) {
      const t = m.stips.map((s) => trophee(s, m.date.slice(0, 4))).find(Boolean);
      if (t) for (const n of m.gagnants) if (connus.has(n)) fiche(n).trophees.push({ ...t, date: m.date, show: m.show });
    }
  }
  for (const t of championnats) {
    const compteur = new Map();
    for (const r of [...t.regnes].reverse()) {
      const debut = isoDe(r.debut), actuel = r.jours === undefined || r.jours === null || r.jours === "";
      const fin = actuel ? "9999" : new Date(jourMs(debut) + Number(r.jours) * 864e5).toISOString().slice(0, 10);
      const membres = decouperCote(r.champion).flatMap((x) => x.membres || [x.nom]).map(personne).filter(Boolean);
      const defenses = matchs.filter((m) => {
        if (m.date < debut || m.date > fin) return false;
        const champs = m.nul ? (m.c ? m.gagnants : []) : m.champion === "g" ? m.gagnants : [];
        if (!membres.some((n) => champs.includes(n))) return false;
        const cats = m.stips.map(categorie).filter(Boolean);
        return cats.length ? cats.includes(t.cat) : true;
      }).length;
      for (const n of membres) {
        compteur.set(n, (compteur.get(n) || 0) + 1);
        fiche(n).regnes.push({ titre: t.nom, image: t.image, url: t.url, ordre: t.ordre, numero: compteur.get(n), equipe: membres.length > 1 ? r.champion : "", brut: r, debut, actuel, evenement: r.evenement || "", defenses });
      }
    }
  }
  for (const [n, f] of fiches) {
    f.regnes.sort((a, b) => (a.debut < b.debut ? -1 : a.debut > b.debut ? 1 : 0));
    f.equipes = (appartenances.get(n) || []).sort((a, b) => (a.date < b.date ? -1 : 1));
  }
  return { fiches, matchs, inconnus: [...inconnus].sort(), nonLus, personne };
}

const total = (l) => {
  const v = l.filter((m) => m.r === "V").length, d = l.filter((m) => m.r === "D").length, n = l.length - v - d;
  return { matchs: l.length, v, d, n, ratio: l.length ? (v / l.length) * 100 : 0, ratioTexte: l.length ? ((v / l.length) * 100).toFixed(1).replace(".", ",") + " %" : "–" };
};
// Ères de la NCW : Catch Attack jusqu'en mars 2026, puis la NCW à partir de juillet 2026
const ERES = [{ nom: "NCW", debut: "2026-07-01", fin: "9999" }, { nom: "Catch Attack", debut: "0000", fin: "2026-06-30" }];
// Résumé prêt à afficher pour une fiche (la ZPW n'a qu'une seule ère)
export function resume(calcul, nom, jour, eres = ERES) {
  const f = calcul.fiches.get(calcul.personne(nom)) || { matchs: [], trophees: [], regnes: [], equipes: [] };
  const annee = jour.slice(0, 4), passes = f.matchs.filter((m) => m.date <= jour);
  const parEre = eres.map((e, i) => {
    const l = passes.filter((m) => m.date >= e.debut && m.date <= e.fin);
    const annees = [...new Set([...(i === 0 ? [annee] : []), ...l.map((m) => m.date.slice(0, 4))])].sort().reverse();
    return { nom: e.nom, ...total(l), annees: annees.map((a) => ({ annee: a, ...total(l.filter((m) => m.date.startsWith(a))) })) };
  });
  const formes = passes.slice(-5).map((m) => m.r);
  const score = formes.reduce((s, r) => s + (r === "V" ? 1 : r === "D" ? -1 : 0), 0);
  let serie = 0; const dernier = passes.at(-1)?.r;
  for (let i = passes.length - 1; i >= 0 && passes[i].r === dernier; i--) serie++;
  const recente = (f.equipes || []).filter((e) => ecart(e.date, jour) <= 183).at(-1);
  const nb = (t) => f.trophees.filter((x) => x.type === t).length;
  return {
    annee, ere: eres[0].nom, eres: parEre, actuelle: parEre[0].annees.find((a) => a.annee === annee), carriere: total(passes),
    forme: formes, dynamique: !formes.length ? "–" : score >= 2 ? "Positive" : score <= -2 ? "Négative" : "Neutre",
    serie: serie ? `${serie} ${{ V: "victoire", D: "défaite", N: "nul" }[dernier]}${serie > 1 ? "s" : ""}` : "–",
    clan: recente ? recente.equipe.replace(/^TYPE AV$/, "Type AV") : "", regnes: f.regnes, trophees: f.trophees, rumbles: nb("rumble"), mallettes: nb("mallette"), tournois: nb("tournoi"),
  };
}

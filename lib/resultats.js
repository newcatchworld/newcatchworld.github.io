// Pages de résultats d'un show (AfterShock, Uprising…) : le texte saisi dans l'administration
// (« SHOW - 20/07/2026 » puis un match par ligne, avec un tiret ou en liste à puces)
// est présenté comme une suite de shows : un titre avec la date en toutes lettres, puis une liste à puces.
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

const texteSeul = (h) => h.replace(/<[^>]+>/g, "").replace(/&nbsp;|\u00a0/g, " ").replace(/\s+/g, " ").trim();
const equilibre = (h) => (h.match(/<strong\b/gi) || []).length === (h.match(/<\/strong>/gi) || []).length;

function morceaux(html) {
  return String(html || "")
    .split(/<\/?(?:p|ul|ol|li|div|h[1-6])\b[^>]*>/i)
    .flatMap((m) => { const l = m.split(/<br\s*\/?>/i); return l.every(equilibre) ? l : [m]; })
    .map((m) => m.replace(/<strong>\s*<\/strong>/gi, "").trim())
    .filter((m) => texteSeul(m));
}

// Titre d'un show : une ligne courte, sans match, qui finit par une date (un surtitre après la date est accepté)
function titreShow(texte) {
  if (texte.length > 110 || /\sdef\.?\s/i.test(texte)) return "";
  const m = texte.match(/^([^-].*?)\s*[-–:]\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*(.*)$/);
  if (!m || +m[3] < 1 || +m[3] > 12) return "";
  return `${m[1]} – ${+m[2] === 1 ? "1er" : +m[2]} ${MOIS[m[3] - 1]} ${m[4]}${m[5] ? " " + m[5] : ""}`;
}

export function shows(html) {
  const res = [];
  for (const m of morceaux(html)) {
    const titre = titreShow(texteSeul(m));
    if (titre) { res.push({ titre, matchs: [] }); continue; }
    if (!res.length) res.push({ titre: "", matchs: [] });
    res[res.length - 1].matchs.push(m.replace(/^((?:<[^>]+>|\s)*)[-–](?:\s|&nbsp;|\u00a0)+/, "$1"));
  }
  return res;
}

// Lignes du tableau d'infos ; vide si rien n'est rempli
export function infosShow(i) {
  if (!i) return [];
  return [["Type d'évènement", i.type], ["Jour de diffusion", i.jour], ["Diffusion", i.chaine], ["Durée", i.duree], ["Theme song", i.theme]]
    .filter(([, v]) => String(v ?? "").trim())
    .map(([nom, valeur]) => ({ nom, valeur }));
}

// Découpe une page HTML en textes à traduire. Un « texte » = le contenu d'un paragraphe, d'une case, d'un titre… ;
// les balises de mise en forme (gras, liens…) qu'il contient sont remplacées par <1>…</1> dans la clé de traduction.
const EN_LIGNE = new Set(["a", "strong", "b", "em", "i", "u", "s", "span", "font", "sup", "sub", "small", "mark", "time", "abbr"]);
const TOKENS = /<!--[\s\S]*?-->|<(script|style|svg)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/gi;

export const decoder = (t) => t.replace(/&nbsp;|\u00a0|\u202f/g, " ").replace(/&#39;|&#x27;|&apos;|&rsquo;|’/g, "'").replace(/&quot;/g, '"').replace(/&laquo;/g, "«").replace(/&raquo;/g, "»")
  .replace(/&eacute;/g, "é").replace(/&egrave;/g, "è").replace(/&agrave;/g, "à").replace(/&ecirc;/g, "ê").replace(/&ccedil;/g, "ç").replace(/&lt;/g, "‹").replace(/&gt;/g, "›").replace(/&amp;/g, "&");
export const coder = (t) => t.replace(/&(?![a-z]+;|#\d+;)/gi, "&amp;").replace(/‹/g, "&lt;").replace(/›/g, "&gt;");

const estTexte = (t) => t[0] !== "<";
const nomBalise = (t) => (t.match(/^<\/?([a-z0-9]+)/i) || ["", ""])[1].toLowerCase();

// traduire(cle) -> texte anglais (avec les mêmes <1>…</1>) ou null pour laisser tel quel
export function parcourir(html, traduire, balise = (t) => t) {
  const sortie = [];
  let groupe = [];
  const vider = () => {
    if (!groupe.length) return;
    let debut = 0, fin = groupe.length;
    const vide = (t) => !estTexte(t) || !decoder(t).trim();
    while (debut < fin && vide(groupe[debut])) debut++;
    while (fin > debut && vide(groupe[fin - 1])) fin--;
    if (debut === fin) { sortie.push(...groupe.map((t) => (estTexte(t) ? t : balise(t)))); groupe = []; return; }
    // on reprend les balises du bord si leur paire est à l'intérieur
    for (;;) {
      let p = 0, min = 0;
      for (const t of groupe.slice(debut, fin)) if (!estTexte(t)) { p += t[1] === "/" ? -1 : 1; min = Math.min(min, p); }
      if (min < 0 && debut > 0) { debut--; continue; }
      if (p > 0 && fin < groupe.length) { fin++; continue; }
      break;
    }
    const coeur = groupe.slice(debut, fin), ouvrantes = [], pile = [];
    let cle = "";
    for (const t of coeur) {
      if (estTexte(t)) cle += t;
      else if (t[1] === "/") { const n = pile.pop(); cle += n ? `</${n}>` : ""; if (n) ouvrantes[n].fin = t; }
      else { ouvrantes.push(null); const n = ouvrantes.length === 1 ? (ouvrantes.push(null), 1) : ouvrantes.length - 1; ouvrantes[n] = { debut: balise(t), fin: "" }; pile.push(n); cle += `<${n}>`; }
    }
    const avant = cle.match(/^\s*/)[0], apres = cle.match(/\s*$/)[0];
    cle = decoder(cle).replace(/\s+/g, " ").trim();
    const en = traduire(cle);
    sortie.push(...groupe.slice(0, debut).map((t) => (estTexte(t) ? t : balise(t))));
    if (en === null || en === undefined || en === cle) sortie.push(...coeur.map((t) => (estTexte(t) ? t : balise(t))));
    else sortie.push(avant + coder(en).replace(/<(\/?)(\d+)>/g, (_, f, n) => (ouvrantes[n] ? (f ? ouvrantes[n].fin : ouvrantes[n].debut) : "")) + apres);
    sortie.push(...groupe.slice(fin).map((t) => (estTexte(t) ? t : balise(t))));
    groupe = [];
  };
  for (const [t] of html.matchAll(TOKENS)) {
    if (estTexte(t) || EN_LIGNE.has(nomBalise(t))) groupe.push(t);
    else { vider(); sortie.push(balise(t)); }
  }
  vider();
  return sortie.join("");
}

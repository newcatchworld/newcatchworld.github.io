// Version anglaise du site : chaque page construite en français est recopiée dans /en/ avec ses textes traduits.
//  1. textes traduits à la main : traductions/*.json ( "texte français": "texte anglais" )
//  2. sinon, règles automatiques ci-dessous (dates, statistiques, résultats, titres de Bio, pays…)
//  3. sinon, le texte reste en français. « npm run traductions » donne la liste de ce qui reste à traduire.
import fs from "node:fs";
import path from "node:path";
import { decoder, coder, parcourir } from "./html-textes.js";

const SITE = "https://newcatchworld.github.io";
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const JOURS = { lundi: "Monday", mardi: "Tuesday", mercredi: "Wednesday", jeudi: "Thursday", vendredi: "Friday", samedi: "Saturday", dimanche: "Sunday" };
const mois = (m) => { const e = MONTHS[MOIS.indexOf(m.toLowerCase())]; return m === m.toUpperCase() ? e.toUpperCase() : e; };
const M = MOIS.join("|");
const s = (n) => (Number(n) === 1 ? "" : "s");

export function chargerTextes(dossier = "traductions") {
  const t = new Map();
  if (fs.existsSync(dossier)) for (const f of fs.readdirSync(dossier).filter((x) => x.endsWith(".json")).sort())
    for (const [fr, en] of Object.entries(JSON.parse(fs.readFileSync(path.join(dossier, f), "utf8")))) t.set(decoder(fr).replace(/\s+/g, " ").trim(), en);
  return t;
}

// ---------- lieux ----------
const PAYS = new Map();
{
  const fr = new Intl.DisplayNames(["fr"], { type: "region" }), en = new Intl.DisplayNames(["en"], { type: "region" });
  for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
    const c = String.fromCharCode(a, b), n = fr.of(c);
    if (n !== c && !PAYS.has(n)) PAYS.set(n, en.of(c));
  }
  for (const [n, e] of Object.entries({
    "États-Unis": "United States", "Etats-Unis": "United States", "Angleterre": "England", "Écosse": "Scotland", "Ecosse": "Scotland", "Pays de Galles": "Wales", "Irlande du Nord": "Northern Ireland",
    "Phillipines": "Philippines", "Salvador": "El Salvador", "Porto Rico": "Puerto Rico", "Egypte": "Egypt", "Hollande": "Netherlands", "Turquie": "Turkey",
    "Californie": "California", "Floride": "Florida", "Louisiane": "Louisiana", "Pennsylvanie": "Pennsylvania", "Virginie": "Virginia", "Géorgie": "Georgia", "Caroline du Nord": "North Carolina", "Caroline du Sud": "South Carolina", "Nouveau-Mexique": "New Mexico", "Hawaï": "Hawaii", "Québec": "Quebec", "Transylvanie": "Transylvania",
    "Londres": "London", "Bruxelles": "Brussels", "Lisbonne": "Lisbon", "Le Caire": "Cairo", "Le Cap": "Cape Town", "Athènes": "Athens", "Séoul": "Seoul", "Bucarest": "Bucharest", "Barcelone": "Barcelona", "Manille": "Manila", "Montréal": "Montreal", "Rome": "Rome", "Milan": "Milan", "Naples": "Naples", "Varsovie": "Warsaw", "Moscou": "Moscow", "Genève": "Geneva", "Pékin": "Beijing", "Vienne": "Vienna", "Athenes": "Athens", "New-York": "New York", "Bâton-Rouge": "Baton Rouge", "Colombus": "Columbus", "Copenhague": "Copenhagen", "Alger": "Algiers", "Marrakech": "Marrakesh", "Mexico": "Mexico City",
  })) PAYS.set(n, e);
  for (const n of ["Mali", "Niger", "Jersey"]) if (!PAYS.has(n)) PAYS.set(n, n);
}
const lieu = (t) => {
  const p = t.split(/\s*,\s*/);
  return p.length <= 4 && p.some((x) => PAYS.has(x)) && p.every((x) => x.length < 40) ? p.map((x, i) => (p.length > 1 && i === p.length - 1 && x === "Mexico" ? "Mexico" : PAYS.get(x) ?? x)).join(", ") : null;
};

// ---------- mots courts : traduits seulement quand ils forment tout le texte ----------
const MOTS = {
  "Évènements": "Events", "Historique des Championnats": "Championship History", "Résultats": "Results", "RÉSULTATS": "RESULTS", "Voir tout": "View all", "Voir l'évènement": "View event", "PLUS DE NEWS": "MORE NEWS",
  "À regarder en direct sur": "Watch live on", "Aucun évènement à venir pour le moment.": "No upcoming events at the moment.", "Prochains évènements": "Upcoming Events", "Matchs prévus": "Scheduled Matches", "Date à venir": "Date to be announced", "DATE À VENIR": "DATE TO BE ANNOUNCED",
  "Vainqueurs": "Winners", "VAINQUEUR": "WINNER", "VAINQUEUSE": "WINNER", "Vainqueur": "Winner", "Vainqueuse": "Winner", "Numéro": "Number", "N°": "No.", "Entrant": "Entrant", "Ordre d'élimination": "Order of Elimination", "Éliminé par": "Eliminated By", "Élimination(s)": "Eliminations", "Durée": "Duration", "Édition": "Edition", "ÉDITION": "EDITION", "RÉSULTAT": "RESULT", "Résultat": "Result", "MATCH": "MATCH", "Victoire": "Win", "Défaite": "Loss", "Hommes": "Men", "Femmes": "Women", "Ville": "City", "Date": "Date",
  "Type d'évènement": "Event Type", "Année": "Year", "Pays": "Country", "Salle": "Venue", "Série": "Series", "Diffusion": "Broadcast", "Theme song": "Theme Song", "Main event": "Main Event", "Jour de diffusion": "Broadcast Day", "Show hebdomadaire": "Weekly Show", "Évènement spécial": "Special Event", "Tableau des résultats": "Results Table", "Match": "Match", "Matchs": "Matches", "Stipulation": "Stipulation", "Titre vacant": "Vacant", "Passage à la NCW": "Transition to NCW", "Passage de Catch Attack à la NCW": "Transition from Catch Attack to NCW", "Changement de Fédération": "Promotion Change",
  "Femme": "Female", "Homme": "Male", "Genre": "Gender", "Clan": "Faction", "Contrat restant": "Contract Left", "Contrat": "Contract", "Dynamique": "Momentum", "Statistiques": "Statistics", "Accomplissements": "Accomplishments", "Bio": "Bio", "Négative": "Negative", "Neutre": "Neutral", "Positive": "Positive", "Expiré": "Expired", "Dernier jour": "Last day", "Carrière": "Career", "Ratio carrière": "Career Ratio", "Victoires": "Wins", "Défaites": "Losses", "Nuls": "Draws", "Ratio": "Ratio", "Total": "Total", "Série en cours": "Current Streak", "Bilan par année": "Record by Year", "Ère NCW": "NCW Era", "Ère Catch Attack": "Catch Attack Era", "Ère ZPW": "ZPW Era", "Règnes": "Reigns", "Règnes de champion": "Championship Reigns", "Mallettes": "Briefcases", "Tournois": "Tournaments", "Autres accomplissements": "Other Accomplishments", "Aucun match": "No matches", "Aucun accomplissement pour le moment.": "No accomplishments yet.",
  "Infos du profil": "Profile Info", "Née le": "Born", "Né le": "Born", "Âge": "Age", "Nationalité": "Nationality", "Lieu de naissance": "Birthplace", "Ville d'origine": "Hometown", "Pays Natal": "Country of Birth", "Taille": "Height", "Poids": "Weight", "Prise de finition": "Finisher", "Surnom": "Nickname", "Surnoms": "Nicknames", "Palmarès": "Accolades", "Équipes": "Teams", "Manager de": "Manager of", "General Manager de": "General Manager of", "Anciens Noms": "Former Names", "Autres Noms": "Other Names", "Ancien nom": "Former name", "Le côté obscur": "The Dark Side", "Le Côté Obscur": "The Dark Side", "Nulle part en Particulier": "Nowhere in Particular",
  "Roster complet": "Full Roster", "Tous": "All", "Voir les Alumnis": "View Alumni", "Aucune superstar ne correspond.": "No superstar matches.", "Recherche": "Search", "Rechercher": "Search", "Votre recherche": "Search the site", "Accueil": "Home", "Remonter en haut": "Back to top", "Lecteur vidéo": "Video player", "Fermer la vidéo": "Close video", "Aujourd'hui": "Today", "Programme": "Schedule", "Actuel": "Current", "Actuelle": "Current", "Ceinture": "Title belt", "Biographie": "Biography", "Finale :": "Final:",
  "Les prochains matchs seront annoncés bientôt.": "The next matches will be announced soon.", "Lundi": "Monday", "Jeudi": "Thursday", "Sur Twitch": "On Twitch",
};

// ---------- règles : appliquées dans l'ordre aux textes courts et aux résultats ----------
const REGLES = [
  // dates
  [new RegExp(`\\b(\\d{1,2}) et (\\d{1,2}) (${M}) (\\d{4})`, "gi"), (_, a, b, m, y) => `${a} and ${b} ${mois(m)} ${y}`],
  [new RegExp(`(?<![\\d/])(\\d{1,2})(?:er)? (${M})(?![a-zà-ÿ])`, "gi"), (_, j, m) => `${j} ${mois(m)}`],
  [new RegExp(`(?<![a-zà-ÿ])(${M}) (\\d{4})`, "gi"), (_, m, y) => `${mois(m)} ${y}`],
  [/(?<![\d/])(\d{1,2})\/(\d{1,2})\/(\d{4})/g, (x, j, m, y) => (+m >= 1 && +m <= 12 ? `${+j} ${MONTHS[m - 1]} ${y}` : x)],
  [/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/gi, (x) => { const e = JOURS[x.toLowerCase()]; return x === x.toUpperCase() ? e.toUpperCase() : e; }],
  [/^Le (?=\d)/, ""], [/^à (?=\d{2}:\d{2}$)/, "at "], [/^(\d{2})H(\d{2})$/, "$1:$2"],
  [/^Du (\d.*?\d{4}) au (\d.*\d{4})$/, "From $1 to $2"], [/([-→]) Aujourd'hui$/, "$1 Today"],
  // nombres
  [/(\d+)(\+?) jours?\b/g, (_, n, p) => `${n}${p} day${p ? "s" : s(n)}`], [/(\d+) semaines?\b/g, (_, n) => `${n} week${s(n)}`],
  [/(\d+) défenses?\b/g, (_, n) => `${n} defense${s(n)}`], [/^(\d+) victoires?$/, (_, n) => `${n} win${s(n)}`], [/^(\d+) défaites?$/, (_, n) => `${n} loss${n === "1" ? "" : "es"}`], [/^(\d+) nuls?$/, (_, n) => `${n} draw${s(n)}`],
  [/\((\d+) ans\)/g, "(age $1)"], [/^(\d+) ans$/, "$1 years old"], [/ : (\d+) Fois$/i, (_, n) => `: ${n} Time${s(n)}`], [/^(\d),(\d{2}) m$/, "$1.$2 m"], [/(\d),(\d) %/g, "$1.$2%"], [/^(\d+) %$/, "$1%"], [/(\*),(\d)/g, "$1.$2"], [/^1h30 environ$/, "Approx. 1h30"],
  [/^(\d) derniers matchs$/, "Last $1 matches"], [/^Derniers matchs$/, "Recent matches"], [/^Épisode/i, "Episode"], [/^Semaine (\d+)/, "Week $1"], [/Demi-Finales?/gi, "Semifinal"],
  // fiches
  [/^Victoires (.*?) (\d{4})$/, "$1 Wins $2"], [/^Défaites (.*?) (\d{4})$/, "$1 Losses $2"], [/^Nuls (.*?) (\d{4})$/, "$1 Draws $2"], [/^Règne n°(\d+)/, "Reign No. $1"], [/^Bilan (?=\d{4}$)/, "Record "], [/– Historique des règnes$/, "– Title History"],
  // titres des rubriques de Bio
  [/^Rivalité (?:avec|contre) /, "Rivalry with "], [/(?<=[,\s])rivalité (?:avec|contre) /gi, "Rivalry with "], [/^Débuts et /, "Debut and "], [/^Débuts avec /, "Debut with "], [/^Débuts en solo/i, "Singles Debut"], [/^Débuts(?=[ ,(]|$)/, "Debut"],
  [/Retour en solo/gi, "Return to Singles Competition"], [/^Retour /, "Return "], [/(?:et|puis) perte du titre/gi, "and Title Loss"], [/Perte du (Women's National Championship|[A-Z][\w' ]*Championship)/, "Loss of the $1"], [/Perte du titre/gi, "Title Loss"], [/Course aux? titres?/gi, "Title Chase"], [/Course au (?=[A-Z])/, "Chase for the "],
  [/^Fin de /, "End of "], [/^Fin des /, "End of the "], [/(?<= )Fin des /, "End of the "], [/puis membre de /gi, "then Member of "], [/ membre de la /gi, " Member of the "], [/^Alliance avec /, "Alliance with "], [/ alliance avec /gi, " Alliance with "], [/Finaliste du /g, "Finalist of "], [/^Face-à-face avec /, "Face-Off with "], [/^Victoire à /, "Victory at "], [/^Transformation et /, "Transformation and "], [/ et Retraite/, " and Retirement"], [/^Diverses matchs/, "Various Matches"], [/^Statistiques à /, "Statistics at "], [/with les Loubards/g, "with Les Loubards"], [/ puis /g, " then "], [/^Mallette d'opportunité/, "Opportunity Briefcase"],
  // pages et résultats
  [/^Ratio NCW (\d{4})$/, "NCW Ratio $1"],
  [/^RÉSULTATS DES MATCHS :$/, "MATCH RESULTS:"], [/\bLes Anarchist(?:e)?s\b/g, "The Anarchists"], [/\bBruxelles\b/g, "Brussels"], [/\bLisbonne\b/g, "Lisbon"], [/^Vainqueurs \| /, "Winners | "], [/\b(Challenge|Ring) Finale\b/g, "$1 Final"], [/^Finale\b/, "Final"],
  [/^Résultats NCW \|/, "NCW Results |"], [/^R[ée]sultats (?:de )?(.+?) \| (\d{4})$/i, "$1 Results | $2"], [/^RÉSULTATS (?:DES |DE )?(.+)$/, "$1 RESULTS"], [/^Résultats \| /, "Results | "], [/^Résultats de (.+)$/, "$1 Results"], [/^Résultats (?=[A-Z])/, "Results "], [/^Accueil \| /i, (x) => (x === x.toUpperCase() ? "HOME | " : "Home | ")], [/^Évènements \| /, "Events | "], [/^Historique des Championnats \| /, "Championship History | "], [/^Carte du (Saturday|Sunday)$/, "$1 Card"], [/Site Officiel/g, "Official Site"], [/^Regarder sur (Twitch|YouTube|Kick)$/, "Watch on $1"], [/^Vidéo (\d)/, "Video $1"], [/^Ancien nom :/i, "Former Name:"], [/^Anciens noms :/i, "Former Names:"], [/Cash-in de /g, "Cash-in by "],
  [/Match simple/gi, "Singles Match"], [/Match nul entre (.+?) et (?=[^,&]+$)/i, "Draw between $1 and "], [/Match nul entre /i, "Draw between "], [/Match annulé entre (.+) et /, "Match cancelled: $1 vs. "], [/Vainqueu(?:r|se)s? :/g, "Winner:"], [/Match pour les? /g, "Match for the "], [/\(double décompte(?: à l'| )extérieur\)/g, "(double count-out)"], [/Arbitre Spécial/g, "Special Guest Referee"], [/challenger n°1 au /g, "No. 1 Contender for the "], [/ par soumission/g, " by submission"], [/Le gagnant affrontera (.+?) pour le Vacant (.+?) à /g, "Winner faces $1 for the Vacant $2 at "], [/La? gagnante? devient challengeuse pour le titre mondial/g, "Winner becomes No. 1 Contender for the World Title"], [/Le gagnant devient challengeur pour le titre mondial/g, "Winner becomes No. 1 Contender for the World Title"], [/^Promo de /, "Promo by "], [/^« (.+) » de (.+)$/, "“$1” by $2"], [/\bVacante?\b/g, "Vacant"],
  [/ et (?=[A-Z0-9"“(])/g, " and "], [/ :(?=\s|$)/g, ":"], [/« ?/g, "“"], [/ ?»/g, "”"],
];
const FRANCAIS = /[àâçèêëîïôûùœ]|é|(^|[^a-z])(le|la|les|de|du|des|un|une|et|en|au|aux|par|pour|sur|dans|avec|ans|jours?|semaines?|est|son|sa|ses|qui|que|il|elle|d'|l'|contre|victoires?|match nul|gagne|devient|restera|nouve(?:au|aux|lle|lles)|deux|trois|quatre|cette|anciens?|anciennes?|premi[eè]re?s?|finale|principaux|annonce|tous|toutes?|mais|sans|gagner|histoire)([^a-z]|$)/i;
// noms propres qui restent en français
const NOMS = /Un-Pretty-Her|Crushing Finale|Zénith Nantes Métropole|Les Petits Gigolos|Les Visiteurs|(?:Les|La) Rési?i?s[it]*ance|Les Loubards|Les Disciples des Ténèbres|Les Anarchist(?:e)?s|L'Ascension Ultime|Mylène Farmer|Régis|Le Batman|Coup de Gr[âa]ce|Palais des Sports[\w ]*|Zénith[\w' ]*|Stade[\w'é -]*|Arènes d[\w'îe ]*|Arkéa Arena|(?:Paris[-–])?La Défense(?: Arena)?|Le Dôme|Orange Vélodrome|Nîmes|Villeneuve-d'Ascq|Aix-en-Provence|Clermont-Ferrand|Noche de Leyendas|El [\w ]+|Cruz Del Toro|T[ée]l[ée]vision|Tour of the Islands|Sir[eè]ne|b[ée]b[ée]/g;
export const sembleFrancais = (t) => FRANCAIS.test(t.replace(/<\/?\d+>/g, " ").replace(NOMS, " "));

// « Clara a remporté le Women's National Championship pour la 2e fois en battant X dans un Y Match lors d'Uprising. »
const rang = (n) => n + (/1[123]$/.test(n) ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th");
const liste = (t) => t.replace(/ (?:et|puis) (?=\S+(?: \S+){0,3}$)/, " and ");
const un = (m) => (/^(?:8|11|18|[AEIOU])/i.test(m) ? "an " : "a ") + m;
function regne(t) {
  let m = t.match(/^(.+?) (?:a|ont) remporté (?:le (.+? Championship)|le titre alors (vacant))(?: pour la (\d+)e fois)?(?: en battant (.+?))?(?: dans un (.+? Match))? lors (?:de |d'|du )(.+)\.$/);
  let premier = false;
  if (!m) {
    m = t.match(/^(.+?) (?:est|sont) devenue?s? (?:le premier|la première|les premiers|les premières) (?:champion(?:ne)?s? de l'histoire du )?(.+?)( de l'histoire)?()(?: en (?:battant|remportant) (.+?))?(?: dans un (.+? Match))? lors (?:de |d'|du )(.+)\.$/);
    premier = true;
  }
  if (!m || m[5] && /\b(?:face|avec|lors)\b/.test(m[5]) && !/Match face à/.test(m[5])) return null;
  const [, qui, titre, , fois, , match, ou] = m, sur = /^(?:AfterShock|Uprising|Extreme Attack|Catch Attack)/i.test(ou) ? "on" : "at";
  let battu = m[5] ? liste(m[5]) : "";
  if (/^un /.test(battu)) battu = battu.replace(/^un (.+? Match) face à /, (_, x) => `by winning ${un(x)} against `); else if (battu) battu = "by defeating " + battu;
  const pluriel = /(?:ont|sont)/.test(t.slice(qui.length, qui.length + 6));
  const debut = premier ? `${qui} became the first ${/Championship/.test(titre) ? `${titre.replace(/Championship$/, "Champion")}${pluriel ? "s" : ""}` : titre} in history` : `${qui} won the ${m[3] ? "vacant title" : titre}${fois ? ` for the ${rang(fois)} time` : ""}`;
  return `${debut}${battu ? " " + battu : ""}${match ? ` in ${un(match)}` : ""} ${sur} ${ou.replace(/ :/g, ":")}.`;
}

function auto(t) {
  if (MOTS[t]) return MOTS[t];
  const r = regne(t);
  if (r) return r;
  const l = lieu(t);
  if (l) return l;
  for (const [de, vers] of REGLES) t = t.replace(de, vers);
  return t;
}

export function traducteur(textes, manque = () => {}) {
  const net = (t) => t.replace(/<\/?\d+>/g, "");
  return function traduire(cle) {
    const direct = textes.get(cle);
    if (direct !== undefined) return direct;
    // l'Ère, les résultats « V N D » des derniers matchs
    if (/^<1>(?:\d )?derniers matchs/i.test(cle)) return cle.replace(/<1>(.*?)<\/1>/, (_, t) => `<1>${auto(t)}</1>`).replace(/>([VDN])</g, (_, r) => `>${{ V: "W", D: "L", N: "D" }[r]}<`);
    // « - texte » en liste : on cherche aussi sans le tiret
    const sansTiret = cle.replace(/^- /, "");
    if (sansTiret !== cle && textes.has(sansTiret)) return "- " + textes.get(sansTiret);
    const morceaux = cle.split(/(<\/?\d+>)/);
    let en = cle;
    const court = net(cle).length < 130 || regne(cle) || /\sdef\.? /.test(cle);
    if (court) en = morceaux.map((m, i) => {
      if (i % 2 || !m.trim()) return m;
      const b = m.trim(), traduit = textes.get(b) ?? auto(b);
      return m.match(/^\s*/)[0] + traduit + m.match(/\s*$/)[0];
    }).join("");
    // pas de phrase à moitié traduite : si une règle n'a pas suffi, le texte reste entièrement en français
    if (sembleFrancais(en)) { manque(cle, en); return null; }
    return en;
  };
}

// ---------- pages ----------
const DRAPEAU_FR = '<svg viewBox="0 0 60 40" width="24" height="16" aria-hidden="true"><path fill="#fff" d="M0 0h60v40H0z"/><path fill="#0055a4" d="M0 0h20v40H0z"/><path fill="#ef4135" d="M40 0h20v40H40z"/></svg>';

export function versionAnglaise(pages, sortie, prefixe = "/") {
  const base = prefixe.replace(/\/$/, ""), textes = chargerTextes(), manquants = new Map();
  const html = pages.filter((p) => p.url && /\.html$/.test(p.outputPath) && typeof p.content === "string");
  const urls = new Set(html.map((p) => p.url));
  let page = "";
  const traduire = traducteur(textes, (fr, en) => { if (!manquants.has(fr)) manquants.set(fr, { page, en }); });
  const simple = (t) => { const en = traduire(decoder(t).replace(/\s+/g, " ").trim()); return en === null ? t : coder(en).replace(/"/g, "&quot;"); };
  // lien interne vers une page du site -> même page en anglais
  const lien = (h) => {
    const r = h.startsWith(SITE + "/") ? h.slice(SITE.length) : h.startsWith(base + "/") ? h.slice(base.length) : null;
    if (r === null) return h;
    const [, chemin, suite] = r.match(/^([^?#]*)(.*)$/);
    let c = chemin; try { c = decodeURI(chemin); } catch { /* adresse mal écrite : laissée telle quelle */ }
    const u = [chemin, c, c + "/"].find((x) => urls.has(x));
    return u ? `${base}/en${u}${suite}` : h;
  };
  const balise = (t) => {
    if (/^<(script|style|svg)\b/i.test(t) || t[1] === "/" || t[1] === "!") return t;
    if (!/\shreflang=/.test(t)) t = t.replace(/(\s(?:href|action)=")([^"]*)"/g, (_, a, h) => a + lien(h) + '"');
    t = t.replace(/(\s(?:alt|title|aria-label|placeholder)=")([^"]+)"/g, (_, a, v) => a + simple(v) + '"');
    if (/^<meta\b/i.test(t) && /(?:name="description"|property="og:title")/.test(t)) t = t.replace(/(\scontent=")([^"]*)"/, (_, a, v) => a + simple(v) + '"');
    return t;
  };
  const enAnglais = new Map();
  for (const p of html) {
    page = p.url;
    let h = p.content.replace('<html lang="fr">', '<html lang="en">');
    h = h.replace(/<li class="nav-langue">[\s\S]*?<\/li>/g, "<!--langue-->").replace(/<script data-langue>[\s\S]*?<\/script>/, "");
    h = parcourir(h, traduire, balise);
    h = h.replace(/<!--langue-->/g, `<li class="nav-langue"><a href="${base}${p.url}" hreflang="fr" lang="fr" aria-label="Version française" title="Version française" onclick="try{localStorage.setItem('langue','fr')}catch(e){}">${DRAPEAU_FR}</a></li>`);
    if (/\/recherche\/$/.test(p.url)) h = h.replace("/recherche.json'", "/en/recherche.json'").replace("' résultat(s) pour « ' + q + ' »'", "' result(s) for “' + q + '”'");
    enAnglais.set(p.url, h);
    const f = path.join(sortie, "en", p.url.endsWith("/") ? p.url + "index.html" : p.url);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, h);
  }
  // recherche : même liste de pages, avec les textes anglais
  const index = pages.find((p) => p.url === "/recherche.json");
  if (index) {
    const contenu = (u) => {
      let h = (enAnglais.get(u) || "").split(/<main\b[^>]*>/)[1]?.split("</main>")[0] || "";
      const bio = h.indexOf('id="bio"');
      if (bio > 0) h = h.slice(h.indexOf(">", bio) + 1);
      return decoder(h.replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 3000);
    };
    const liste = JSON.parse(index.content).map((p) => ({ ...p, titre: traduire(decoder(p.titre).replace(/\s+/g, " ").trim()) ?? p.titre, texte: contenu(p.url.slice(base.length)), url: lien(p.url), ...(p.zpw ? { zpw: lien(p.zpw) } : {}) }));
    fs.writeFileSync(path.join(sortie, "en", "recherche.json"), JSON.stringify(liste));
  }
  return manquants;
}

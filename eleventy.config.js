import { HtmlBasePlugin } from "@11ty/eleventy";
import { versionAnglaise } from "./lib/anglais.js";
import { ironLeague } from "./lib/iron-league.js";
import { lignesProfil } from "./lib/profil.js";
import { infosPpv, lignesTableau, lignesTexte } from "./lib/ppv.js";
import { infosShow, shows } from "./lib/resultats.js";
import { calculer, resume } from "./lib/statistiques.js";

// URL d'une page à partir de son fichier : src/pages/roster/jason-x.md -> /pages/roster/jason-x.html
function urlFromInput(inputPath) {
  let p = inputPath.replace(/\\/g, "/").replace(/^\.\/src\//, "").replace(/^src\//, "");
  if (p === "index.md") return "/";
  if (p.endsWith("/index.md")) return "/" + p.slice(0, -"index.md".length);
  return "/" + p.replace(/\.md$/, ".html");
}

function parentOf(url) {
  if (!url || url === "/") return null;
  const u = url.endsWith("/") ? url.slice(0, -1) : url;
  return u.slice(0, u.lastIndexOf("/") + 1);
}

const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

function parseDate(d) {
  if (!d) return null;
  if (d instanceof Date) return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
  const m = String(d).match(/(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  return { y: +m[1], m: +m[2], d: +m[3], h: m[4] ? +m[4] : null, mi: m[5] ? +m[5] : null };
}
const pad = (n) => String(n).padStart(2, "0");
// Date du jour à Paris (AAAA-MM-JJ), au moment de la construction du site
function aujourdhui() {
  return new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());
}
const estPasse = (d) => { const k = dateKey(d); return k !== "" && k.slice(0, 10) < aujourdhui(); };

function dateKey(d) {
  const p = parseDate(d);
  return p ? `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h ?? 0)}:${pad(p.mi ?? 0)}` : "";
}

// Deux fédérations sur le même site : la NCW à la racine, la ZPW dans /zpw/.
// Le champ "federations" (ncw, zpw) des fiches, actualités et évènements dit où ils apparaissent ; vide = NCW.
const estZpw = (url) => String(url || "").startsWith("/zpw/");
function federations(data) {
  const v = data?.federations, f = [];
  if (typeof v === "string") { if (v) f.push(v); }
  else for (let i = 0; i < (v?.length || 0); i++) f.push(String(v[i]));
  return f.length ? f : ["ncw"];
}
const zpwSeul = (data) => { const f = federations(data); return f.includes("zpw") && !f.includes("ncw"); };
const RUBRIQUES_ZPW = [["pages/roster/", "roster/"], ["pages/articles/", "articles/"], ["agenda/", "evenements/"]];
// Adresse d'un contenu partagé dans la partie ZPW (null si ce type de contenu ne se partage pas)
function adresseZpw(inputPath) {
  const p = inputPath.replace(/\\/g, "/").replace(/^\.\//, "").replace(/^src\//, "");
  for (const [de, vers] of RUBRIQUES_ZPW)
    if (p.startsWith(de) && p.endsWith(".md") && !p.endsWith("/index.md")) return "/zpw/" + vers + p.slice(de.length).replace(/\.md$/, ".html");
  return null;
}
// Adresse d'une page dans la partie ZPW, ou null si elle n'y est pas
function urlZpw(p) {
  if (estZpw(p.url)) return p.url;
  return federations(p.data).includes("zpw") ? adresseZpw(p.inputPath) : null;
}
const dansRubriqueZpw = (rubrique) => (p) => { const u = urlZpw(p); return !!u && u.startsWith(rubrique) && u !== rubrique; };

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Les pages marquées "brouillon" ne sont pas publiées
  eleventyConfig.addPreprocessor("brouillons", "md", (data) => {
    if (data.brouillon) return false;
    // Évènements passés : retirés du site automatiquement (le site est reconstruit chaque nuit)
    if (data.page?.inputPath?.includes("/agenda/") && estPasse(data.date)) return false;
  });

  // Version anglaise : chaque page est recopiée et traduite dans /en/ (lib/anglais.js, textes dans traductions/)
  eleventyConfig.addWatchTarget("./traductions/");
  eleventyConfig.on("eleventy.after", ({ directories, results }) => {
    let manquants;
    try { manquants = versionAnglaise(results, directories.output, process.env.PATH_PREFIX || "/"); }
    catch (e) { console.error("[anglais] version anglaise non créée, le site français est publié normalement :", e); return; }
    if (process.env.TRADUCTIONS) console.log(manquants.size ? [...manquants].map(([fr, m]) => `${m.page}\n   ${fr}`).join("\n") : "Tout est traduit.");
    else if (manquants.size) console.log(`[anglais] ${manquants.size} texte(s) pas encore traduit(s) : npm run traductions`);
  });

  eleventyConfig.addPassthroughCopy("src/medias");
  eleventyConfig.addPassthroughCopy("src/assets");

  // Toutes les pages de contenu (fichiers .md)
  eleventyConfig.addCollection("contenu", (api) =>
    api.getFilteredByGlob("src/**/*.md").filter((p) => p.url && !p.inputPath.includes("/_"))
  );

  // Contenus présents dans les deux fédérations : une 2e page est créée aux couleurs de la ZPW (src/zpw-partage.njk)
  eleventyConfig.addCollection("partagesZpw", (api) =>
    api.getFilteredByGlob(["src/pages/**/*.md", "src/agenda/*.md"]).filter((p) => p.url && !estZpw(p.url) && urlZpw(p))
  );

  // Lien et photo d'une fiche selon la fédération de la page affichée
  eleventyConfig.addFilter("lienFed", (p, url) => (estZpw(url) && urlZpw(p)) || p.url);
  eleventyConfig.addFilter("urlZpw", (p) => urlZpw(p));
  eleventyConfig.addFilter("photoFed", (p, url) => (estZpw(url) && (p.data.photo_zpw || p.data.photo_zpw_adresse)) || p.data.photo);

  eleventyConfig.addGlobalData("eleventyComputed", {
    // image envoyée OU adresse d'une image en ligne
    image: (data) => data.image || data.image_adresse,
    photo: (data) => data.photo || data.photo_adresse || data.photo_zpw || data.photo_zpw_adresse,
    vignette: (data) => data.vignette || data.vignette_adresse,
    permalink: (data) => {
      if (data.permalink !== undefined && !String(data.page.inputPath).endsWith(".md")) return data.permalink;
      if (String(data.page.inputPath).endsWith(".md")) {
        const url = (zpwSeul(data) && adresseZpw(data.page.inputPath)) || urlFromInput(data.page.inputPath);
        return url.endsWith("/") ? url + "index.html" : url;
      }
      return data.permalink;
    },
    layout: (data) => {
      if (data.layout) return data.layout;
      if (!String(data.page.inputPath).endsWith(".md")) return undefined;
      return String(data.page.inputPath).replace(/\\/g, "/").includes("/agenda/") ? "evenement.njk" : "page.njk";
    },
  });

  // Sous-pages directes d'une rubrique, dans l'ordre choisi
  eleventyConfig.addFilter("sousPages", (collection, url) =>
    collection
      .filter((p) => p.url !== url && parentOf(p.url) === url && !p.data.masquer_dans_liste && !p.data.brouillon)
      .sort((a, b) => (a.data.ordre ?? 9999) - (b.data.ordre ?? 9999) || String(a.data.title).localeCompare(String(b.data.title), "fr"))
  );

  // Dernières actualités
  eleventyConfig.addFilter("actualites", (collection, n, url) =>
    collection
      .filter(estZpw(url) ? dansRubriqueZpw("/zpw/articles/") : (p) => p.url.startsWith("/pages/articles/") && p.url !== "/pages/articles/" && !p.data.brouillon)
      .sort((a, b) => dateKey(b.data.date).localeCompare(dateKey(a.data.date)))
      .slice(0, n || 1000)
  );

  // Évènements de l'agenda, du plus proche au plus lointain
  eleventyConfig.addFilter("evenements", (collection) =>
    collection
      .filter((p) => p.url.startsWith("/agenda/") && p.url !== "/agenda/" && !p.data.brouillon)
      .sort((a, b) => dateKey(a.data.date).localeCompare(dateKey(b.data.date)))
  );

  // Fil d'Ariane : Accueil / Rubrique / ... / Page
  eleventyConfig.addFilter("filAriane", (collection, url) => {
    const byUrl = new Map(collection.map((p) => [p.url, p]));
    const chain = [];
    let u = parentOf(url);
    while (u && u !== "/") {
      const p = byUrl.get(u);
      if (p) chain.unshift({ url: u, title: p.data.title });
      u = parentOf(u);
    }
    return chain;
  });

  eleventyConfig.addFilter("dateCourte", (d) => {
    const p = parseDate(d);
    return p ? `${pad(p.d)}/${pad(p.m)}/${p.y}` : "";
  });
  eleventyConfig.addFilter("dateLongue", (d) => {
    const p = parseDate(d);
    return p ? `${p.d} ${MOIS[p.m - 1]} ${p.y}` : "";
  });
  eleventyConfig.addFilter("heure", (d) => {
    const p = parseDate(d);
    return p && p.h !== null ? `${pad(p.h)}:${pad(p.mi)}` : "";
  });
  // "LDLC Arena - Lyon" -> { nom: "LDLC Arena", ville: "Lyon" }
  // Âge du jour à partir de la date de naissance ; il se met à jour seul grâce à la reconstruction de chaque nuit
  eleventyConfig.addFilter("age", (naissance) => {
    const n = parseDate(naissance);
    if (!n) return null;
    const j = parseDate(aujourdhui());
    const a = j.y - n.y - (j.m < n.m || (j.m === n.m && j.d < n.d) ? 1 : 0);
    return a >= 0 ? a : null;
  });
  eleventyConfig.addFilter("lieuVille", (l) => {
    const s = String(l || ""), i = s.lastIndexOf(" - ");
    return i > 0 ? { nom: s.slice(0, i), ville: s.slice(i + 3) } : { nom: s, ville: "" };
  });
  // Superstars du roster (fiches de /pages/roster/, hors alumni), triées par nom
  eleventyConfig.addFilter("superstars", (collection, url) =>
    collection
      .filter((p) => estZpw(url) ? dansRubriqueZpw("/zpw/roster/")(p) && p.data.genre && !p.data.masquer_dans_liste : p.url.startsWith("/pages/roster/") && !p.url.startsWith("/pages/roster/alumni/") && p.data.genre && !p.data.masquer_dans_liste)
      .sort((a, b) => a.data.title.trim().localeCompare(b.data.title.trim(), "fr", { sensitivity: "base" }))
  );
  eleventyConfig.addFilter("champions", (liste) =>
    liste.filter((p) => p.data.ceinture_lien).sort((a, b) => (a.data.ordre_champion ?? 999) - (b.data.ordre_champion ?? 999))
  );
  eleventyConfig.addFilter("titrePage", (collection, url) => {
    const p = collection.find((x) => x.url === url);
    return p ? p.data.title : "";
  });
  eleventyConfig.addFilter("initiale", (t) => {
    const c = String(t || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase();
    return /[A-Z]/.test(c) ? c : "#";
  });
  // Pages de championnat (dossier championships), dans l'ordre choisi
  eleventyConfig.addFilter("championnats", (collection, url) =>
    collection
      .filter((p) => p.url.startsWith(estZpw(url) ? "/zpw/championships/" : "/pages/championships/") && !p.url.endsWith("/championships/") && !p.data.masquer_dans_liste)
      .sort((a, b) => (a.data.ordre ?? 999) - (b.data.ordre ?? 999))
  );
  // Première image trouvée dans les blocs d'une page
  eleventyConfig.addFilter("premiereImage", (data) => {
    for (const s of data.sections || [])
      for (const col of s.colonnes || [])
        for (const b of col.blocs || [])
          if (b._block === "images")
            for (const i of b.liste || []) if (i.image || i.adresse) return i.image || i.adresse;
    return "";
  });
  // Statistiques des fiches (lib/statistiques.js), recalculées à chaque construction : la NCW et la ZPW ont chacune les leurs
  let calculs = {};
  eleventyConfig.on("eleventy.before", () => { calculs = {}; });
  eleventyConfig.addFilter("statsFiche", (nom, url) => {
    const fed = estZpw(url) ? "zpw" : "ncw";
    calculs[fed] ??= fed === "zpw"
      ? calculer({ resultats: ["src/zpw"], titres: ["src/zpw/championships"], urlTitres: "/zpw/championships/" })
      : calculer({ resultats: ["src/pages"], titres: ["src/pages/championships"], urlTitres: "/pages/championships/" });
    return resume(calculs[fed], nom, aujourdhui(), fed === "zpw" ? [{ nom: "ZPW", debut: "0000", fin: "9999" }] : undefined);
  });
  // Onglet Bio : lignes du tableau « Infos du profil » (lib/profil.js)
  eleventyConfig.addFilter("lignesProfil", (d) => lignesProfil(d));
  // Pages de résultats : infos du show et listes de matchs (lib/resultats.js)
  eleventyConfig.addFilter("infosShow", (i) => infosShow(i));
  eleventyConfig.addFilter("shows", (html) => shows(html));
  // Pages des PPV et PLE : tableau d'infos et tableau des résultats (lib/ppv.js)
  eleventyConfig.addFilter("infosPpv", (i, sections) => infosPpv(i, sections));
  eleventyConfig.addFilter("lignesTableau", (b) => lignesTableau(b));
  eleventyConfig.addFilter("lignesTexte", (html) => { const r = lignesTexte(html); r.lignes.forEach((l) => (l.html = true)); return r; });
  // Contrat : semaines restantes jusqu'à la date de fin
  eleventyConfig.addFilter("contrat", (fin) => {
    const f = dateKey(fin).slice(0, 10);
    if (!f) return null;
    const jours = Math.round((Date.parse(f) - Date.parse(aujourdhui())) / 864e5);
    if (jours < 0) return { texte: "Expiré", etat: "expire" };
    const s = Math.ceil(jours / 7);
    return { texte: s < 1 ? "Dernier jour" : `${s} semaine${s > 1 ? "s" : ""}`, etat: s <= 8 ? "court" : "ok" };
  });
  // Numéro de version du CSS : force les navigateurs à recharger le style après chaque publication
  eleventyConfig.addGlobalData("versionCss", () => Date.now().toString(36));
  eleventyConfig.addFilter("evenementsAVenir", (collection, nombre, url) => {
    const l = collection
      .filter((p) => (estZpw(url) ? dansRubriqueZpw("/zpw/evenements/")(p) : p.url.startsWith("/agenda/") && p.url !== "/agenda/") && !p.data.brouillon && !estPasse(p.data.date))
      .sort((a, b) => (dateKey(a.data.date) || "9999").localeCompare(dateKey(b.data.date) || "9999")); // sans date = à la fin
    return nombre ? l.slice(0, nombre) : l;
  });
  eleventyConfig.addFilter("ironLeague", (divisions, points) => ironLeague(divisions, points));
  // Programme de l'Iron League : matchs à venir (liste du CMS + matchs "Iron League" des prochains évènements), sans ceux déjà disputés
  eleventyConfig.addFilter("programmeIronLeague", (manuels, collection, joues) => {
    const n = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const jour = aujourdhui();
    const evenements = (collection || []).filter((p) => p.inputPath.replace(/\\/g, "/").includes("/agenda/") && p.data.date);
    const evtDuJour = (d) => evenements.find((e) => dateKey(e.data.date).slice(0, 10) === d);
    const items = [];
    for (const m of manuels || []) {
      if (!m || !m.match) continue;
      const d = dateKey(m.date).slice(0, 10);
      items.push({ date: d, show: m.show || evtDuJour(d)?.data.title || "", match: m.match, url: evtDuJour(d)?.url });
    }
    for (const e of evenements) {
      for (const mt of e.data.matchs || []) {
        if (/iron\s*league/i.test((mt.stipulation || "") + " " + (mt.titre_ceinture || "")) && mt.titre)
          items.push({ date: dateKey(e.data.date).slice(0, 10), show: e.data.title, match: mt.titre, url: e.url });
      }
    }
    const dejaJoue = (txt) => (joues || []).some((j) => n(txt).includes(n(j.gagnant)) && n(txt).includes(n(j.perdant)));
    const vus = new Set();
    const restants = items
      .filter((i) => i.date && i.date >= jour && !dejaJoue(i.match))
      .filter((i) => { const k = i.date + n(i.match); if (vus.has(k)) return false; vus.add(k); return true; })
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    const groupes = [];
    for (const i of restants) {
      let g = groupes.find((x) => x.date === i.date && n(x.show) === n(i.show));
      if (!g) groupes.push((g = { date: i.date, show: i.show, url: i.url, matchs: [] }));
      g.matchs.push(i.match);
    }
    return groupes;
  });
  // Règne : dates en français, fin = début + durée, durée en jours (règne actuel : jusqu'à aujourd'hui)
  eleventyConfig.addFilter("infosRegne", (r) => {
    const jourFr = (iso) => { const [a, m, j] = iso.split("-").map(Number); return `${j} ${MOIS[m - 1]} ${a}`; };
    const debut = dateKey(r.debut).slice(0, 10);
    const actuel = r.jours === undefined || r.jours === null || r.jours === "";
    const ms = (iso) => Date.UTC(...iso.split("-").map((x, i) => (i === 1 ? x - 1 : +x)));
    let jours, fin = "";
    if (actuel) jours = Math.max(0, Math.round((ms(aujourdhui()) - ms(debut)) / 864e5));
    else { jours = Number(r.jours); fin = new Date(ms(debut) + jours * 864e5).toISOString().slice(0, 10); }
    const nom = String(r.champion || "");
    const p = nom.match(/^(.*?)\s*\((.*)\)\s*$/);
    const membres = p ? p[2].split(/\s*(?:&|,|\bet\b)\s*/).map((x) => x.trim()).filter(Boolean) : [nom.trim()];
    return {
      actuel, debutFr: debut ? jourFr(debut) : "", finFr: actuel ? "Aujourd'hui" : jourFr(fin),
      duree: actuel ? `${jours}+ jour${jours > 1 ? "s" : ""}` : `${jours} jour${jours > 1 ? "s" : ""}`,
      nomSeul: p ? p[1] : nom, membres,
    };
  });
  eleventyConfig.addFilter("ficheParNom", (collection, nom) => {
    const n = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[“”"'’]/g, "").trim().toLowerCase();
    return (collection || []).find((p) => p.inputPath.replace(/\\/g, "/").includes("/roster/") && n(p.data.title) === n(nom));
  });
  // Champions actuels de la ZPW : le 1er règne de chaque championnat, s'il n'a pas de durée
  eleventyConfig.addFilter("championsZpw", (collection) => {
    const n = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[“”"'’]/g, "").trim().toLowerCase();
    const res = [];
    for (const t of collection.filter((p) => p.url.startsWith("/zpw/championships/") && !p.url.endsWith("/championships/")).sort((a, b) => (a.data.ordre ?? 999) - (b.data.ordre ?? 999))) {
      const r = (t.data.regnes || [])[0];
      if (!r || !r.champion || (r.jours !== undefined && r.jours !== null && r.jours !== "")) continue;
      const equipe = String(r.champion).match(/\(([^)]*)\)/);
      for (const nom of (equipe ? equipe[1] : r.champion).split(/\s*(?:&|,)\s*/).map(n)) {
        const fiche = collection.find((p) => p.inputPath.replace(/\\/g, "/").includes("/roster/") && n(p.data.title) === nom);
        if (fiche) res.push({ fiche, titre: t });
      }
    }
    return res;
  });
  eleventyConfig.addFilter("isArray", (v) => Array.isArray(v));
  eleventyConfig.addFilter("dateIso", (d) => dateKey(d));

  eleventyConfig.addFilter("texteBrut", (html) =>
    String(html || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
  );
  eleventyConfig.addFilter("contenuTexte", (data) => {
    const sections = data.sections;
    let t = [data.prise_de_finition, data.ville_origine, data.carriere, data.palmares, data.biographie, data.contenu, data.lieu, data.ppv_infos?.salle, data.ppv_infos?.ville, data.ppv_infos?.pays, data.ppv_infos?.theme]
      .concat((data.blocs || []).map((b) => (b.texte || "") + " " + (b.html || "") + " " + (b.lignes || []).join(" ")))
      .concat((data.historique || []).map((h) => (h.titre || "") + " " + (h.texte || ""))).filter(Boolean).join(" ");
    for (const s of sections || []) {
      if (s.titre) t += " " + s.titre;
      for (const c of s.colonnes || []) {
        t += " " + (c.texte || "") + " " + (c.html || "");
        for (const b of c.blocs || []) t += " " + (b.texte || "") + " " + (b.html || "") + " " + (b.lignes || []).join(" ");
      }
    }
    return t.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim().slice(0, 3000);
  });
  // Tableaux : une ligne = des cases séparées par |
  const decouper = (l) => String(l ?? "").split("|").map((x) => x.trim());
  eleventyConfig.addFilter("cellules", decouper);
  eleventyConfig.addFilter("nbColonnes", (lignes) => Math.max(1, ...(lignes || []).map((l) => decouper(l).length)));
  // Mise en forme simple dans une case : **gras** et [texte](lien)
  eleventyConfig.addFilter("cellule", (t) => {
    const esc = String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    return esc
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');
  });
  eleventyConfig.addFilter("lignes", (s) => String(s || "").split(/\r?\n/).filter(Boolean));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    templateFormats: ["md", "njk"],
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}

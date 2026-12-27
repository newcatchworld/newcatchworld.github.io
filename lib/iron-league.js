// Iron League : lit toutes les pages de résultats (src/pages/shows) et calcule les tableaux des divisions.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[“”"'’]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

function fichiers(dossier) {
  let out = [];
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) out = out.concat(fichiers(p));
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

// toutes les chaînes d'un objet, dans l'ordre
function chaines(o, out = []) {
  if (typeof o === "string") out.push(o);
  else if (Array.isArray(o)) o.forEach((v) => chaines(v, out));
  else if (o && typeof o === "object") Object.values(o).forEach((v) => chaines(v, out));
  return out;
}

function lignes(texte) {
  return texte
    .replace(/\s+/g, " ")
    .replace(/<\/(li|p|tr|h\d|div)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&").replace(/&nbsp;| /g, " ").replace(/&[a-z]+;/g, " ")
    .split("\n").map((l) => l.replace(/^\s*[-•]\s*/, "").trim()).filter(Boolean);
}

// position de chaque membre cité dans la ligne
function citations(ligne, membres) {
  const l = norm(ligne);
  const trouves = [];
  for (const m of membres) {
    const n = norm(m);
    const re = new RegExp(`(^|[^a-z0-9])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^a-z0-9])`);
    const r = re.exec(l);
    if (r) trouves.push({ nom: m, pos: r.index + r[1].length });
  }
  return trouves.sort((a, b) => a.pos - b.pos);
}

export function ironLeague(divisions = [], points = {}, racine = "src/pages/shows") {
  const pts = { victoire: 3, nul: 1, defaite: 0, ...points };
  const tous = divisions.flatMap((d) => d.membres || []);
  const divDe = (nom) => divisions.findIndex((d) => (d.membres || []).includes(nom));
  const resultats = new Map(); // "a|b" -> { gagnant, perdant, nul, date, show }
  const horsDivision = [];

  for (const f of fichiers(racine)) {
    const brut = fs.readFileSync(f, "utf8");
    if (!/iron\s*league/i.test(brut)) continue;
    const m = brut.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    let data = {}; try { data = yaml.load(m ? m[1] : "") || {}; } catch { continue; }
    const jourPpv = data.ppv_infos?.date;
    let show = data.title || "", date = jourPpv ? (jourPpv instanceof Date ? jourPpv.toISOString() : String(jourPpv)).slice(0, 10) : "";
    for (const ligne of chaines(data).concat(m ? [m[2]] : []).flatMap(lignes)) {
      const d = ligne.match(/^(.*?)\s*[-–:]?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})\s*$/);
      if (d && ligne.length < 80) { show = d[1].replace(/[-–:\s]+$/, "") || show; date = `${d[4]}-${d[3].padStart(2, "0")}-${d[2].padStart(2, "0")}`; continue; }
      if (!/iron\s*league/i.test(ligne)) continue;
      const nul = /match\s+nul|\bdraw\b|égalité|egalite/i.test(ligne);
      const idxDef = norm(ligne).search(/\sdef\.?\s/);
      if (!nul && idxDef < 0) continue; // match annoncé, pas encore de résultat
      const c = citations(ligne, tous);
      let res = null;
      if (nul && c.length >= 2) res = { gagnant: c[0].nom, perdant: c[1].nom, nul: true };
      else if (!nul) {
        const avant = c.filter((x) => x.pos < idxDef), apres = c.filter((x) => x.pos > idxDef);
        if (avant.length && apres.length) res = { gagnant: avant[avant.length - 1].nom, perdant: apres[0].nom, nul: false };
      }
      if (!res || divDe(res.gagnant) !== divDe(res.perdant)) {
        horsDivision.push({ ligne: ligne.replace(/^.*?iron\s*league[^:]*:\s*/i, ""), date, show });
        continue;
      }
      const cle = [res.gagnant, res.perdant].sort().join("|");
      if (!resultats.has(cle)) resultats.set(cle, { ...res, date, show });
    }
  }

  const tableaux = divisions.map((d, di) => {
    const membres = d.membres || [];
    const lignesT = membres.map((nom, i) => {
      let score = 0, joues = 0;
      const cellules = membres.map((adv) => {
        if (adv === nom) return { type: "soi" };
        const r = resultats.get([nom, adv].sort().join("|"));
        if (!r) return { type: "vide" };
        joues++;
        const p = r.nul ? pts.nul : r.gagnant === nom ? pts.victoire : pts.defaite;
        score += p;
        return { type: r.nul ? "nul" : r.gagnant === nom ? "victoire" : "defaite", points: p };
      });
      return { nom, lettre: String.fromCharCode(65 + divisions.slice(0, di).reduce((n, x) => n + (x.membres || []).length, 0) + i), cellules, score, joues };
    });
    const tete = Math.max(0, ...lignesT.map((l) => l.score));
    lignesT.forEach((l) => (l.enTete = tete > 0 && l.score === tete));
    return { nom: d.nom, couleur: d.couleur || "or", membres, lignes: lignesT };
  });

  const matchs = [...resultats.values()].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return { tableaux, matchs, horsDivision };
}

// Onglet Bio : tableau « Infos du profil ». Les cases vides ou « - » ne sont pas affichées.
const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[-–]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();

// nom de pays en français -> code du drapeau (flagcdn.com)
const PAYS = new Map();
const nomsPays = new Intl.DisplayNames(["fr"], { type: "region" });
for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
  const c = String.fromCharCode(a, b), n = nomsPays.of(c);
  if (n !== c && !PAYS.has(norm(n)) && !["EU", "UN", "EZ", "XA", "XB", "ZZ", "DD", "FX", "YD", "SU", "BU", "TP", "ZR", "CS", "YU", "NT", "VD", "RH", "DY", "HV", "NH", "UK"].includes(c)) PAYS.set(norm(n), c.toLowerCase());
}
for (const [n, c] of Object.entries({ "Angleterre": "gb-eng", "Écosse": "gb-sct", "Pays de Galles": "gb-wls", "Irlande du Nord": "gb-nir", "USA": "us", "Etats Unis d'Amérique": "us", "Phillipines": "ph", "Salvador": "sv", "Porto Rico": "pr", "Hollande": "nl" })) PAYS.set(norm(n), c);
// États et provinces écrits sans le pays (« Topeka, Kansas »)
const regions = (code, l) => l.split("|").forEach((n) => { if (!PAYS.has(norm(n))) PAYS.set(norm(n), code); });
regions("us", "Alabama|Alaska|Arizona|Arkansas|Californie|Caroline du Nord|Caroline du Sud|Colorado|Connecticut|Dakota du Nord|Dakota du Sud|Delaware|Floride|Hawaï|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiane|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New York|Nouveau Mexique|Ohio|Oklahoma|Oregon|Pennsylvanie|Rhode Island|Tennessee|Texas|Utah|Vermont|Virginie|Virginie Occidentale|Washington|Wisconsin|Wyoming");
regions("ca", "Ontario|Québec|Alberta|Manitoba|Saskatchewan|Colombie Britannique|Nouvelle Écosse|Nouveau Brunswick|Terre Neuve");
export const drapeau = (lieu) => PAYS.get(norm(String(lieu).split(",").at(-1))) || "";

// « 1,73 cm » ou « 185 cm » -> « 1,73 m », « 1,85 m »
function taille(v) {
  let m = v.match(/^(\d)[,.](\d{1,2})\s*c?m$/i);
  if (m) return `${m[1]},${m[2].padEnd(2, "0")} m`;
  m = v.match(/^(\d)(\d{2})\s*cm$/i);
  return m ? `${m[1]},${m[2]} m` : v;
}

export function lignesProfil(d) {
  const val = (v) => { const t = String(v ?? "").trim(); return /^[-–]*$/.test(t) ? "" : t; };
  const autres = (d.infos || []).filter((i) => i && val(i.valeur)).map((i) => ({ titre: val(i.titre), v: val(i.valeur) }));
  const prendre = (re) => { const i = autres.findIndex((x) => re.test(norm(x.titre))); return i < 0 ? "" : autres.splice(i, 1)[0].v; };
  const sansTitre = autres.findIndex((x) => !x.titre && /^\d[,.]\d+\s*c?m$/i.test(x.v));
  if (sansTitre >= 0) autres[sansTitre].titre = "Taille";
  const femme = d.genre === "femme", nationalite = val(d.nationalite) || prendre(/^(pays natal|nationalite)$/);
  const origine = val(d.ville_origine), naissance = val(d.lieu_naissance) || prendre(/^lieu de naissance$/);
  const haut = prendre(/^taille$/), poids = prendre(/^poids$/);
  const l = [];
  const ajoute = (titre, v, code = "") => { if (v) l.push({ titre, valeur: v, drapeau: code }); };
  ajoute("Genre", femme ? "Femme" : d.genre === "homme" ? "Homme" : "");
  ajoute(d.sansDate ? "Âge" : femme ? "Née le" : "Né le", d.naissance);
  ajoute("Nationalité", nationalite, drapeau(nationalite));
  ajoute("Lieu de naissance", naissance, drapeau(naissance));
  ajoute("Ville d'origine", origine, drapeau(origine));
  ajoute("Taille", taille(haut));
  ajoute("Poids", poids);
  ajoute("Prise de finition", val(d.prise_de_finition));
  for (const x of autres) ajoute(x.titre || "Info", x.v);
  const surnom = val(d.surnom);
  ajoute(/[/;]/.test(surnom) ? "Surnoms" : "Surnom", surnom.split(/\s*[/;]\s*/).filter(Boolean).join(" ; "));
  ajoute("Carrière", val(d.carriere));
  ajoute("Contrat", d.contrat);
  if (d.palmares) ajoute("Palmarès", String(d.palmares).split(/\r?\n/).map(val).filter(Boolean).join("\n"));
  return l;
}

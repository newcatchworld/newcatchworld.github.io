// npm run traductions : liste les textes français sans traduction anglaise (à ajouter dans traductions/*.json)
import { execSync } from "node:child_process";
execSync("npx eleventy --quiet", { stdio: "inherit", env: { ...process.env, TRADUCTIONS: "1" } });

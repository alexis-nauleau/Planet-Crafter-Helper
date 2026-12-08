// Extrait les noms et descriptions officiels d'une langue depuis le fichier de traduction du jeu.
//
// Usage (depuis la racine du projet) :
//   node scripts/build-names.mjs            (français par défaut)
//   node scripts/build-names.mjs german     (autre langue : nom de colonne de la 1re ligne)
//
// Entrée : extraction/localization/LocalizationSpaceCrafter*.txt (export AssetStudio, type TextAsset)
// Format : une ligne par texte, colonnes séparées par "*" :
//   CLÉ * note * english * french * spanish * …
//   GROUP_NAME_Phosphorus**Phosphorus*Phosphore*Fósforo*…
//
// Produit :
//   src/data/names-fr.generated.json         { "Phosphorus": "Phosphore", … }
//   src/data/descriptions-fr.generated.json  { "Drill1": "Augmente la pression…", … }

import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const LANGUAGE = process.argv[2] ?? "french";
const LOCALIZATION_DIR = "extraction/localization";
const SUFFIX = LANGUAGE === "french" ? "fr" : LANGUAGE;

const file = (await readdir(LOCALIZATION_DIR)).find((f) => f.startsWith("LocalizationSpaceCrafter"));
if (!file) throw new Error(`Aucun fichier LocalizationSpaceCrafter dans ${LOCALIZATION_DIR}`);

const lines = (await readFile(join(LOCALIZATION_DIR, file), "utf8"))
  .replace(/^\uFEFF/, "") // BOM éventuel
  .split(/\r?\n/)
  .filter((l) => l.trim());

// La 1re ligne donne l'ordre des colonnes : *Note*english*french*…
const header = lines[0].split("*");
const column = header.indexOf(LANGUAGE);
if (column === -1) throw new Error(`Langue "${LANGUAGE}" introuvable. Disponibles : ${header.slice(2).join(", ")}`);

const names = {};
const descriptions = {};
const stages = {};
for (const line of lines) {
  const cols = line.split("*");
  const key = cols[0];
  const text = cols[column]?.trim();
  if (!text) continue;
  if (key.startsWith("GROUP_NAME_")) names[key.slice("GROUP_NAME_".length)] = text;
  else if (key.startsWith("GROUP_DESC_")) descriptions[key.slice("GROUP_DESC_".length)] = text;
    else if (key.startsWith("TERRASTAGE_")) stages[key.slice("TERRASTAGE_".length)] = text;
}

await writeFile(`src/data/names-${SUFFIX}.generated.json`, JSON.stringify(names, null, 2) + "\n");
await writeFile(`src/data/descriptions-${SUFFIX}.generated.json`, JSON.stringify(descriptions, null, 2) + "\n");
await writeFile(`src/data/stages-${SUFFIX}.generated.json`, JSON.stringify(stages, null, 2) + "\n");
console.log(`${Object.keys(stages).length} phases de terraformation → src/data/stages-${SUFFIX}.generated.json`);
console.log(`${Object.keys(names).length} noms → src/data/names-${SUFFIX}.generated.json`);
console.log(`${Object.keys(descriptions).length} descriptions → src/data/descriptions-${SUFFIX}.generated.json`);

// Contrôle : objets visibles de l'encyclopédie sans traduction
try {
  const items = JSON.parse(await readFile("src/data/game-items.json", "utf8"));
  const missing = items.filter((i) => !i.internal && !names[i.id]).map((i) => i.id);
  if (missing.length) console.warn(`⚠ ${missing.length} objets visibles sans nom traduit : ${missing.join(", ")}`);
  else console.log("✓ Tous les objets visibles ont un nom traduit");
} catch {
  // game-items.json absent : pas de contrôle
}
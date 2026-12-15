import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const LANGUAGE = process.argv[2] ?? "french";
const LOCALIZATION_DIR = "extraction/localization";
const SUFFIX = LANGUAGE === "french" ? "fr" : LANGUAGE;

const file = (await readdir(LOCALIZATION_DIR)).find((f) => f.startsWith("LocalizationSpaceCrafter"));
if (!file) throw new Error(`Aucun fichier LocalizationSpaceCrafter dans ${LOCALIZATION_DIR}`);

const [header, ...lines] = (await readFile(join(LOCALIZATION_DIR, file), "utf8"))
  .replace(/^\uFEFF/, "")
  .split(/\r?\n/)
  .filter((l) => l.trim())
  .map((l) => l.split("*"));

const column = header.indexOf(LANGUAGE);
if (column === -1) throw new Error(`Langue "${LANGUAGE}" introuvable. Disponibles : ${header.slice(2).join(", ")}`);

const outputs = {
  stages: { prefix: "TERRASTAGE_", label: "phases de terraformation", data: {} },
  names: { prefix: "GROUP_NAME_", label: "noms", data: {} },
  descriptions: { prefix: "GROUP_DESC_", label: "descriptions", data: {} },
};
for (const [key, ...cols] of [header, ...lines]) {
  const text = cols[column - 1]?.trim();
  const target = text && Object.values(outputs).find((o) => key.startsWith(o.prefix));
  if (target) target.data[key.slice(target.prefix.length)] = text;
}

for (const [name, { label, data }] of Object.entries(outputs)) {
  const path = `src/data/${name}-${SUFFIX}.generated.json`;
  await writeFile(path, JSON.stringify(data, null, 2) + "\n");
  console.log(`${Object.keys(data).length} ${label} → ${path}`);
}

try {
  const items = JSON.parse(await readFile("src/data/game-items.json", "utf8"));
  const manual = JSON.parse(await readFile(`src/data/names-${SUFFIX}.json`, "utf8").catch(() => "{}"));
  const named = (id) => outputs.names.data[id] || manual[id];
  const missing = items
    .filter((i) => !i.internal && !named(i.id) && !named(i.id.replace(/^Blueprint/, "")) && !named(i.id.replace(/^Blueprint/, "") + "1"))
    .map((i) => i.id);
  if (missing.length) console.warn(`⚠ ${missing.length} objets visibles sans nom traduit : ${missing.join(", ")}`);
  else console.log("✓ Tous les objets visibles ont un nom traduit");
} catch (error) {
  console.warn(`⚠ Vérification des noms impossible : ${error.message}`);
}
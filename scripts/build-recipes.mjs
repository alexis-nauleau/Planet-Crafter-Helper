import { readdir, readFile, writeFile, copyFile, mkdir, rm } from "node:fs/promises";
import { join, relative } from "node:path";

const inputDir = process.argv[2] ?? "extraction/extraction-data";
const FILE_PATTERN = /^(.+?)\s*(?:@|__)(-?\d+)\.(json|png)$/i;
const TEXTURES_DIR = "extraction/Assets/Texture2D";
const ICONS_DIR = "public/images/game/items";
const INTERNAL_PATTERNS = [/Hatched$/, /Growable$/, /Explodable$/, /^Procedural/, /^Skin-/, /^Wreck/i, /^EscapePod/, /^Debris/];
const PRODUCTION_KEYS = ["Oxygen", "Pressure", "Heat", "Energy", "Plants", "Insects", "Animals", "Purification", "MagneticStabilization"];

const byKey = new Map();
const spriteByKey = new Map();
const spritesByPathId = new Map();
let fileCount = 0;

for (const entry of await readdir(inputDir, { recursive: true, withFileTypes: true })) {
  const match = entry.isFile() && entry.name.match(FILE_PATTERN);
  if (!match) continue;
  const path = join(entry.parentPath, entry.name);
  const key = `${relative(inputDir, entry.parentPath)}|${match[2]}`;
  if (match[3].toLowerCase() === "png") {
    spriteByKey.set(key, path);
    spritesByPathId.set(match[2], [...(spritesByPathId.get(match[2]) ?? []), path]);
    continue;
  }
  try {
    byKey.set(key, { ...JSON.parse(await readFile(path, "utf8")), __source: relative(inputDir, entry.parentPath) });
    fileCount++;
  } catch {
    console.warn(`JSON illisible, ignoré : ${entry.name}`);
  }
}
console.log(`${fileCount} fichiers JSON lus, ${spriteByKey.size} sprites`);

const unresolved = new Set();
function resolve(ref, from) {
  if (!ref || ref.m_PathID === 0) return null;
  const target = ref.m_FileID === 0 && byKey.get(`${from.__source}|${ref.m_PathID}`);
  if (target) return target.id ?? target.m_Name;
  unresolved.add(`${ref.m_FileID}:${ref.m_PathID}`);
  return `?${ref.m_PathID}`;
}
const resolveAll = (refs, from) => (refs ?? []).map((r) => resolve(r, from)).filter(Boolean);
const resolvePlanets = (refs, from) => resolveAll(refs, from).map((p) => p.toLowerCase());

const textureByName = new Map();
try {
  for (const name of await readdir(TEXTURES_DIR))
    if (name.toLowerCase().endsWith(".png")) textureByName.set(name.slice(0, -4).toLowerCase(), join(TEXTURES_DIR, name));
} catch {
  console.warn(`Dossier ${TEXTURES_DIR} introuvable : pas de repli sur les textures`);
}

function findIcon(d) {
  const { m_FileID, m_PathID } = d.icon ?? {};
  if (m_PathID) {
    const exact = spriteByKey.get(`${d.__source}|${m_PathID}`);
    if (exact && m_FileID === 0) return exact;
    const candidates = spritesByPathId.get(String(m_PathID)) ?? [];
    if (candidates.length === 1) return candidates[0];
  }
  return textureByName.get(d.id.toLowerCase());
}

const planetDefs = [...byKey.values()].filter(
  (p) => typeof p.id === "string" && Array.isArray(p.allTerraStages) && p.showInBuild,
);
const planetsByStage = new Map();
for (const p of planetDefs)
  for (const ref of p.allTerraStages) {
    const key = `${p.__source}|${ref.m_PathID}`;
    planetsByStage.set(key, [...(planetsByStage.get(key) ?? []), p.id.toLowerCase()]);
  }
const planetsByUnit = (unit) => {
  const owners = planetDefs.filter((p) => p.units?.includes(unit));
  return owners.length === 1 ? [owners[0].id.toLowerCase()] : [];
};

function requirementsOf(d) {
  return (d.terraStageRequirements ?? []).flatMap((ref) => {
    const key = `${d.__source}|${ref.m_PathID}`;
    const r = ref.m_FileID === 0 && byKey.get(key);
    if (!r || r.unitType === undefined) return [];
    const planets = planetsByStage.get(key) ?? planetsByUnit(r.unitType);
    const base = { unit: r.unitType, value: r.startValue, stage: r.id || undefined };
    return planets.length ? planets.map((planet) => ({ planet, ...base })) : [base];
  });
}

const defs = [...byKey.values()].filter((d) => typeof d.id === "string" && Array.isArray(d.recipeIngredients));
const iconSources = new Map();

const items = defs.map((d) => {
  const iconSource = findIcon(d);
  if (iconSource) iconSources.set(d.id, iconSource);
  const production = Object.fromEntries(
    PRODUCTION_KEYS.filter((k) => d[`unitGeneration${k}`]).map((k) => [k.toLowerCase(), d[`unitGeneration${k}`]]),
  );
  return {
    id: d.id,
    kind: "rotationFixed" in d ? "building" : "item",
    category: d.itemCategory,
    subCategory: d.itemSubCategory || undefined,
    equipable: d.equipableType || undefined,
    usable: d.usableType || undefined,
    craftedIn: d.craftableInList?.length ? d.craftableInList : undefined,
    internal: d.hideInCrafter || INTERNAL_PATTERNS.some((re) => re.test(d.id)) || !iconSource || undefined,
    unlock: d.unlockingValue ? { unit: d.unlockingWorldUnit, value: d.unlockingValue } : undefined,
    terraformStages: resolveAll(d.terraStageRequirements, d),
    requirements: requirementsOf(d).length ? requirementsOf(d) : undefined,
    unlockInPlanets: resolvePlanets(d.unlockInPlanets, d),
    notAllowedPlanets: resolvePlanets(d.notAllowedPlanetsRequirement, d),
    production: Object.keys(production).length ? production : undefined,
    nextTier: resolve(d.nextTierGroup, d) ?? undefined,
    unlocks: resolve(d.unlocksGroup, d) ?? undefined,
    icon: iconSource ? `/images/game/items/${d.id}.png` : undefined,
  };
});

const recipes = defs
  .filter((d) => d.recipeIngredients.length > 0)
  .map((d) => {
    const counts = new Map();
    for (const name of resolveAll(d.recipeIngredients, d)) counts.set(name, (counts.get(name) ?? 0) + 1);
    return { output: d.id, ingredients: [...counts].map(([item, qty]) => ({ item, qty })) };
  });

const ingredients = new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.item)));
const published = new Set(items.filter((i) => i.icon && (!i.internal || ingredients.has(i.id))).map((i) => i.id));
for (const item of items) if (!published.has(item.id)) item.icon = undefined;
await rm(ICONS_DIR, { recursive: true, force: true });
await mkdir(ICONS_DIR, { recursive: true });
await Promise.all([...published].map((id) => copyFile(iconSources.get(id), join(ICONS_DIR, `${id}.png`))));

const terraStages = Object.fromEntries(
  [...byKey.values()]
    .filter((planet) => typeof planet.id === "string" && Array.isArray(planet.allTerraStages) && planet.showInBuild)
    .map((planet) => [
      planet.id.toLowerCase(),
      planet.allTerraStages
        .map((ref) => byKey.get(`${planet.__source}|${ref.m_PathID}`))
        .filter((stage) => stage?.id && stage.unitType === 5)
        .map((stage) => ({ id: stage.id, value: stage.startValue }))
        .sort((a, b) => a.value - b.value),
    ])
    .sort(([a], [b]) => a.localeCompare(b)),
);

items.sort((a, b) => a.id.localeCompare(b.id));
recipes.sort((a, b) => a.output.localeCompare(b.output));
const save = (file, data) => writeFile(`src/data/${file}`, JSON.stringify(data, null, 2) + "\n");
await save("game-items.json", items);
await save("terra-stages.json", terraStages);
await save("recipes.json", recipes);

console.log(`${items.length} objets → src/data/game-items.json`);
console.log(`${recipes.length} recettes → src/data/recipes.json`);
const withReq = items.filter((i) => i.requirements);
const reqPlanets = {};
for (const i of withReq) for (const r of i.requirements) reqPlanets[r.planet ?? "toutes"] = (reqPlanets[r.planet ?? "toutes"] ?? 0) + 1;
console.log(`Conditions par planète : ${withReq.length} objets (${Object.entries(reqPlanets).map(([p, n]) => `${p} ${n}`).join(", ")})`);
console.log(`Phases de terraformation : ${Object.entries(terraStages).map(([p, s]) => `${p} (${s.length})`).join(", ")}`);
console.log(`dont ${items.filter((i) => i.internal).length} objets internes (masqués dans l'encyclopédie)`);
console.log(`${published.size} icônes copiées dans ${ICONS_DIR} (sur ${iconSources.size} trouvées : les objets internes inutilisés sont écartés)`);
if (unresolved.size)
  console.warn(`⚠ ${unresolved.size} référence(s) introuvable(s) (exporte tous les MonoBehaviour) : ${[...unresolved].slice(0, 10).join(", ")}…`);
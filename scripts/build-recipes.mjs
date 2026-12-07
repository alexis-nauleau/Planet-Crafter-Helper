// Transforme l'export AssetStudio (MonoBehaviour en JSON + Sprite en PNG) en données pour le site.
//
// Usage (depuis la racine du projet) :
//   node scripts/build-recipes.mjs   (lit extraction/extraction-data par défaut)
//
// Produit :
//   src/data/game-items.json  tous les objets et bâtiments du jeu (id, type, déblocage, production)
//   src/data/recipes.json     les recettes : { output, ingredients: [{ item, qty }] }
//   public/images/game/items/ l'icône exacte de chaque objet (si les Sprite ont été exportés)

import { readdir, readFile, writeFile, copyFile, mkdir } from "node:fs/promises";
import { join, relative, dirname } from "node:path";

const inputDir = process.argv[2] ?? "extraction/extraction-data";
const FILE_PATTERN = /^(.+?)\s*(?:@|__)(-?\d+)\.(json|png)$/i; // "Drill1 @117562.json" → nom + PathID + extension
const TEXTURES_DIR = "extraction/Assets/Texture2D"; // export AssetRipper : icônes nommées comme l'objet
const ICONS_DIR = "public/images/game/items";

// 1. Lire tous les fichiers exportés
async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else yield { path: p, name: entry.name };
  }
}

// Un PathID n'est unique qu'à l'intérieur d'un même fichier interne du jeu.
// L'export étant groupé par "source file name", chaque sous-dossier = un fichier interne.
// La clé d'un objet est donc "sous-dossier|PathID".
const byKey = new Map();
const spriteByKey = new Map(); // "sous-dossier|PathID" → chemin du PNG exporté
let fileCount = 0;
for await (const file of walk(inputDir)) {
  const match = file.name.match(FILE_PATTERN);
  if (!match) continue;
  const source = relative(inputDir, dirname(file.path));
  if (match[3].toLowerCase() === "png") {
    spriteByKey.set(`${source}|${match[2]}`, file.path);
    continue;
  }
  try {
    const data = JSON.parse(await readFile(file.path, "utf8"));
    data.__source = source;
    byKey.set(`${source}|${match[2]}`, data);
    fileCount++;
  } catch {
    console.warn(`JSON illisible, ignoré : ${file.name}`);
  }
}
console.log(`${fileCount} fichiers JSON lus, ${spriteByKey.size} sprites`);

// 2. Garder uniquement les définitions d'objets du jeu (elles ont un "id" et une recette)
const isGameObjectDef = (d) => typeof d.id === "string" && Array.isArray(d.recipeIngredients);
const defs = [...byKey.values()].filter(isGameObjectDef);

// Traduit une référence { m_FileID, m_PathID } en nom lisible.
// m_FileID = 0 : l'objet visé est dans le même fichier interne que l'objet qui le référence.
const unresolved = new Set();
function resolve(ref, from) {
  if (!ref || ref.m_PathID === 0) return null;
  const target = ref.m_FileID === 0 ? byKey.get(`${from.__source}|${ref.m_PathID}`) : undefined;
  if (!target) {
    unresolved.add(`${ref.m_FileID}:${ref.m_PathID}`);
    return `?${ref.m_PathID}`;
  }
  return target.id ?? target.m_Name;
}

// Objets qui existent dans les fichiers mais que le joueur ne fabrique pas directement
// (états internes, éléments de décor, cosmétiques). À compléter si tu repères d'autres motifs.
const INTERNAL_PATTERNS = [
  /Hatched$/, /Growable$/, /Explodable$/, /^Procedural/, /^Skin-/,
  /^Wreck/i, /^EscapePod/, /^Debris/,
];
const isInternal = (d) => d.hideInCrafter || INTERNAL_PATTERNS.some((re) => re.test(d.id));

// Icônes : 1) le sprite exact référencé par l'objet  2) sinon une texture qui porte le nom de l'id
const textureByName = new Map();
try {
  for (const name of await readdir(TEXTURES_DIR))
    if (name.toLowerCase().endsWith(".png")) textureByName.set(name.slice(0, -4).toLowerCase(), join(TEXTURES_DIR, name));
} catch {
  console.warn(`Dossier ${TEXTURES_DIR} introuvable : pas de repli sur les textures`);
}
// Index secondaire : PathID → sprites, toutes sources confondues.
// Utilisé quand l'icône est rangée dans un autre fichier interne que l'objet (m_FileID ≠ 0).
const spritesByPathId = new Map();
for (const [key, path] of spriteByKey) {
  const pathId = key.split("|")[1];
  spritesByPathId.set(pathId, [...(spritesByPathId.get(pathId) ?? []), path]);
}

function findIcon(d) {
  const ref = d.icon;
  if (ref && ref.m_PathID !== 0) {
    // 1. Même fichier interne que l'objet : correspondance exacte
    const exact = spriteByKey.get(`${d.__source}|${ref.m_PathID}`);
    if (exact && ref.m_FileID === 0) return exact;
    // 2. Autre fichier interne : accepté seulement si un seul sprite porte ce PathID
    const candidates = spritesByPathId.get(String(ref.m_PathID)) ?? [];
    if (candidates.length === 1) return candidates[0];
  }
  // 3. Repli : une texture qui porte le nom de l'objet
  return textureByName.get(d.id.toLowerCase());
}
await mkdir(ICONS_DIR, { recursive: true });

// 3. Construire les objets
const items = await Promise.all(defs.map(async (d) => {
  const iconSource = findIcon(d);
  let icon;
  if (iconSource) {
    await copyFile(iconSource, join(ICONS_DIR, `${d.id}.png`));
    icon = `/images/game/items/${d.id}.png`;
  }
  // Un objet sans icône n'apparaît dans aucun menu du jeu : on le considère comme interne.
  const internal = isInternal(d) || !iconSource;

  const production = {};
  for (const key of ["Oxygen", "Pressure", "Heat", "Energy", "Plants", "Insects", "Animals", "Purification"]) {
    const v = d[`unitGeneration${key}`];
    if (v) production[key.toLowerCase()] = v;
  }
  return {
    id: d.id,
    // Seuls les bâtiments ont "rotationFixed" (placement dans le monde)
    kind: "rotationFixed" in d ? "building" : "item",
    // Classement officiel du jeu (numéros internes, décodés dans src/lib/categories.ts)
    category: d.itemCategory,
    subCategory: d.itemSubCategory || undefined,
    equipable: d.equipableType || undefined,
    usable: d.usableType || undefined,
    craftedIn: d.craftableInList?.length ? d.craftableInList : undefined,
    internal: internal || undefined,
    // L'unité (unlockingWorldUnit) est un numéro interne du jeu, à décoder plus tard.
    unlock: d.unlockingValue ? { unit: d.unlockingWorldUnit, value: d.unlockingValue } : undefined,
    terraformStages: (d.terraStageRequirements ?? []).map((r) => resolve(r, d)).filter(Boolean),
    // Le jeu écrit "Toxicity" ; nos ids de planètes sont en minuscules ("toxicity")
    unlockInPlanets: (d.unlockInPlanets ?? []).map((r) => resolve(r, d)).filter(Boolean).map((p) => p.toLowerCase()),
    notAllowedPlanets: (d.notAllowedPlanetsRequirement ?? []).map((r) => resolve(r, d)).filter(Boolean).map((p) => p.toLowerCase()),
    production: Object.keys(production).length ? production : undefined,
    nextTier: resolve(d.nextTierGroup, d) ?? undefined,
    // Puce de plan : l'objet dont elle débloque le plan
    unlocks: resolve(d.unlocksGroup, d) ?? undefined,
    icon,
  };
}));

// 4. Construire les recettes : la quantité = nombre de répétitions de l'ingrédient
const recipes = defs
  .filter((d) => d.recipeIngredients.length > 0)
  .map((d) => {
    const counts = new Map();
    for (const ref of d.recipeIngredients) {
      const name = resolve(ref, d);
      if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return {
      output: d.id,
      ingredients: [...counts].map(([item, qty]) => ({ item, qty })),
    };
  });

// 5. Phases de terraformation de chaque planète (objets PlanetData-… → allTerraStages)
const terraStages = {};
for (const planet of byKey.values()) {
  if (typeof planet.id !== "string" || !Array.isArray(planet.allTerraStages)) continue;
  terraStages[planet.id.toLowerCase()] = planet.allTerraStages
    .map((ref) => byKey.get(`${planet.__source}|${ref.m_PathID}`))
    .filter((stage) => stage?.id && stage.unitType === 5) // phases nommées, mesurées en Ti
    .map((stage) => ({ id: stage.id, value: stage.startValue }))
    .sort((a, b) => a.value - b.value);
}
items.sort((a, b) => a.id.localeCompare(b.id));
recipes.sort((a, b) => a.output.localeCompare(b.output));

await writeFile("src/data/game-items.json", JSON.stringify(items, null, 2) + "\n");
await writeFile("src/data/terra-stages.json", JSON.stringify(terraStages, null, 2) + "\n");
await writeFile("src/data/recipes.json", JSON.stringify(recipes, null, 2) + "\n");

console.log(`${items.length} objets → src/data/game-items.json`);
console.log(`${recipes.length} recettes → src/data/recipes.json`);
console.log(`Phases de terraformation : ${Object.entries(terraStages).map(([p, s]) => `${p} (${s.length})`).join(", ")}`);
console.log(`dont ${items.filter((i) => i.internal).length} objets internes (masqués dans l'encyclopédie)`);
console.log(`${items.filter((i) => i.icon).length} icônes copiées dans ${ICONS_DIR}`);
if (unresolved.size)
  console.warn(`⚠ ${unresolved.size} référence(s) introuvable(s) (exporte tous les MonoBehaviour) : ${[...unresolved].slice(0, 10).join(", ")}…`);
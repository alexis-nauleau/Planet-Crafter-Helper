import { readFile } from "node:fs/promises";

const load = async (file) => JSON.parse(await readFile(`src/data/${file}`, "utf8"));
const items = await load("game-items.json");
const recipeByOutput = new Map((await load("recipes.json")).map((r) => [r.output, r]));
const itemById = new Map(items.map((i) => [i.id, i]));

const MULTI_PLANET = /Quartz$/;

const cache = new Map();
function sources(id, path = []) {
  if (cache.has(id)) return cache.get(id);
  if (path.includes(id)) return new Map();
  const result = new Map();
  const gathered = MULTI_PLANET.test(id);
  const own = gathered ? [] : itemById.get(id)?.unlockInPlanets ?? [];
  for (const planet of own) result.set(planet, new Set([id]));
  for (const ing of gathered ? [] : recipeByOutput.get(id)?.ingredients ?? [])
    for (const [planet, via] of sources(ing.item, [...path, id]))
      for (const v of via) result.set(planet, (result.get(planet) ?? new Set()).add(v));
  cache.set(id, result);
  return result;
}

const crossDeps = new Map();
for (const item of items.filter((i) => !i.internal)) {
  const homes = item.unlockInPlanets.length ? item.unlockInPlanets : ["partout"];
  for (const ing of recipeByOutput.get(item.id)?.ingredients ?? [])
    for (const [planet, via] of sources(ing.item))
      for (const home of homes) {
        if (planet === home) continue;
        const key = `${home} ← ${planet}`;
        const dep = crossDeps.get(key) ?? { items: new Set(), via: new Set() };
        dep.items.add(item.id);
        via.forEach((v) => dep.via.add(v));
        crossDeps.set(key, dep);
      }
}

if (crossDeps.size === 0) {
  console.log("Aucune dépendance entre planètes : l'ordre de visite est libre.");
} else {
  console.log("Objets qui demandent un matériau exclusif à une autre planète :\n");
  for (const [key, { items: ids, via }] of [...crossDeps].sort((a, b) => b[1].items.size - a[1].items.size)) {
    const list = [...ids];
    console.log(`${key} (${list.length}) : ${list.slice(0, 10).join(", ")}${list.length > 10 ? "…" : ""}`);
    console.log(`    à cause de : ${[...via].join(", ")}`);
  }
}
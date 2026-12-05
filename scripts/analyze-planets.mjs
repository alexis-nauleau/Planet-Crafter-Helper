// Analyse les dépendances entre planètes :
// quels objets demandent (directement ou via leurs ingrédients) un objet exclusif à une AUTRE planète ?
//
// Usage : node scripts/analyze-planets.mjs

import { readFile } from "node:fs/promises";

const items = JSON.parse(await readFile("src/data/game-items.json", "utf8"));
const recipes = JSON.parse(await readFile("src/data/recipes.json", "utf8"));
const itemById = new Map(items.map((i) => [i.id, i]));
const recipeByOutput = new Map(recipes.map((r) => [r.output, r]));

// Planètes dont un objet a besoin, en remontant toute sa recette
const cache = new Map();
function neededPlanets(id, path = []) {
  if (cache.has(id)) return cache.get(id);
  if (path.includes(id)) return new Set();
  const own = itemById.get(id)?.unlockInPlanets ?? [];
  const result = new Set(own);
  for (const ing of recipeByOutput.get(id)?.ingredients ?? [])
    for (const p of neededPlanets(ing.item, [...path, id])) result.add(p);
  cache.set(id, result);
  return result;
}

// Dépendance croisée = l'objet se débloque sur une planète A (ou partout),
// mais sa recette demande un objet exclusif à une planète B ≠ A.
const crossDeps = new Map(); // "A ← B" → [objets]
for (const item of items) {
  if (item.internal) continue;
  const home = item.unlockInPlanets.length ? item.unlockInPlanets : ["partout"];
  const needed = new Set();
  for (const ing of recipeByOutput.get(item.id)?.ingredients ?? [])
    for (const p of neededPlanets(ing.item)) needed.add(p);
  for (const h of home)
    for (const n of needed) {
      if (n === h) continue;
      const key = `${h} ← ${n}`;
      crossDeps.set(key, [...(crossDeps.get(key) ?? []), item.id]);
    }
}

if (crossDeps.size === 0) {
  console.log("Aucune dépendance entre planètes : l'ordre de visite est libre.");
} else {
  console.log("Objets qui demandent un matériau exclusif à une autre planète :\n");
  for (const [key, ids] of [...crossDeps].sort((a, b) => b[1].length - a[1].length))
    console.log(`${key} (${ids.length}) : ${ids.slice(0, 10).join(", ")}${ids.length > 10 ? "…" : ""}`);
}
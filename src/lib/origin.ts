import type { ItemId, PlanetId } from "../types/game";
import { itemById, recipeByOutput } from "../data";

const cache = new Map<ItemId, PlanetId[]>();

/**
 * Planètes par lesquelles il faut passer pour obtenir un objet.
 * 1. L'objet se débloque sur une planète précise (donnée du jeu) → cette planète.
 * 2. Sinon, on hérite des planètes de ses ingrédients.
 * Tableau vide = disponible partout.
 */
export function originPlanets(id: ItemId, path: ItemId[] = []): PlanetId[] {
  const cached = cache.get(id);
  if (cached) return cached;
  if (path.includes(id)) return []; // recette circulaire : on s'arrête

  const item = itemById.get(id);
  let result: PlanetId[] = [];

  if (item && item.unlockInPlanets.length > 0) {
    result = item.unlockInPlanets;
  } else {
    const recipe = recipeByOutput.get(id);
    if (recipe) {
      const set = new Set<PlanetId>();
      for (const ing of recipe.ingredients)
        for (const p of originPlanets(ing.item, [...path, id])) set.add(p);
      result = [...set];
    }
  }

  cache.set(id, result);
  return result;
}
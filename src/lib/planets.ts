import type { GameItem, Planet, PlanetId } from "../types/game";
import { planetById, visibleItems } from "../data";
import { CATEGORIES, categoryOf, type CategoryId } from "./categories";

/** Phrase décrivant comment accéder à une planète */
export function accessLabel(planet: Planet): string {
  const names = (ids: PlanetId[]) => ids.map((id) => planetById.get(id)?.name ?? id).join(", ");
  switch (planet.access.kind) {
    case "start":
      return "Planète de départ";
    case "rocket":
      return `En fusée depuis ${names(planet.access.from)}`;
    case "start-or-rocket":
      return `Point de départ possible, ou en fusée depuis ${names(planet.access.from)}`;
  }
}

/**
 * Objets qui ne se débloquent que sur cette planète (donnée du jeu : unlockInPlanets),
 * regroupés par catégorie, dans l'ordre des filtres de l'encyclopédie.
 */
export function exclusiveItemsByCategory(planetId: PlanetId) {
  const groups = new Map<CategoryId, GameItem[]>();
  for (const item of visibleItems) {
    if (!item.unlockInPlanets.includes(planetId)) continue;
    const category = categoryOf(item);
    groups.set(category, [...(groups.get(category) ?? []), item]);
  }
  return CATEGORIES.filter((c) => groups.has(c.id)).map((c) => ({
    ...c,
    items: groups.get(c.id)!,
  }));
}
import type { GameItem, ItemId, Planet, PlanetId, Recipe } from "../types/game";
import planetsJson from "./planets.json";
import gameItemsJson from "./game-items.json";
import recipesJson from "./recipes.json";

export const planets = planetsJson as Planet[];
export const items = gameItemsJson as GameItem[];
export const recipes = recipesJson as Recipe[];

/** Objets affichables dans l'encyclopédie (sans les objets internes au jeu) */
export const visibleItems = items.filter((i) => !i.internal);

export const planetById = new Map<PlanetId, Planet>(planets.map((p) => [p.id, p]));
export const itemById = new Map<ItemId, GameItem>(items.map((i) => [i.id, i]));
export const recipeByOutput = new Map<ItemId, Recipe>(recipes.map((r) => [r.output, r]));
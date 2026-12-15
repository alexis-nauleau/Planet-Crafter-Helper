import type { GameItem, ItemId, PlanetId } from "../types/game";
import { itemById, recipeByOutput, visibleItems } from "../data";
import progressionJson from "../data/progression.json";

export interface ProgressionStep {
  id: string;
  title: string;
  description: string;
  /** Planète de l'étape (absente pour l'étape de fin de partie) */
  planet?: PlanetId;
  /** "endgame" : étape calculée qui regroupe les objets multi-planètes */
  kind?: "endgame";
  /** Étape facultative (DLC sans dépendance) */
  optional?: boolean;
  /** Objets qui marquent l'étape (ids du jeu) */
  milestones?: ItemId[];
}

export const steps = progressionJson as ProgressionStep[];

/* ---------- Dépendances entre planètes ---------- */

/**
 * Les quartz se ramassent sur plusieurs planètes, même si le jeu les rattache à une seule
 * et leur donne une recette facultative : ni leur planète ni leur recette ne créent de dépendance.
 */
const isGathered = (id: ItemId) => /Quartz$/.test(id);
const ingredientsOf = (id: ItemId) => (isGathered(id) ? [] : recipeByOutput.get(id)?.ingredients ?? []);

const planetsCache = new Map<ItemId, Set<PlanetId>>();

/** Planètes nécessaires pour obtenir un objet : la sienne + celles de toute sa recette */
function planetsOf(id: ItemId, path: ItemId[] = []): Set<PlanetId> {
  const cached = planetsCache.get(id);
  if (cached) return cached;
  if (path.includes(id)) return new Set();
  const result = new Set<PlanetId>(isGathered(id) ? [] : itemById.get(id)?.unlockInPlanets ?? []);
  for (const ing of ingredientsOf(id))
    for (const p of planetsOf(ing.item, [...path, id])) result.add(p);
  planetsCache.set(id, result);
  return result;
}

/** Planètes dont les matériaux entrent dans la recette d'un objet (sans compter la sienne) */
function ingredientPlanets(id: ItemId): Set<PlanetId> {
  const result = new Set<PlanetId>();
  for (const ing of recipeByOutput.get(id)?.ingredients ?? [])
    for (const p of planetsOf(ing.item)) result.add(p);
  return result;
}

/** Tous les objets présents dans l'arbre de recette d'un objet */
function recipeTree(id: ItemId, acc = new Set<ItemId>()): Set<ItemId> {
  for (const ing of ingredientsOf(id)) {
    if (acc.has(ing.item)) continue;
    acc.add(ing.item);
    recipeTree(ing.item, acc);
  }
  return acc;
}

/* ---------- Ce que le stepper affiche pour une étape ---------- */

export interface StepDetails {
  /** Autres planètes dont cette étape a besoin, avec le nombre d'objets concernés */
  needs: { planet: PlanetId; count: number }[];
  /** Nombre d'objets, ailleurs, qui demandent un matériau de cette planète */
  enablesCount: number;
  /** Objets exclusifs à cette planète, utilisés par des objets d'autres planètes : à rapporter */
  bringBack: GameItem[];
  /** Objets de fin de partie (étape "endgame") */
  endgameItems: GameItem[];
}

export function stepDetails(step: ProgressionStep): StepDetails {
  if (step.kind === "endgame") {
    const endgameItems = visibleItems
      .filter((i) => i.unlockInPlanets.length === 0 && ingredientPlanets(i.id).size >= 2)
      .sort((a, b) => (a.unlock?.value ?? 0) - (b.unlock?.value ?? 0));
    return { needs: [], enablesCount: 0, bringBack: [], endgameItems };
  }

  const planet = step.planet!;
  const local = visibleItems.filter((i) => i.unlockInPlanets.includes(planet));
  const elsewhere = visibleItems.filter((i) => !i.unlockInPlanets.includes(planet));

  // Besoins : planètes dont les objets de cette planète demandent les matériaux
  const needsCount = new Map<PlanetId, number>();
  for (const item of local)
    for (const p of ingredientPlanets(item.id))
      if (p !== planet) needsCount.set(p, (needsCount.get(p) ?? 0) + 1);

  // Ce que cette planète rend possible ailleurs, et ce qu'il faut en rapporter
  let enablesCount = 0;
  const bringBack = new Map<ItemId, GameItem>();
  for (const item of elsewhere) {
    const tree = recipeTree(item.id);
    let uses = false;
    for (const id of tree) {
      const ing = itemById.get(id);
      if (ing?.unlockInPlanets.includes(planet) && !isGathered(id)) {
        uses = true;
        if (!ing.internal) bringBack.set(id, ing);
      }
    }
    if (uses) enablesCount++;
  }

  return {
    needs: [...needsCount].map(([planet, count]) => ({ planet, count })),
    enablesCount,
    bringBack: [...bringBack.values()],
    endgameItems: [],
  };
}

/**
 * Vérifie que l'ordre écrit dans progression.json respecte les dépendances du jeu :
 * une étape ne doit pas avoir besoin d'une planète placée APRÈS elle.
 */
export function checkOrder(): string[] {
  const position = new Map(steps.filter((s) => s.planet).map((s, i) => [s.planet!, i]));
  const warnings: string[] = [];
  for (const step of steps) {
    if (!step.planet) continue;
    for (const { planet, count } of stepDetails(step).needs) {
      const pos = position.get(planet);
      if (pos !== undefined && pos > position.get(step.planet)!)
        warnings.push(`"${step.id}" a besoin de "${planet}" (${count} objets), placée après elle`);
    }
  }
  return warnings;
}
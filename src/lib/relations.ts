import type { GameItem, ItemId } from "../types/game";
import { items, recipes, visibleItems } from "../data";

/* Index inversés, calculés une seule fois au chargement */

/** ingrédient → objets dont la recette l'utilise (avec la quantité) */
const usedInIndex = new Map<ItemId, { item: ItemId; qty: number }[]>();
for (const recipe of recipes)
  for (const ing of recipe.ingredients)
    usedInIndex.set(ing.item, [...(usedInIndex.get(ing.item) ?? []), { item: recipe.output, qty: ing.qty }]);

/** objet → niveau précédent (inverse de nextTier) */
const previousTierIndex = new Map<ItemId, ItemId>();
for (const item of items) if (item.nextTier) previousTierIndex.set(item.nextTier, item.id);

/** objet → puces de plan qui le débloquent (inverse de unlocks) */
const chipsIndex = new Map<ItemId, ItemId[]>();
for (const item of visibleItems)
  if (item.unlocks) chipsIndex.set(item.unlocks, [...(chipsIndex.get(item.unlocks) ?? []), item.id]);

/** Recettes qui utilisent cet objet (objets internes exclus) */
export function usedIn(id: ItemId): { item: GameItem; qty: number }[] {
  const visible = new Set(visibleItems.map((i) => i.id));
  return (usedInIndex.get(id) ?? [])
    .filter((u) => visible.has(u.item))
    .map((u) => ({ item: visibleItems.find((i) => i.id === u.item)!, qty: u.qty }));
}

export function previousTier(id: ItemId): ItemId | undefined {
  return previousTierIndex.get(id);
}

export function unlockedByChips(id: ItemId): ItemId[] {
  return chipsIndex.get(id) ?? [];
}
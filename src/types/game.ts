export type PlanetId = string;
export type ItemId = string;

export type PlanetAccess =
  | { kind: "start" } // on peut y commencer une partie
  | { kind: "rocket"; from: PlanetId[] } // uniquement en fusée depuis ces planètes
  | { kind: "start-or-rocket"; from: PlanetId[] };

export interface Planet {
  id: PlanetId;
  name: string;
  type: "planet" | "moon";
  dlc: boolean;
  color: string;
  access: PlanetAccess;
  /** true = impossible de démarrer une nouvelle partie ici */
  noFreshStart?: boolean;
  exclusiveResources: ItemId[];
  notes?: string;
}

/* ---------- Objets (générés par scripts/build-recipes.mjs : src/data/game-items.json) ---------- */

export interface GameItem {
  id: ItemId;
  kind: "item" | "building";
    /** Catégorie interne du jeu (itemCategory), décodée dans lib/categories.ts */
  category?: number;
  subCategory?: number;
  /** ≠ 0 : objet équipable */
  equipable?: number;
  /** ≠ 0 : objet consommable (boire, manger…) */
  usable?: number;
  /** Numéros des stations où l'objet se fabrique (à décoder plus tard) */
  craftedIn?: number[];
  /** Objet interne au jeu (état, décor, cosmétique) : masqué dans l'encyclopédie */
  internal?: boolean;
  /** Seuil de déblocage. "unit" est un numéro interne du jeu, pas encore décodé. */
  unlock?: { unit: number; value: number };
  terraformStages: string[];
  unlockInPlanets: string[];
  notAllowedPlanets: string[];
  /** Production par seconde (une valeur négative = consommation, ex. énergie) */
  production?: Partial<
    Record<"oxygen" | "pressure" | "heat" | "energy" | "plants" | "insects" | "animals" | "purification", number>
  >;
  /** Niveau suivant (ex. Drill1 → Drill2) */
  nextTier?: ItemId;
  /** Chemin de l'icône dans /public */
  icon?: string;
}

/* ---------- Infos ajoutées à la main (src/data/items.json) ---------- */

export interface ItemExtra {
  id: ItemId;
  /** Nom français affiché */
  nameFr?: string;
  /** Planètes où l'on trouve cette ressource brute */
  foundOn: PlanetId[];
  description?: string;
}

/* ---------- Recettes (générées : src/data/recipes.json) ---------- */

export interface Recipe {
  output: ItemId;
  ingredients: { item: ItemId; qty: number }[];
}
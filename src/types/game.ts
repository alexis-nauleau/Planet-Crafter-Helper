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

export interface GameItem {
  id: ItemId;
  kind: "item" | "building";
  category?: number;
  subCategory?: number;
  equipable?: number;
  usable?: number;
  craftedIn?: number[];
  internal?: boolean;
  unlock?: { unit: number; value: number };
  terraformStages: string[];
  unlockInPlanets: string[];
  notAllowedPlanets: string[];
  production?: Partial<
    Record<"oxygen" | "pressure" | "heat" | "energy" | "plants" | "insects" | "animals" | "purification", number>
  >;
  nextTier?: ItemId;
  icon?: string;
  unlocks?: ItemId;
}

export interface Recipe {
  output: ItemId;
  ingredients: { item: ItemId; qty: number }[];
}
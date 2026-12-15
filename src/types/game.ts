export type PlanetId = string;
export type ItemId = string;

export type PlanetAccess =
  | { kind: "start" }
  | { kind: "rocket"; from: PlanetId[] }
  | { kind: "start-or-rocket"; from: PlanetId[] };

export interface Planet {
  id: PlanetId; name: string; type: "planet" | "moon"; dlc: boolean; color: string;
  access: PlanetAccess; noFreshStart?: boolean; notes?: string;
  steamAppId?: number;
}

export interface GameItem {
  id: ItemId; kind: "item" | "building";
  category?: number; subCategory?: number; equipable?: number; usable?: number; craftedIn?: number[];
  internal?: boolean; unlock?: { unit: number; value: number };
  /** Conditions de déblocage propres à certaines planètes  */
  requirements?: { planet?: PlanetId; unit: number; value: number; stage?: string }[];
  terraformStages: string[]; unlockInPlanets: string[]; notAllowedPlanets: string[];
  production?: Partial<Record<"oxygen" | "pressure" | "heat" | "energy" | "plants" | "insects" | "animals" | "purification" | "magneticstabilization", number>>;
  nextTier?: ItemId; icon?: string;
  /** Puce de plan : */
  unlocks?: ItemId;
}

export interface Recipe { output: ItemId; ingredients: { item: ItemId; qty: number }[]; }
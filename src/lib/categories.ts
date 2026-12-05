import type { GameItem } from "../types/game";


import namesFrGenerated from "../data/names-fr.generated.json";
import namesFrManual from "../data/names-fr.json";
import descriptionsFr from "../data/descriptions-fr.generated.json";

const DESCRIPTIONS_FR: Record<string, string> = descriptionsFr;


export function descriptionOf(item: GameItem): string | undefined {
  return DESCRIPTIONS_FR[item.id];
}

export const CATEGORIES = [
  { id: "minerais", label: "Minerais" },
  { id: "ressources", label: "Ressources" },
  { id: "batiments", label: "Bâtiments" },
  { id: "plantes", label: "Plantes" },
  { id: "animaux", label: "Animaux" },
  { id: "equipement", label: "Équipement" },
  { id: "nourriture", label: "Nourriture" },
  { id: "autres", label: "Autres" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

// Noms officiels du jeu, que tes corrections manuelles (names-fr.json) peuvent écraser
const NAMES_FR: Record<string, string> = { ...namesFrGenerated, ...namesFrManual };

/** Nom français officiel, sinon l'id découpé ("AirFilter1" → "Air Filter 1") */
export function displayName(item: GameItem): string {
  return NAMES_FR[item.id] ?? item.id.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/-/g, " ");
}

// Le jeu range minerais et composants dans la même catégorie (0) :
// les minerais sont donc listés explicitement (objets sans recette, extraits du sol).
const ORE_IDS = new Set([
  "Aluminium", "Cobalt", "ice", "Iridium", "Iron", "Magnesium", "Minable-Tungsten",
  "Obsidian", "Osmium", "Phosphorus", "Selenium", "Silicon", "Sulfur", "Titanium",
  "Uranim", "Zeolite",
]);


const GAME_CATEGORY: Record<number, CategoryId> = {
  1: "equipement",
  2: "plantes", 
  3: "plantes", 
  5: "plantes", 
  6: "animaux", 
  12: "nourriture",
};

export function categoryOf(item: GameItem): CategoryId {
  if (item.kind === "building") return "batiments";
  if (ORE_IDS.has(item.id)) return "minerais";

  const fromGame = item.category !== undefined ? GAME_CATEGORY[item.category] : undefined;
  if (fromGame) return fromGame;

  if (item.category === 0) {
    // Plantes aquatiques rangées en catégorie 0 par le jeu
    if (/^(Algae|Phytoplankton)/.test(item.id)) return "plantes";
    // Plans et jetons : ni des ressources ni des objets à fabriquer
    if (/^(Blueprint|TerraTokens)/.test(item.id)) return "autres";
    return "ressources";
  }
  return "autres";
}
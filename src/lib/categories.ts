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
  { id: "magnetaris", label: "Ressources de Magnetaris" },
  { id: "autres", label: "Autres" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

const NAMES_FR: Record<string, string> = { ...namesFrGenerated, ...namesFrManual };

function nameOf(id: string): string {
  return NAMES_FR[id] ?? id.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/-/g, " ");
}

export function displayName(item: GameItem): string {
  const target = /^Blueprint(.+)$/.exec(item.id)?.[1];
  if (NAMES_FR[item.id] || !target) return nameOf(item.id);
  return `Plan : ${nameOf(target)}`;
}

const ORE_IDS = new Set([
      "Aluminium", "Cobalt", "ice", "Iridium", "Iron", "Magnesium", "Minable-Neodymium", "Minable-Tungsten",
]);

const GAME_CATEGORY: Record<number, CategoryId> = {
  1: "equipement",
  2: "plantes",
  3: "plantes",
  5: "plantes",
  6: "animaux",
  12: "nourriture",
  14: "magnetaris",
};
export function categoryLabel(item: GameItem): string {
  const id = categoryOf(item);
  return CATEGORIES.find((c) => c.id === id)!.label;
}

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

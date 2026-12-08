import achievementsJson from "../data/achievements.json";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  descriptionFr?: string;
  hidden: boolean;
  icon: string;
  iconGray: string;
  percent: number;
}

export const achievements = achievementsJson as Achievement[];

export const RARITIES = [
  { id: "commun", label: "Commun", min: 50 },
  { id: "peu-commun", label: "Peu commun", min: 20 },
  { id: "rare", label: "Rare", min: 5 },
  { id: "tres-rare", label: "Très rare", min: 0 },
] as const;

export type RarityId = (typeof RARITIES)[number]["id"];

export function rarityOf(percent: number): RarityId {
  return RARITIES.find((r) => percent >= r.min)!.id;
}
const DESCRIPTIONS_FR: Record<string, string> = descriptionsFr;

export function descriptionFr(id: string): string | undefined {
  return DESCRIPTIONS_FR[id];
}
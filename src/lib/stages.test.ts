import { describe, expect, it, vi } from "vitest";
import type { GameItem } from "../types/game";

// Données de test : on remplace les vraies données du jeu pour que les tests
// ne dépendent pas d'une mise à jour (seuils réels de Prime et Selenea).
vi.mock("../data/terra-stages.json", () => ({
  default: {
    prime: [
      { id: "Barren", value: 0 },
      { id: "Bluesky", value: 175_000 },
      { id: "Clouds", value: 350_000 },
      { id: "Mammals", value: 1_250_000_000_000 },
      { id: "Complete", value: 4_000_000_000_000 },
    ],
    selenea: [
      { id: "Barren", value: 0 },
      { id: "ClearSky", value: 20_000_000_000 },
    ],
  },
}));
vi.mock("../data/stages-fr.generated.json", () => ({
  default: { Barren: "Aride", Bluesky: "Ciel bleu", Clouds: "Nuages", Mammals: "Mammifères", Complete: "Terraformation complète", ClearSky: "Ciel dégagé" },
}));

const { stageAt, unlockLabel } = await import("./stages");

const item = (overrides: Partial<GameItem>): GameItem => ({
  id: "Test",
  kind: "item",
  terraformStages: [],
  unlockInPlanets: [],
  notAllowedPlanets: [],
  ...overrides,
});

describe("stageAt", () => {
  it("renvoie la phase atteinte pour une valeur de Ti", () => {
    expect(stageAt("prime", 345_000)).toBe("Ciel bleu"); // entre Ciel bleu (175 k) et Nuages (350 k)
    expect(stageAt("prime", 350_000)).toBe("Nuages"); // le seuil exact appartient à la nouvelle phase
    expect(stageAt("prime", 4_150_000_000_000)).toBe("Terraformation complète");
  });

  it("utilise les phases de la planète demandée", () => {
    expect(stageAt("selenea", 25_000_000_000)).toBe("Ciel dégagé");
  });

  it("renvoie undefined pour une planète inconnue", () => {
    expect(stageAt("inconnue", 1000)).toBeUndefined();
  });
});

describe("unlockLabel", () => {
  it("ajoute la phase pour un seuil en Ti, sur Prime par défaut", () => {
    expect(unlockLabel(item({ unlock: { unit: 5, value: 345_000 } }))).toBe("345,00 kTi (phase Ciel bleu)");
  });

  it("utilise la planète du plan quand il en a une", () => {
    expect(unlockLabel(item({ unlock: { unit: 5, value: 25_000_000_000 }, unlockInPlanets: ["selenea"] }))).toBe(
      "25,00 GTi (phase Ciel dégagé)",
    );
  });

  it("n'ajoute pas de phase pour une autre jauge", () => {
    expect(unlockLabel(item({ unlock: { unit: 3, value: 10_000 } }))).toBe("10,00 nK");
  });

  it("renvoie undefined sans seuil", () => {
    expect(unlockLabel(item({}))).toBeUndefined();
  });
});
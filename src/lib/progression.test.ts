import { describe, expect, it, vi } from "vitest";

// Un mini-jeu fictif qui reproduit les dépendances réelles :
// un objet de Selenea demande un matériau d'Aqualis, un objet de fin de partie demande les deux.
vi.mock("../data", () => {
  const base = { terraformStages: [], notAllowedPlanets: [] };
  const items = [
    { ...base, id: "Iron", kind: "item", unlockInPlanets: [] },
    { ...base, id: "Phosphorus", kind: "item", unlockInPlanets: ["aqualis"] },
    { ...base, id: "Selenium", kind: "item", unlockInPlanets: ["selenea"] },
    { ...base, id: "Tree15Seed", kind: "item", unlockInPlanets: ["selenea"] },
    { ...base, id: "Backpack7", kind: "item", unlockInPlanets: [] },
  ];
  const recipes = [
    { output: "Tree15Seed", ingredients: [{ item: "Phosphorus", qty: 1 }, { item: "Iron", qty: 2 }] },
    { output: "Backpack7", ingredients: [{ item: "Selenium", qty: 2 }, { item: "Tree15Seed", qty: 1 }] },
  ];
  return {
    visibleItems: items,
    itemById: new Map(items.map((i) => [i.id, i])),
    recipeByOutput: new Map(recipes.map((r) => [r.output, r])),
  };
});

// Ordre volontairement faux : Selenea avant Aqualis
vi.mock("../data/progression.json", () => ({
  default: [
    { id: "selenea", planet: "selenea", title: "", description: "" },
    { id: "aqualis", planet: "aqualis", title: "", description: "" },
    { id: "endgame", kind: "endgame", title: "", description: "" },
  ],
}));

const { checkOrder, stepDetails, steps } = await import("./progression");
const step = (id: string) => steps.find((s) => s.id === id)!;

describe("stepDetails", () => {
  it("détecte qu'une planète a besoin des matériaux d'une autre", () => {
    expect(stepDetails(step("selenea")).needs).toEqual([{ planet: "aqualis", count: 1 }]);
  });

  it("liste ce qu'il faut rapporter d'une planète", () => {
    const ids = stepDetails(step("aqualis")).bringBack.map((i) => i.id);
    expect(ids).toEqual(["Phosphorus"]);
  });

  it("compte les objets rendus possibles ailleurs", () => {
    // Tree15Seed (Selenea) et Backpack7 (partout) demandent du phosphore, directement ou non
    expect(stepDetails(step("aqualis")).enablesCount).toBe(2);
  });

  it("trouve les objets de fin de partie (matériaux de plusieurs planètes)", () => {
    expect(stepDetails(step("endgame")).endgameItems.map((i) => i.id)).toEqual(["Backpack7"]);
  });
});

describe("checkOrder", () => {
  it("signale une étape placée avant une planète dont elle dépend", () => {
    const warnings = checkOrder();
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('"selenea" a besoin de "aqualis"');
  });
});
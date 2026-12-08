import { describe, expect, it, vi } from "vitest";

vi.mock("../data/achievements.json", () => ({ default: [] }));
const { rarityOf } = await import("./achievements");

describe("rarityOf", () => {
  it("classe un succès selon la part de joueurs qui l'ont débloqué", () => {
    expect(rarityOf(87.7)).toBe("commun");
    expect(rarityOf(21.4)).toBe("peu-commun");
    expect(rarityOf(8)).toBe("rare");
    expect(rarityOf(2)).toBe("tres-rare");
  });

  it("place les seuils exacts dans la catégorie la plus courante", () => {
    expect(rarityOf(50)).toBe("commun");
    expect(rarityOf(5)).toBe("rare");
  });
});
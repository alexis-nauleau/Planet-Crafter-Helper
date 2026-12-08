import { describe, expect, it } from "vitest";
import { formatProduction, formatUnlock, unitLabel } from "./units";

describe("formatUnlock", () => {
  it("choisit le bon préfixe et affiche deux décimales, comme en jeu", () => {
    expect(formatUnlock(5, 4_150_000_000_000)).toBe("4,15 TTi"); // fusée interplanétaire
    expect(formatUnlock(5, 345_000)).toBe("345,00 kTi");
    expect(formatUnlock(3, 10_000)).toBe("10,00 nK"); // exosquelette T2
    expect(formatUnlock(4, 70)).toBe("70,00 nPa"); // réservoir d'oxygène T2
  });

  it("passe en notation scientifique au-delà du plus grand préfixe", () => {
    expect(formatUnlock(10, 1.5e31)).toBe("1,5 × 10³¹ Ti"); // jetpack T5
  });

  it("reste lisible pour une unité inconnue", () => {
    expect(formatUnlock(99, 42)).toBe("42");
  });
});

describe("formatProduction", () => {
  it("affiche une production par seconde", () => {
    expect(formatProduction("pressure", 1.5)).toBe("+1,50 nPa/s");
  });

  it("affiche l'énergie en kW, avec un signe moins pour une consommation", () => {
    expect(formatProduction("energy", -5)).toBe("−5 kW");
    expect(formatProduction("energy", 12)).toBe("+12 kW");
  });
});

describe("unitLabel", () => {
  it("donne le nom de la jauge", () => {
    expect(unitLabel(5)).toBe("Terraformation");
    expect(unitLabel(99)).toBe("Unité 99");
  });
});
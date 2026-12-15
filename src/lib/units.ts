// Jauges du jeu, indexées par le numéro interne unlockingWorldUnit.
// Correspondances vérifiées en comparant des seuils de déblocage connus (voir docs/EXTRACTION.md).
// Les unités affichées sont celles du jeu, avec un préfixe tous les ×1000.
interface WorldUnit {
    label: string;
    units: string[]; // du plus petit au plus grand

}
const PRODUCTION_UNIT: Record<string, number> = {
    oxygen: 1, heat: 3, pressure: 4, plants: 7, insects: 8, animals: 9, purification: 11,
    magneticStabilization: 12,
};

/** "+1,50 nPa/s", ou pour l'énergie "−5 kW" (valeur négative = consommation) */
export function formatProduction(key: string, value: number): string {
    if (key === "energy") return `${value > 0 ? "+" : "−"}${Math.abs(value).toLocaleString("fr-FR")} kW`;
    const unit = PRODUCTION_UNIT[key];
    return unit ? `+${formatUnlock(unit, value)}/s` : `+${value.toLocaleString("fr-FR")}/s`;
}

export const PRODUCTION_LABELS: Record<string, string> = {
    oxygen: "Oxygène", heat: "Chaleur", pressure: "Pression", energy: "Énergie",
    plants: "Plantes", insects: "Insectes", animals: "Animaux", purification: "Purification",
    magneticstabilization: "Stabilisation magnétique",
};

export const WORLD_UNITS: Record<number, WorldUnit> = {
    1: { label: "Oxygène", units: ["ppq", "ppt", "ppb", "ppm", "%"] },
    3: { label: "Chaleur", units: ["pK", "nK", "µK", "mK", "K"] },
    4: { label: "Pression", units: ["nPa", "µPa", "mPa", "Pa", "kPa"] },
    5: { label: "Terraformation", units: ["Ti", "kTi", "MTi", "GTi", "TTi", "PTi", "ETi", "ZTi", "YTi"] },
    6: { label: "Biomasse", units: ["g", "kg", "t", "kt", "Mt", "Gt", "Tt"] },
    7: { label: "Plantes", units: ["g", "kg", "t", "kt", "Mt", "Gt", "Tt"] },
    8: { label: "Insectes", units: ["g", "kg", "t", "kt", "Mt", "Gt", "Tt"] },
    9: { label: "Animaux", units: ["g", "kg", "t", "kt", "Mt", "Gt", "Tt"] },
    10: { label: "Terraformation du système", units: ["Ti", "kTi", "MTi", "GTi", "TTi", "PTi", "ETi", "ZTi", "YTi"] },
    11: { label: "Purification", units: ["", "k", "M", "G", "T", "P"] },
        12: { label: "Stabilisation magnétique", units: ["nT", "µT", "mT", "T", "kT"] },
};
const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** 1.5e31 → "1,5 × 10³¹" */
function scientific(value: number): string {
    const exponent = Math.floor(Math.log10(value));
    const mantissa = (value / 10 ** exponent).toLocaleString("fr-FR", { maximumFractionDigits: 2 });
    const sup = String(exponent).split("").map((d) => SUPERSCRIPT[Number(d)]).join("");
    return `${mantissa} × 10${sup}`;
}

/** 4150000000000 (unité 5) → "4,15 TTi" */
export function formatUnlock(unit: number, value: number): string {
    const def = WORLD_UNITS[unit];
    if (!def) return value.toLocaleString("fr-FR");

    let scaled = value;
    let i = 0;
    while (scaled >= 1000 && i < def.units.length - 1) {
        scaled /= 1000;
        i++;
    }
    // Au-delà du plus grand préfixe : notation scientifique dans l'unité de base (1,5 × 10³¹ Ti)
    if (scaled >= 1000) return `${scientific(value)} ${def.units[0]}`.trim();

    //  toujours deux décimales 
    const number = scaled.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${number} ${def.units[i]}`.trim();
}

/** Les jauges, dans l'ordre d'affichage */
export const WORLD_UNIT_IDS = [5, 1, 3, 4, 6, 7, 8, 9, 11, 12, 10];

export function unitLabel(unit: number): string {
    return WORLD_UNITS[unit]?.label ?? `Unité ${unit}`;
}
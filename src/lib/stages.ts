import type { GameItem, PlanetId } from "../types/game";
import terraStagesJson from "../data/terra-stages.json";
import stageNamesFr from "../data/stages-fr.generated.json";
import { formatUnlock } from "./units";

interface TerraStage {
  id: string;
  /** Seuil de début de la phase, en Ti */
  value: number;
}

const TERRA_STAGES: Record<PlanetId, TerraStage[]> = terraStagesJson;
const STAGE_NAMES_FR: Record<string, string> = stageNamesFr;
const TERRAFORMATION_UNIT = 5;

/** Phase de terraformation atteinte sur une planète pour une valeur de Ti donnée */
export function stageAt(planet: PlanetId, value: number): string | undefined {
  const stages = TERRA_STAGES[planet];
  if (!stages) return undefined;
  let reached: TerraStage | undefined;
  for (const stage of stages) if (stage.value <= value) reached = stage;
  return reached ? (STAGE_NAMES_FR[reached.id] ?? reached.id) : undefined;
}

/**
 * Seuil de déblocage lisible : "345,00 kTi (phase Ciel bleu)".
 * La phase n'est ajoutée que pour la terraformation (Ti), sur la planète du plan, ou Prime par défaut.
 */
export function unlockLabel(item: GameItem): string | undefined {
  if (!item.unlock) return undefined;
  const { unit, value } = item.unlock;
  const amount = formatUnlock(unit, value);
  if (unit !== TERRAFORMATION_UNIT) return amount;

  const planet = item.unlockInPlanets[0] ?? "prime";
  const stage = stageAt(planet, value);
  return stage ? `${amount} (phase ${stage})` : amount;
}
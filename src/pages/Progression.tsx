import type { CSSProperties } from "react";
import { itemById, planetById } from "../data";
import { checkOrder, stepDetails, steps, type ProgressionStep } from "../lib/progression";
import { displayName } from "../lib/categories";
import { unitLabel } from "../lib/units";
import { unlockLabel } from "../lib/stages";
import { useLocalStorage } from "../hooks/UseLocalStorage";
import type { GameItem } from "../types/game";
import ItemSlot from "../components/ItemSlot";
import "./Progression.css";

if (import.meta.env.DEV) {
  const warnings = checkOrder();
  if (warnings.length) console.warn("[progression] Ordre incohérent :\n" + warnings.join("\n"));
}

/** "Se débloque à 4,15 TTi (Terraformation)" */
function unlockText(item: GameItem): string | undefined {
  if (!item.unlock) return undefined;
    // La phase remplace le nom de la jauge quand elle existe : "4,15 TTi (phase Terraformation complète)"
  const label = unlockLabel(item)!;
  return label.includes("(phase") ? label : `${label} (${unitLabel(item.unlock.unit)})`;
}

function ItemRow({ item }: { item: GameItem }) {
  const unlock = unlockText(item);
  return (
    <li className="step__item">
      <ItemSlot icon={item.icon} label={displayName(item)} size={44} />
      <div>
        <strong>{displayName(item)}</strong>
        {unlock && <span className="step__unlock">Se débloque à {unlock}</span>}
      </div>
    </li>
  );
}

function Step({ step, index, done, current, onToggle }: {
  step: ProgressionStep;
  index: number;
  done: boolean;
  current: boolean;
  onToggle: () => void;
}) {
  const planet = step.planet ? planetById.get(step.planet) : undefined;
  const details = stepDetails(step);
  const milestones = (step.milestones ?? [])
    .map((id) => itemById.get(id))
    .filter((i): i is GameItem => i !== undefined);

  const className = ["step", done && "is-done", current && "is-current"].filter(Boolean).join(" ");

  return (
    <li className={className} style={{ "--step-color": planet?.color ?? "var(--color-gold)" } as CSSProperties}>
      <div className="step__marker" aria-hidden="true">{done ? "✓" : step.optional ? "+" : index}</div>

      <div className="step__content">
        <header className="step__header">
          <h2>{step.title}</h2>
          <label className="step__check">
            <input type="checkbox" checked={done} onChange={onToggle} />
            Terminé
          </label>
        </header>

        {!done && (
          <>
            <p className="step__description">{step.description}</p>

            {(details.needs.length > 0 || details.enablesCount > 0) && (
              <ul className="step__reasons">
                {details.needs.map(({ planet: p, count }) => (
                  <li key={p}>
                    Demande des matériaux de <strong>{planetById.get(p)?.name ?? p}</strong> ({count} objet{count > 1 ? "s" : ""})
                  </li>
                ))}
                {details.enablesCount > 0 && (
                  <li>
                    Rend possible <strong>{details.enablesCount} objet{details.enablesCount > 1 ? "s" : ""}</strong> sur d'autres planètes
                  </li>
                )}
              </ul>
            )}

            {milestones.length > 0 && (
              <section>
                <h3>Objets clés</h3>
                <ul className="step__items">
                  {milestones.map((item) => <ItemRow key={item.id} item={item} />)}
                </ul>
              </section>
            )}

            {details.bringBack.length > 0 && (
              <section>
                <h3>À rapporter pour la suite</h3>
                <div className="step__slots">
                  {details.bringBack.map((item) => (
                    <ItemSlot key={item.id} icon={item.icon} label={displayName(item)} size={48} color={planet?.color} />
                  ))}
                </div>
              </section>
            )}

            {details.endgameItems.length > 0 && (
              <section>
                <h3>Objets de fin de partie ({details.endgameItems.length})</h3>
                <ul className="step__items">
                  {details.endgameItems.map((item) => <ItemRow key={item.id} item={item} />)}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </li>
  );
}

export default function Progression() {
  const [completed, setCompleted] = useLocalStorage<string[]>("progression-completed", []);
  const toggle = (id: string) =>
    setCompleted((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const mainSteps = steps.filter((s) => !s.optional);
  const optionalSteps = steps.filter((s) => s.optional);
  const currentId = mainSteps.find((s) => !completed.includes(s.id))?.id;
  const doneCount = mainSteps.filter((s) => completed.includes(s.id)).length;

  return (
    <section>
      <h1>Progression</h1>
      <p className="progression__intro">
        Un ordre de visite calculé à partir des recettes du jeu : chaque étape fournit les matériaux dont les suivantes ont besoin.
      </p>
      <p className="progression__count">{doneCount} / {mainSteps.length} étapes terminées</p>

      <ol className="stepper">
        {mainSteps.map((step, i) => (
          <Step
            key={step.id}
            step={step}
            index={i + 1}
            done={completed.includes(step.id)}
            current={step.id === currentId}
            onToggle={() => toggle(step.id)}
          />
        ))}
      </ol>

      {optionalSteps.length > 0 && (
        <>
          <h2 className="progression__optional">Facultatif, à tout moment</h2>
          <ol className="stepper">
            {optionalSteps.map((step) => (
              <Step
                key={step.id}
                step={step}
                index={0}
                done={completed.includes(step.id)}
                current={false}
                onToggle={() => toggle(step.id)}
              />
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
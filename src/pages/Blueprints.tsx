import { useMemo, useState, type CSSProperties } from "react";
import { itemById, planetById, visibleItems } from "../data";
import { displayName } from "../lib/categories";
import { formatUnlock, unitLabel, WORLD_UNIT_IDS } from "../lib/units";
import ItemSlot from "../components/ItemSlot";
import "./Blueprints.css";
import UnitsLegend from "../components/UnitsLegend";

// Plans = objets qui se débloquent quand une jauge atteint un seuil
const blueprints = visibleItems
  .filter((item) => item.unlock && item.unlock.value > 0)
  .sort((a, b) => a.unlock!.value - b.unlock!.value);

// Plans à trouver = puces de plan récupérées dans le monde, qui débloquent un objet sans seuil
const chips = visibleItems
  .filter((item) => item.unlocks)
  .sort((a, b) => displayName(a).localeCompare(displayName(b), "fr"));

export default function Blueprints() {
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState<number | "all">("all");

  // Jauges réellement présentes dans les données, dans l'ordre d'affichage
  const units = WORLD_UNIT_IDS.filter((u) => blueprints.some((b) => b.unlock!.unit === u));

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = blueprints.filter(
      (item) =>
        (unit === "all" || item.unlock!.unit === unit) &&
        (!q || displayName(item).toLowerCase().includes(q)),
    );
    return units
      .map((u) => ({ unit: u, items: filtered.filter((item) => item.unlock!.unit === u) }))
      .filter((g) => g.items.length > 0);
  }, [query, unit, units]);

  const filteredChips = useMemo(() => {
    if (unit !== "all") return [];
    const q = query.trim().toLowerCase();
    return chips.filter((chip) => {
      const target = itemById.get(chip.unlocks!);
      const text = `${displayName(chip)} ${target ? displayName(target) : ""}`.toLowerCase();
      return !q || text.includes(q);
    });
  }, [query, unit]);



  return (
    <section>
      <h1>Plans</h1>
      <p className="blueprints__intro">
        Chaque plan se débloque quand une jauge de terraformation de la planète atteint un seuil. Triés du plus accessible au plus avancé.
      </p>

      <input
        className="blueprints__search"
        type="search"
        placeholder="Rechercher un plan…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="blueprints__filters">
        <button className={unit === "all" ? "is-active" : ""} onClick={() => setUnit("all")}>
          Tous les plans
        </button>
        {units.map((u) => (
          <button key={u} className={unit === u ? "is-active" : ""} onClick={() => setUnit(u)}>
            {unitLabel(u)}
          </button>
        ))}
      </div>
      <UnitsLegend />


      {groups.map((group) => (
        <section key={group.unit} className="blueprints__group">
          <h2>
            {unitLabel(group.unit)} <span>({group.items.length})</span>
          </h2>
          <ul className="blueprints__list">
            {group.items.map((item) => (
              <li key={item.id} className="blueprint">
                <ItemSlot icon={item.icon} label={displayName(item)} size={44} />
                <span className="blueprint__name">{displayName(item)}</span>
                <span className="blueprint__planets">
                  {item.unlockInPlanets.map((p) => {
                    const planet = planetById.get(p);
                    return (
                      <span
                        key={p}
                        className="blueprint__planet"
                        style={{ "--planet-color": planet?.color } as CSSProperties}
                      >
                        {planet?.name ?? p}
                      </span>
                    );
                  })}
                </span>
                <span className="blueprint__threshold">
                  {formatUnlock(item.unlock!.unit, item.unlock!.value)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {filteredChips.length > 0 && (
        <section className="blueprints__group">
          <h2>
            Plans à trouver <span>({filteredChips.length})</span>
          </h2>
          <p className="blueprints__hint">
            Ces plans ne dépendent d'aucune jauge : ils se débloquent en ramassant une puce de plan.
          </p>
          <ul className="blueprints__list">
            {filteredChips.map((chip) => {
              const target = itemById.get(chip.unlocks!);
              return (
                <li key={chip.id} className="blueprint blueprint--chip">
                  <ItemSlot icon={chip.icon} label={displayName(chip)} size={44} />
                  <span className="blueprint__name">{displayName(chip)}</span>
                  <span className="blueprint__arrow" aria-label="débloque">→</span>
                  <span className="blueprint__target">
                    {target ? (
                      <>
                        <ItemSlot icon={target.icon} label={displayName(target)} size={36} />
                        {displayName(target)}
                      </>
                    ) : (
                      <span className="blueprint__unknown">{chip.unlocks}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </section>
  );
}
import { useMemo, useState, type CSSProperties } from "react";
import { planetById, visibleItems } from "../data";
import { displayName } from "../lib/categories";
import { formatUnlock, unitLabel, WORLD_UNIT_IDS } from "../lib/units";
import ItemSlot from "../components/ItemSlot";
import "./Blueprints.css";

// Plans = objets qui se débloquent quand une jauge atteint un seuil
const blueprints = visibleItems
  .filter((item) => item.unlock && item.unlock.value > 0)
  .sort((a, b) => a.unlock!.value - b.unlock!.value);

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

  const total = groups.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <section>
      <h1>Plans</h1>
      <p className="blueprints__intro">
        Chaque plan se débloque quand une jauge de la planète atteint un seuil. Triés du plus accessible au plus avancé.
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
          Toutes les jauges
        </button>
        {units.map((u) => (
          <button key={u} className={unit === u ? "is-active" : ""} onClick={() => setUnit(u)}>
            {unitLabel(u)}
          </button>
        ))}
      </div>

      <p className="blueprints__count">{total} plans</p>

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
    </section>
  );
}
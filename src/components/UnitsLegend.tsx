import { WORLD_UNITS, WORLD_UNIT_IDS } from "../lib/units";
import "./UnitsLegend.css";

/** Légende repliable des unités du jeu, générée depuis lib/units.ts */
export default function UnitsLegend() {
  return (
    <details className="units-legend">
      <summary>Comprendre les unités</summary>
      <p>
        Chaque unité vaut <strong>1 000 fois</strong> la précédente : 1 kTi = 1 000 Ti, 1 MTi = 1 000 kTi, etc.
      </p>
      <table>
        <thead>
          <tr>
            <th>Jauge</th>
            <th>Unités, de la plus petite à la plus grande</th>
          </tr>
        </thead>
        <tbody>
          {WORLD_UNIT_IDS.map((id) => {
            const unit = WORLD_UNITS[id];
            return (
              <tr key={id}>
                <td>{unit.label}</td>
                <td>{unit.units.filter(Boolean).join(" → ")}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </details>
  );
}
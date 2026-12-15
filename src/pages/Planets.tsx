import type { CSSProperties } from "react";
import { planets } from "../data";
import { accessLabel, exclusiveItemsByCategory } from "../lib/planets";
import { displayName } from "../lib/categories";
import ItemSlot from "../components/ItemSlot";
import SteamLink from "../components/Steamlink";
import "./Planets.css";

export default function Planets() {
  return (
    <section>
      <h1>Planètes et lunes</h1>
      <p className="planets__intro">
        Ce que chaque planète permet de débloquer, et qu'on ne trouve nulle part ailleurs.
      </p>

      <div className="planets__list">
        {planets.map((planet) => {
          const groups = exclusiveItemsByCategory(planet.id);
          const total = groups.reduce((sum, g) => sum + g.items.length, 0);

          return (
            <article
              key={planet.id}
              className="planet-card"
              style={{ "--planet-color": planet.color } as CSSProperties}
            >
              <header className="planet-card__header">
                <h2>{planet.name}</h2>
                <div className="planet-card__tags">
                  <span>{planet.type === "moon" ? "Lune" : "Planète"}</span>
                  {planet.dlc && <span>DLC</span>}
                  {planet.noFreshStart && <span>Pas de nouvelle partie</span>}
                </div>
              </header>

              <p className="planet-card__access">{accessLabel(planet)}</p>
              {planet.notes && <p className="planet-card__notes">{planet.notes}</p>}

              {planet.steamAppId && (
                <div className="planet-card__steam">
                  <SteamLink appId={planet.steamAppId} label={`DLC ${planet.name} sur Steam`} />
                </div>
              )}

              {total === 0 ? (
                <p className="planet-card__empty">Aucun objet exclusif.</p>
              ) : (
                <>
                  <h3 className="planet-card__subtitle">
                    {total} {total > 1 ? "objets exclusifs" : "objet exclusif"}
                  </h3>
                  {groups.map((group) => (
                    <div key={group.id} className="planet-card__group">
                      <h4>{group.label}</h4>
                      <div className="planet-card__items">
                        {group.items.map((item) => (
                          <ItemSlot
                            key={item.id}
                            icon={item.icon}
                            label={displayName(item)}
                            size={48}
                            color={planet.color}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
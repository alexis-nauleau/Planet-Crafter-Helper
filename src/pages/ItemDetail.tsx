import type { CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import type { GameItem } from "../types/game";
import { itemById, planetById, recipeByOutput } from "../data";
import { categoryLabel, descriptionOf, displayName } from "../lib/categories";
import { originPlanets } from "../lib/origin";
import { previousTier, unlockedByChips, usedIn } from "../lib/relations";
import { unlockLabel } from "../lib/stages";
import { formatProduction, formatUnlock, PRODUCTION_LABELS, unitLabel } from "../lib/units";
import ItemSlot from "../components/ItemSlot";
import ItemLink from "../components/ItemLink";
import "./ItemDetail.css";

export default function ItemDetail() {
  const { id = "" } = useParams();
  const item = itemById.get(id);

  if (!item || item.internal) {
    return (
      <section>
        <h1>Objet introuvable</h1>
        <p>Aucun objet ne correspond à « {id} ».</p>
        <Link to="/encyclopedie">← Retour à l'encyclopédie</Link>
      </section>
    );
  }

  const origins = originPlanets(item.id);
  const color = origins.length === 1 ? planetById.get(origins[0])?.color : undefined;
  const recipe = recipeByOutput.get(item.id);
  const uses = usedIn(item.id);
  const description = descriptionOf(item);
  const unlock = unlockLabel(item);
  const production = Object.entries(item.production ?? {});
  const prev = previousTier(item.id);
  const chips = unlockedByChips(item.id);
  const requirements = item.requirements ?? [];
  const planetRequirements = requirements.filter((r) => r.planet);
  const globalRequirements = requirements.filter((r) => !r.planet);
  const get = (itemId?: string) => (itemId ? itemById.get(itemId) : undefined);

  return (
    <article className="item-detail" style={color ? ({ "--planet-color": color } as CSSProperties) : undefined}>
      <Link to="/encyclopedie" className="item-detail__back">← Encyclopédie</Link>

      <header className="item-detail__header">
        <ItemSlot icon={item.icon} label={displayName(item)} size={112} color={color} />
        <div className="item-detail__info">
          <p className="item-detail__category">{categoryLabel(item)}</p>
          <h1>{displayName(item)}</h1>
          {origins.length > 0 && (
            <div className="item-detail__badges">
              {origins.map((p) => {
                const planet = planetById.get(p);
                return (
                  <span key={p} style={{ "--planet-color": planet?.color } as CSSProperties}>
                    {planet?.name ?? p}
                  </span>
                );
              })}
            </div>
          )}
          {description && <p className="item-detail__description">{description}</p>}
        </div>
      </header>

      <div className="item-detail__grid">
        {(unlock || chips.length > 0 || requirements.length > 0) && (
          <section className="item-detail__panel">
            <h2>Déblocage</h2>
            {unlock && item.unlock && (
              <p>
                <strong>{unlock}</strong>
                <br />
                <small>Jauge : {unitLabel(item.unlock.unit)}</small>
              </p>
            )}
            {planetRequirements.length > 0 && (
              <>
                <p>Sur certaines planètes, cette condition est remplacée par :</p>
                <ul className="item-detail__requirements">
                  {planetRequirements.map((r, i) => {
                    const planet = planetById.get(r.planet!);
                    return (
                      <li key={i} style={{ "--planet-color": planet?.color } as CSSProperties}>
                        <span>{planet?.name ?? r.planet}</span>
                        <strong>{formatUnlock(r.unit, r.value)}</strong>
                        <small>{unitLabel(r.unit)}</small>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {globalRequirements.length > 0 && (
              <>
                <p>Il faut aussi, sur toutes les planètes :</p>
                <ul className="item-detail__requirements">
                  {globalRequirements.map((r, i) => (
                    <li key={i}>
                      <strong>{formatUnlock(r.unit, r.value)}</strong>
                      <small>{unitLabel(r.unit)}</small>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {chips.length > 0 && (
              <>
                <p>Ou en ramassant la puce de plan :</p>
                {chips.map((chipId) => get(chipId) && <ItemLink key={chipId} item={get(chipId)!} />)}
              </>
            )}
          </section>
        )}

        {recipe && recipe.ingredients.length > 0 && (
          <section className="item-detail__panel">
            <h2>Recette</h2>
            <ul className="item-detail__list">
              {recipe.ingredients.map(({ item: ingId, qty }) => {
                const ingredient = get(ingId);
                return (
                  <li key={ingId}>
                    {ingredient ? <ItemLink item={ingredient} qty={qty} detail={`× ${qty}`} /> : `${qty} × ${ingId}`}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {production.length > 0 && (
          <section className="item-detail__panel">
            <h2>Production</h2>
            <dl className="item-detail__production">
              {production.map(([key, value]) => (
                <div key={key} className={value < 0 ? "is-negative" : ""}>
                  <dt>{PRODUCTION_LABELS[key] ?? key}</dt>
                  <dd>{formatProduction(key, value!)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {(prev || item.nextTier) && (
          <section className="item-detail__panel">
            <h2>Niveaux</h2>
            {get(prev) && <ItemLink item={get(prev)!} detail="Niveau précédent" />}
            {get(item.nextTier) && <ItemLink item={get(item.nextTier)!} detail="Niveau suivant" />}
          </section>
        )}
      </div>

      <section className="item-detail__panel item-detail__used-in">
        <h2>Utilisé dans {uses.length > 0 && <span>({uses.length})</span>}</h2>
        {uses.length === 0 ? (
          <p className="item-detail__empty">Aucune recette n'utilise cet objet.</p>
        ) : (
          <ul className="item-detail__list item-detail__list--grid">
            {uses.map(({ item: target, qty }: { item: GameItem; qty: number }) => (
              <li key={target.id}>
                <ItemLink item={target} detail={`demande ${qty}`} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
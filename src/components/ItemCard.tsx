import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { GameItem } from "../types/game";
import { itemById, planetById, recipeByOutput } from "../data";
import { originPlanets } from "../lib/origin";
import ItemSlot from "./ItemSlot";
import "./ItemCard.css";
import { descriptionOf, displayName } from "../lib/categories";


export default function ItemCard({ item }: { item: GameItem }) {
  const origins = originPlanets(item.id);
  const color = origins.length === 1 ? planetById.get(origins[0])?.color : undefined;
  const recipe = recipeByOutput.get(item.id);
  const description = descriptionOf(item);

  return (
    <Link to={`/objet/${encodeURIComponent(item.id)}`} className="item-card">
      <ItemSlot
        icon={item.icon}
        label={displayName(item)}
        title={description ? `${displayName(item)}\n\n${description}` : displayName(item)}
        size={80}
        color={color}
      />
      <h3>{displayName(item)}</h3>

      {origins.length > 0 && (
        <div className="item-card__badges">
          {origins.map((p) => {
            const planet = planetById.get(p);
            return (
              <span
                key={p}
                className="item-card__badge"
                style={{ "--planet-color": planet?.color } as CSSProperties}
              >
                {planet?.name ?? p}
              </span>
            );
          })}
        </div>
      )}

      {recipe && recipe.ingredients.length > 0 && (
        <div className="item-card__recipe" aria-label="Recette">
          {recipe.ingredients.map(({ item: ingId, qty }) => {
            const ingredient = itemById.get(ingId);
            const name = ingredient ? displayName(ingredient) : ingId;
            return <ItemSlot key={ingId} icon={ingredient?.icon} label={`${qty} × ${name}`} size={36} qty={qty} />;
          })}
        </div>
      )}
    </Link>
  );
}
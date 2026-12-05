import type { CSSProperties } from "react";
import type { GameItem } from "../types/game";
import { itemById, planetById, recipeByOutput } from "../data";
import { originPlanets } from "../lib/origin";
import { displayName } from "../lib/categories";
import ItemSlot from "./ItemSlot";
import "./ItemCard.css";

export default function ItemCard({ item }: { item: GameItem }) {
  const origins = originPlanets(item.id);
  const color = origins.length === 1 ? planetById.get(origins[0])?.color : undefined;
  const recipe = recipeByOutput.get(item.id);

  return (
    <article className="item-card">
      <ItemSlot icon={item.icon} label={displayName(item)} size={80} color={color} />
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
    </article>
  );
}
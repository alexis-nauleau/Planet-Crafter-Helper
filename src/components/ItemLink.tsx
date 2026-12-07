import { Link } from "react-router-dom";
import type { GameItem } from "../types/game";
import { displayName } from "../lib/categories";
import ItemSlot from "./ItemSlot";
import "./ItemLink.css";

export default function ItemLink({ item, qty, detail }: { item: GameItem; qty?: number; detail?: string }) {
  return (
    <Link to={`/objet/${encodeURIComponent(item.id)}`} className="item-link">
      <ItemSlot icon={item.icon} label={displayName(item)} size={44} qty={qty} />
      <span>
        <strong>{displayName(item)}</strong>
        {detail && <small>{detail}</small>}
      </span>
    </Link>
  );
}
import type { CSSProperties } from "react";
import "./ItemSlot.css";

interface ItemSlotProps {
  icon?: string;
  label: string;
  /** Taille du cadre en pixels */
  size?: number;
  qty?: number;
  color?: string;
  title?: string;
}

/** Case d'inventaire façon Planet Crafter : cadre aux coins coupés + icône */
export default function ItemSlot({ icon, label, size = 72, qty, color, title  }: ItemSlotProps) {
  const style = {
    "--slot-size": `${size}px`,
    ...(color && { "--slot-color": color }),
  } as CSSProperties;

  return (
        <div className="item-slot" style={style} title={title ?? label}>
      <div className="item-slot__inner">
        {icon ? (
          <img src={icon} alt={label} loading="lazy" />
        ) : (
          <span className="item-slot__missing" aria-label={label}>?</span>
        )}
      </div>
      {qty !== undefined && qty > 1 && <span className="item-slot__qty">×{qty}</span>}
    </div>
  );
}
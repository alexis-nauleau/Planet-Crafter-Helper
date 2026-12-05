import type { CSSProperties } from "react";
import "./ItemSlot.css";

interface ItemSlotProps {
  icon?: string;
  /** Texte alternatif (nom de l'objet) */
  label: string;
  /** Taille du cadre en pixels */
  size?: number;
  /** Quantité affichée en bas à droite (×2…) */
  qty?: number;
  /** Couleur du cadre (planète d'origine) */
  color?: string;
}

/** Case d'inventaire façon Planet Crafter : cadre aux coins coupés + icône */
export default function ItemSlot({ icon, label, size = 72, qty, color }: ItemSlotProps) {
  const style = {
    "--slot-size": `${size}px`,
    ...(color && { "--slot-color": color }),
  } as CSSProperties;

  return (
    <div className="item-slot" style={style} title={label}>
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
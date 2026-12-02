import { planetById } from "../data";
import { originPlanets } from "../lib/origin";


const origins = originPlanets(item.id);
const color = origins.length === 1 ? planetById.get(origins[0])?.color : undefined;



export default function Home() {
 return (
  <article
    className="card"
    style={color ? ({ "--planet-color": color } as React.CSSProperties) : undefined}
  >
    <h3>{item.id}</h3>
    {origins.map((p) => (
      <span key={p} className="planet-badge">{planetById.get(p)?.name}</span>
    ))}
  </article>
);
}
.card {
  border-left: 4px solid var(--planet-color, var(--color-border));
}
.planet-badge {
  font-size: 0.75rem;
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--planet-color, #888) 25%, transparent);
}
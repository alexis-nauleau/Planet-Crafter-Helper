import { useMemo, useState } from "react";
import { visibleItems } from "../data";
import { CATEGORIES, categoryOf, displayName, type CategoryId } from "../lib/categories";
import ItemCard from "../components/ItemCard";
import "./Encyclopedie.css";

export default function Encyclopedia() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleItems.filter(
      (item) =>
        (category === "all" || categoryOf(item) === category) &&
        (!q || displayName(item).toLowerCase().includes(q)),
    );
  }, [query, category]);

  return (
    <section>
      <h1>Encyclopédie</h1>

      <input
        className="encyclopedia__search"
        type="search"
        placeholder="Rechercher un objet…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="encyclopedia__filters">
        <button className={category === "all" ? "is-active" : ""} onClick={() => setCategory("all")}>
          Tout
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            className={category === c.id ? "is-active" : ""}
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <p className="encyclopedia__count">{filtered.length} objets</p>

      <div className="encyclopedia__grid">
        {filtered.map((item) => (
          <ItemCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
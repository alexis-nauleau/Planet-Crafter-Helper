import { useMemo, useState } from "react";
import { achievements, RARITIES, rarityOf, type RarityId } from "../lib/achievements";
import { useLocalStorage } from "../hooks/UseLocalStorage";
import "./Achievements.css";

// N'afficher que les filtres de rareté qui contiennent au moins un succès
const presentRarities = RARITIES.filter((r) => achievements.some((a) => rarityOf(a.percent) === r.id));

export default function Achievements() {
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState<RarityId | "all">("all");
  const [unlocked, setUnlocked] = useLocalStorage<string[]>("achievements-unlocked", []);

  const toggle = (id: string) =>
    setUnlocked((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return achievements.filter(
      (a) =>
        (rarity === "all" || rarityOf(a.percent) === rarity) &&
        (!q || `${a.name} ${a.hidden ? "" : `${a.description} ${a.descriptionFr ?? ""}`}`.toLowerCase().includes(q)),
    );
  }, [query, rarity]);

  const doneCount = achievements.filter((a) => unlocked.includes(a.id)).length;

  if (achievements.length === 0) {
    return (
      <section>
        <h1>Succès</h1>
        <p className="achievements__muted">Aucun succès chargé : lance <code>npm run achievements</code>.</p>
      </section>
    );
  }

  return (
    <section>
      <h1>Succès</h1>
      <p className="achievements__muted">
        Les {achievements.length} succès Steam du jeu, du plus courant au plus rare. Ils n'existent qu'en anglais sur
        Steam : les descriptions sont accompagnées d'une traduction non officielle. Cochez ceux que vous avez débloqués :
        votre progression est gardée dans ce navigateur.
      </p>

      <div className="achievements__progress" aria-label={`${doneCount} succès débloqués sur ${achievements.length}`}>
        <div style={{ width: `${(doneCount / achievements.length) * 100}%` }} />
      </div>
      <p className="achievements__count">
        {doneCount} / {achievements.length} débloqués
      </p>

      <input
        className="achievements__search"
        type="search"
        placeholder="Rechercher un succès…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="achievements__filters">
        <button className={rarity === "all" ? "is-active" : ""} onClick={() => setRarity("all")}>
          Tous
        </button>
        {presentRarities.map((r) => (
          <button key={r.id} className={rarity === r.id ? "is-active" : ""} onClick={() => setRarity(r.id)}>
            {r.label}
          </button>
        ))}
      </div>

      <ul className="achievements__list">
        {filtered.map((a) => {
          const done = unlocked.includes(a.id);
          const rarityId = rarityOf(a.percent);
          return (
            <li key={a.id} className={`achievement ${done ? "is-done" : ""}`}>
              <img src={done ? a.icon : a.iconGray} alt="" width={56} height={56} loading="lazy" />

              <div className="achievement__text">
                <strong>{a.name}</strong>
                {a.hidden ? (
                  <details>
                    <summary>Succès secret : afficher la description</summary>
                    {a.description || "Steam ne fournit pas de description pour ce succès."}
                    {a.descriptionFr && <span className="achievement__fr">FR : {a.descriptionFr}</span>}
                  </details>
                ) : (
                  <>
                    <span>{a.description}</span>
                    {a.descriptionFr && <span className="achievement__fr">FR : {a.descriptionFr}</span>}
                  </>
                )}
              </div>

              <div className="achievement__rarity">
                <span className={`achievement__badge achievement__badge--${rarityId}`}>
                  {RARITIES.find((r) => r.id === rarityId)!.label}
                </span>
                <span className="achievement__percent">{a.percent.toLocaleString("fr-FR")} % des joueurs</span>
              </div>

              <label className="achievement__check">
                <input type="checkbox" checked={done} onChange={() => toggle(a.id)} />
                <span className="visually-hidden">Débloqué : {a.name}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
import { Link } from "react-router-dom";
import { planets, recipes, visibleItems } from "../data";
import newsJson from "../data/news.json";
import { steps } from "../lib/progression";
import "./Home.css";

interface News {
  title: string;
  url: string;
  date: string;
}

const news = newsJson as News[];
const STEAM_URL = "https://store.steampowered.com/app/1284190/";

const stepCount = steps.filter((s) => !s.optional).length;
const blueprintCount = visibleItems.filter((i) => (i.unlock && i.unlock.value > 0) || i.unlocks).length;

const SECTIONS = [
  {
    to: "/progression",
    title: "Progression",
    stat: `Parcours en ${stepCount} étapes`,
    text: "Dans quel ordre visiter les planètes, et quels matériaux rapporter de chacune.",
  },
  {
    to: "/encyclopedie",
    title: "Encyclopédie",
    stat: `${visibleItems.length} objets · ${recipes.length} recettes`,
    text: "Tous les objets du jeu, leurs recettes et ce dans quoi ils sont utilisés.",
  },
  {
    to: "/plans",
    title: "Plans",
    stat: `${blueprintCount} plans`,
    text: "Le seuil et la phase de terraformation qui débloquent chaque plan.",
  },
  {
    to: "/planetes",
    title: "Planètes",
    stat: `${planets.length} planètes et lunes`,
    text: "Comment y accéder, et ce qu'on ne débloque que là-bas.",
  },
];

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default function Home() {
  return (
    <div className="home">
      <section className="home__hero">
        <h1>Planet Crafter Guide</h1>
        <p>
          Sachez <strong>où aller</strong> et <strong>dans quel ordre</strong> pour tout débloquer, de Prime jusqu'aux
          dernières lunes du système.
        </p>
        <div className="home__actions">
          <Link to="/progression" className="home__button home__button--primary">
            Voir le parcours
          </Link>
          <Link to="/encyclopedie" className="home__button">
            Explorer l'encyclopédie
          </Link>
        </div>
      </section>

      <section className="home__sections" aria-label="Sections du guide">
        {SECTIONS.map((s) => (
          <Link key={s.to} to={s.to} className="home__card">
            <h2>{s.title}</h2>
            <p className="home__stat">{s.stat}</p>
            <p>{s.text}</p>
          </Link>
        ))}
      </section>

      <div className="home__bottom">
        <section className="home__news">
          <h2>Dernières nouvelles du jeu</h2>
          {news.length === 0 ? (
            <p className="home__muted">Aucune news pour le moment.</p>
          ) : (
            <ul>
              {news.map((n) => (
                <li key={n.url}>
                  <a href={n.url} target="_blank" rel="noreferrer">
                    {n.title}
                  </a>
                  <time dateTime={n.date}>{formatDate(n.date)}</time>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="home__about">
          <h2>Le jeu</h2>
          <p>
            <em>The Planet Crafter</em> est un jeu de survie et de terraformation développé par Miju Games.
          </p>
          <a href={STEAM_URL} target="_blank" rel="noreferrer" className="home__button">
            Voir sur Steam ↗
          </a>
          <p className="home__muted home__disclaimer">
            Projet de fan non officiel, sans lien avec Miju Games. Les données sont extraites des fichiers du jeu.
          </p>
        </section>
      </div>
    </div>
  );
}
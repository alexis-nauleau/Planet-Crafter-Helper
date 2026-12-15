import { useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSteamUser } from "../hooks/useSteamUser";
import "./Header.css";

const LINKS = [
  { to: "/", label: "Accueil" },
  { to: "/planetes", label: "Planètes" },
  { to: "/encyclopedie", label: "Encyclopédie" },
  { to: "/plans", label: "Plans" },
  { to: "/progression", label: "Progression" },
  { to: "/succes", label: "Succès" },
  { to: "/connexion", label: "Connexion" },
];

interface Flight {
  x: number;
  y: number;
  from: number;
  dir: 1 | -1;
  visible: boolean;
  id: number;
}

export default function Header() {
  const { pathname } = useLocation();
  const session = useSteamUser();
  const connected = session.status === "connected";
  const links = connected ? LINKS.filter((l) => l.to !== "/connexion") : LINKS;
  const listRef = useRef<HTMLUListElement>(null);
  const [flight, setFlight] = useState<Flight>({ x: 0, y: 0, from: 0, dir: 1, visible: false, id: 0 });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const place = (animate: boolean) => {
      const active = list.querySelector<HTMLAnchorElement>("a.active");
      setFlight((prev) => {
        if (!active) return { ...prev, visible: false };
        const x = active.offsetLeft + active.offsetWidth / 2;
        const y = active.offsetTop + active.offsetHeight;
        if (prev.visible && x === prev.x && y === prev.y) return prev;
        if (!animate || !prev.visible) return { ...prev, x, y, from: x, visible: true };
        return { x, y, from: prev.x, dir: x >= prev.x ? 1 : -1, visible: true, id: prev.id + 1 };
      });
    };

    place(true);
    const observer = new ResizeObserver(() => place(false));
    observer.observe(list);
    return () => observer.disconnect();
  }, [pathname, connected]);

  const trailLeft = Math.min(flight.from, flight.x);
  const trailWidth = Math.abs(flight.x - flight.from);

  return (
    <header className="header">
      <NavLink to="/" className="header__brand">
        Planet Crafter <span>Guide</span>
      </NavLink>

      <div className="header__side">
        {connected && (
          <div className="header__user">
            <img src={session.user.avatar} alt="" width={32} height={32} />
            <span className="header__user-name">{session.user.name}</span>
            <a href="/api/auth/logout" className="header__logout">
              Déconnexion
            </a>
          </div>
        )}

        <nav className="nav" aria-label="Navigation principale">
          <ul ref={listRef} className="nav__list">
            {links.map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} end={to === "/"} className="nav__link">
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>

          {flight.visible && trailWidth > 0 && (
            <span
              key={flight.id}
              className="nav__trail"
              data-dir={flight.dir}
              style={{ left: trailLeft, width: trailWidth, top: flight.y }}
              aria-hidden="true"
            />
          )}

          <span
            className={`nav__rocket${flight.visible ? " is-visible" : ""}`}
            data-dir={flight.dir}
            style={{ transform: `translate(${flight.x}px, ${flight.y}px)` }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 32 16" width="32" height="16">
              <g className="nav__rocket-body">
                <path className="nav__flame" d="M6 5.5 L0 8 L6 10.5 Z" />
                <path d="M7 4 L3 1.5 L5 5 Z M7 12 L3 14.5 L5 11 Z" className="nav__fins" />
                <path d="M6 5 H22 Q30 6 31 8 Q30 10 22 11 H6 Z" className="nav__hull" />
                <circle cx="21" cy="8" r="1.8" className="nav__window" />
              </g>
            </svg>
          </span>
        </nav>
      </div>
    </header>
  );
}
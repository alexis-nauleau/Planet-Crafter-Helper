import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSteamUser } from "../hooks/useSteamUser";
import "./Login.css";

/** Fonction serveur qui lance la connexion Steam */
const LOGIN_URL = "/api/auth/steam";
const LAUNCH_DURATION = 2600;

const BOOT_LINES = [
  "Connexion par Steam (OpenID)",
  "Aucun mot de passe transmis au site",
  "Partagé : identifiant Steam public, succès",
];

type Phase = "idle" | "launching";

export default function Login() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [params] = useSearchParams();
  const session = useSteamUser();
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function launch() {
    if (phase === "launching") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase("launching");
    timer.current = window.setTimeout(() => window.location.assign(LOGIN_URL), reduced ? 0 : LAUNCH_DURATION);
  }

  return (
    <section className={`login is-${phase}`}>
      <div className="login__sky" aria-hidden="true" />

      <div className="login__panel">
        <span className="login__corner login__corner--tl" aria-hidden="true" />
        <span className="login__corner login__corner--tr" aria-hidden="true" />
        <span className="login__corner login__corner--bl" aria-hidden="true" />
        <span className="login__corner login__corner--br" aria-hidden="true" />

        <div className="login__pad" aria-hidden="true">
          <svg className="login__rocket" viewBox="0 0 60 140" width="60" height="140">
            <g className="login__flame">
              <path d="M22 112 Q30 150 38 112 Z" className="login__flame-outer" />
              <path d="M26 112 Q30 136 34 112 Z" className="login__flame-inner" />
            </g>
            <path d="M18 96 L4 118 L18 112 Z M42 96 L56 118 L42 112 Z" className="login__fins" />
            <path d="M30 4 Q46 24 44 60 L44 112 L16 112 L16 60 Q14 24 30 4 Z" className="login__hull" />
            <circle cx="30" cy="48" r="7" className="login__window" />
            <rect x="16" y="78" width="28" height="4" className="login__stripe" />
          </svg>
          <div className="login__smoke">
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="login__platform" />
        </div>

        <p className="login__kicker">Accès pilote</p>
        <h1 className="login__title">Connexion</h1>

        <ul className="login__boot">
          {BOOT_LINES.map((line) => (
            <li key={line}>
              <span aria-hidden="true">&gt; </span>
              {line}
            </li>
          ))}
        </ul>

        {session.status === "connected" ? (
          <div className="login__connected">
            <img src={session.user.avatar} alt="" width={48} height={48} />
            <p>
              Connecté en tant que <strong>{session.user.name}</strong>
            </p>
            <a href="/api/auth/logout" className="login__logout">
              Se déconnecter
            </a>
          </div>
        ) : (
          <button type="button" className="login__steam" onClick={launch} disabled={phase === "launching"}>
            <img src="/images/logo_steam.svg" alt="" width={66} height={22} />
            {phase === "launching" ? "Décollage…" : "Se connecter avec Steam"}
          </button>
        )}

        <p className={`login__note${params.has("erreur") ? " is-error" : ""}`} role="status">
          {params.has("erreur")
            ? "La connexion Steam a échoué ou a été annulée. Vous pouvez réessayer."
            : "Vos succès s'afficheront si vos détails de jeu sont publics dans vos paramètres de confidentialité Steam."}
        </p>
      </div>
    </section>
  );
}
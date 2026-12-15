import { useEffect, useState } from "react";

export interface SteamUser {
  steamId: string;
  name: string;
  avatar: string;
}

type State = { status: "loading" } | { status: "anonymous" } | { status: "connected"; user: SteamUser };

let request: Promise<SteamUser | null> | undefined;

function fetchUser(): Promise<SteamUser | null> {
  request ??= fetch("/api/me", { credentials: "same-origin" })
    .then((r) => (r.ok && r.headers.get("content-type")?.includes("json") ? r.json() : { user: null }))
    .then((data: { user?: SteamUser | null }) => data.user ?? null)
    .catch(() => null);
  return request;
}

/** Joueur connecté via Steam (une seule requête partagée par toute l'application) */
export function useSteamUser(): State {
  const [state, setState] = useState<State>({ status: "loading" });
  useEffect(() => {
    let active = true;
    fetchUser().then((user) => {
      if (active) setState(user ? { status: "connected", user } : { status: "anonymous" });
    });
    return () => {
      active = false;
    };
  }, []);
  return state;
}
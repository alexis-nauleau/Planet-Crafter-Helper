import { useEffect, useState } from "react";

export type SteamAchievements =
  | { status: "idle" | "loading" }
  | { status: "ok"; unlocked: Set<string> }
  | { status: "error"; reason: "private" | "no-game" | "steam" };

/** Succès débloqués par le joueur connecté, lus sur Steam */
export function useSteamAchievements(enabled: boolean): SteamAchievements {
  const [state, setState] = useState<SteamAchievements>({ status: "idle" });

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setState({ status: "loading" });
    fetch("/api/achievements", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data: { unlocked?: string[]; error?: "private" | "no-game" | "steam" }) => {
        if (!active) return;
        setState(data.unlocked ? { status: "ok", unlocked: new Set(data.unlocked) } : { status: "error", reason: data.error ?? "steam" });
      })
      .catch(() => active && setState({ status: "error", reason: "steam" }));
    return () => {
      active = false;
    };
  }, [enabled]);

  return state;
}
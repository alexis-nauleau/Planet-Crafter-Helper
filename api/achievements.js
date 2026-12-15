import { json, readSession } from "./_lib/session.js";

const APP_ID = 1284190;

export async function GET(request) {
  const steamId = readSession(request);
  if (!steamId) return json({ error: "auth" }, 401);

  const url = new URL("https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/");
  url.search = new URLSearchParams({ key: process.env.STEAM_API_KEY ?? "", steamid: steamId, appid: String(APP_ID) }).toString();
  const response = await fetch(url);
  const stats = (await response.json().catch(() => ({}))).playerstats ?? {};

  if (!stats.success) {
    const error = /not public/i.test(stats.error ?? "") ? "private" : /no stats|not own/i.test(stats.error ?? "") ? "no-game" : "steam";
    return json({ error }, error === "steam" ? 502 : 403);
  }
  const unlocked = (stats.achievements ?? []).filter((a) => a.achieved === 1).map((a) => a.apiname);
  return json({ unlocked });
}
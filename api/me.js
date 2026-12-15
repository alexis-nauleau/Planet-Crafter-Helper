import { json, readSession } from "./_lib/session.js";

export async function GET(request) {
  const steamId = readSession(request);
  if (!steamId) return json({ user: null });

  const url = new URL("https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/");
  url.search = new URLSearchParams({ key: process.env.STEAM_API_KEY ?? "", steamids: steamId }).toString();
  const response = await fetch(url);
  if (!response.ok) return json({ error: "steam" }, 502);
  const player = (await response.json()).response?.players?.[0];
  if (!player) return json({ user: null });

  return json({ user: { steamId, name: player.personaname, avatar: player.avatarmedium } });
}
const APP_ID = 1284190;
const COUNT = 4;

export async function GET() {
  const url = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APP_ID}&count=20&maxlength=1&format=json`;
  const response = await fetch(url);
  if (!response.ok) return new Response(JSON.stringify({ error: "steam" }), { status: 502, headers: { "content-type": "application/json" } });

  const { appnews } = await response.json();
  const news = (appnews?.newsitems ?? [])
    .filter((item) => item.feedname === "steam_community_announcements")
    .slice(0, COUNT)
    .map((item) => ({ title: item.title, url: item.url, date: new Date(item.date * 1000).toISOString() }));

  return new Response(JSON.stringify(news), {
    headers: {
      "content-type": "application/json",
      "cache-control": "public, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
import { writeFile } from "node:fs/promises";

const APP_ID = 1284190;
const COUNT = 4;
const URL = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APP_ID}&count=20&maxlength=1&format=json`;

const response = await fetch(URL);
if (!response.ok) throw new Error(`Steam a répondu ${response.status} ${response.statusText}`);
const { appnews } = await response.json();

const news = appnews.newsitems
  .filter((item) => item.feedname === "steam_community_announcements")
  .slice(0, COUNT)
  .map((item) => ({
    title: item.title,
    url: item.url,
    date: new Date(item.date * 1000).toISOString(),
  }));

await writeFile("src/data/news.json", JSON.stringify(news, null, 2) + "\n");
console.log(`${news.length} news → src/data/news.json`);
for (const n of news) console.log(`  ${n.date.slice(0, 10)}  ${n.title}`);
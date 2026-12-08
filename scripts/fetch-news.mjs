// Récupère les dernières annonces officielles du jeu sur Steam.
// L'API Steam n'autorise pas les appels depuis un navigateur (CORS) : on la lit ici, côté Node,
// et le site affiche le fichier généré.
//
// Usage : node scripts/fetch-news.mjs
// Produit : src/data/news.json  [{ title, url, date }]

import { writeFile } from "node:fs/promises";

const APP_ID = 1284190; // The Planet Crafter
const COUNT = 4;
const URL = `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${APP_ID}&count=20&maxlength=1&format=json`;

const response = await fetch(URL);
if (!response.ok) throw new Error(`Steam a répondu ${response.status} ${response.statusText}`);
const { appnews } = await response.json();

const news = appnews.newsitems
  // Seulement les annonces du studio, pas les articles de presse relayés par Steam
  .filter((item) => item.feedname === "steam_community_announcements")
  .slice(0, COUNT)
  .map((item) => ({
    title: item.title,
    url: item.url,
    date: new Date(item.date * 1000).toISOString(), // Steam donne un timestamp en secondes
  }));

await writeFile("src/data/news.json", JSON.stringify(news, null, 2) + "\n");
console.log(`${news.length} news → src/data/news.json`);
for (const n of news) console.log(`  ${n.date.slice(0, 10)}  ${n.title}`);
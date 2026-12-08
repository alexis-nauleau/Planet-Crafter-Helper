// Récupère les succès Steam du jeu : noms, descriptions et icônes (en anglais : le studio ne les a
// pas traduits sur Steam), avec une traduction française des descriptions,
// plus le pourcentage mondial de joueurs qui les ont débloqués.
//
// Usage : npm run achievements   (lit la clé STEAM_API_KEY dans le fichier .env)
// Produit : src/data/achievements.json
//
// La clé API Steam est secrète : elle reste dans .env (exclu de Git), jamais dans le code.
// Elle s'obtient gratuitement sur https://steamcommunity.com/dev/apikey

import { writeFile } from "node:fs/promises";

// Les succès n'existent qu'en anglais sur Steam : traduction non officielle des descriptions,
// avec les termes officiels du jeu (noms d'objets et de phases du fichier de traduction).
// Les succès cachés n'ont pas de description publique, donc pas de traduction.
const DESCRIPTIONS_FR = {
  CRAFT_POD: "Construisez votre premier habitacle",
  FOUND_IRIDIUM: "Trouvez de l'iridium",
  CRAFT_FOODGROWER: "Fabriquez votre premier producteur de nourriture",
  CRAFTED_TOTAL_10: "Fabriquez 10 objets",
  REACH_BLUE_SKY: "Obtenez un ciel entièrement bleu",
  REACH_CLOUDS: "Atteignez la phase Nuages",
  REACH_RAIN: "Atteignez la phase Pluie",
  CRAFT_NUCLEAR: "Fabriquez votre premier réacteur nucléaire",
  CRAFT_LAUNCHPAD: "Fabriquez votre première plate-forme de lancement",
  FOUND_OSMIUM: "Trouvez de l'osmium",
  CRAFT_BIODOME: "Fabriquez votre premier biodôme",
  REACH_WATER: "Atteignez la phase Eau liquide",
  CRAFT_OREEXCTRACTOR: "Fabriquez votre premier extracteur de minerai",
  FOUND_ZEOLITE: "Trouvez de la zéolithe",
  CRAFT_FLOWERSPREADER: "Fabriquez votre premier semoir de fleurs",
  REACH_LAKES: "Atteignez la phase Lacs",
  REACH_MOSS: "Atteignez la phase Mousse",
  CRAFTED_TOTAL_100: "Fabriquez 100 objets",
  REACH_HERBS: "Atteignez la phase Herbe",
  EVENT_METEORHIT: "Faites-vous percuter par un astéroïde",
  CRAFT_DNA: "Fabriquez votre premier manipulateur d'ADN",
  REACH_TREES: "Atteignez la phase Arbres",
  LOCATION_SHROOMRIVER: "Découvrez la rivière aux champignons",
  CRAFT_TREESPREADER: "Fabriquez votre premier semoir d'arbres",
  REACH_INSECTS: "Atteignez la phase Insectes",
  LOCATION_RAINBOWCAVE: "Découvrez les grottes arc-en-ciel",
  CRAFT_AUTOCRAFTER: "Construisez un autocrafter",
  CRAFT_TRADEPLATFORM: "Construisez une fusée commerciale spatiale",
  REACH_ATMOSPHERE: "Atteignez la phase Atmosphère",
  TOKENS_TOTAL_100: "Gagnez 100 jetons Terra au total",
  FOUND_SOLARQUARTZ: "Trouvez du quartz solaire",
  TOKENS_TOTAL_1000: "Gagnez 1 000 jetons Terra au total",
  CRAFT_FARM: "Construisez votre première ferme en plein air",
  TOKENS_TOTAL_10000: "Gagnez 10 000 jetons Terra au total",
  REACH_FISH: "Atteignez la phase Poisson",
  FOUND_DRONE: "Construisez un drone",
  REACH_AMPHIBIANS: "Atteignez la phase Amphibiens",
  CRAFT_PORTAL: "Fabriquez un générateur de portail",
  LOCATION_LOSTPARADISE: "Trouvez le paradis perdu",
  REACH_MAMMALS: "Atteignez la phase Mammifères",
  CRAFT_ANIMALSHELTER: "Fabriquez un refuge animalier",
  EVENT_JUMPINLAVA: "Subissez des dégâts de lave",
  CRAFT_DNASEQUENCE: "Fabriquez votre première séquence d'ADN",
  LOCATION_CENOTE: "Découvrez le biome du cénote",
  TOKENS_TOTAL_100000: "Gagnez 100 000 jetons Terra au total",
  REACH_COMPLETE: "Atteignez la terraformation complète",
  CRAFTED_TOTAL_1000: "Fabriquez 1 000 objets",
  CRAFT_COOKIE: "Cuisinez un biscuit",
};

const APP_ID = 1284190; // The Planet Crafter
const KEY = process.env.STEAM_API_KEY;
if (!KEY) {
  console.error("Clé manquante : ajoute STEAM_API_KEY=ta_clé dans le fichier .env (voir .env.example)");
  process.exit(1);
}

async function getJson(url, label) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${label} : Steam a répondu ${response.status} ${response.statusText}`);
  return response.json();
}

// 1. Le schéma (avec clé) : noms, descriptions et icônes.
//    l=french renverra le français si le studio traduit un jour ses succès.
const schema = await getJson(
  `https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${KEY}&appid=${APP_ID}&l=french`,
  "Schéma des succès",
);
const definitions = schema.game?.availableGameStats?.achievements ?? [];

// 2. Les pourcentages mondiaux (sans clé)
const global = await getJson(
  `https://api.steampowered.com/ISteamUserStats/GetGlobalAchievementPercentagesForApp/v2/?gameid=${APP_ID}`,
  "Pourcentages mondiaux",
);
const percentById = new Map(
  (global.achievementpercentages?.achievements ?? []).map((a) => [a.name, Number(a.percent)]),
);

// 3. Fusion
const achievements = definitions
  .map((a) => ({
    id: a.name,
    name: a.displayName,
    description: a.description ?? "", // absente pour certains succès cachés
    descriptionFr: DESCRIPTIONS_FR[a.name],
    hidden: a.hidden === 1,
    icon: a.icon,
    iconGray: a.icongray,
    percent: Math.round((percentById.get(a.name) ?? 0) * 10) / 10,
  }))
  .sort((a, b) => b.percent - a.percent); // du plus courant au plus rare

// Un succès ajouté par une mise à jour du jeu n'aura pas encore de traduction : on le signale
const untranslated = achievements.filter((a) => a.description && !a.descriptionFr).map((a) => a.id);
if (untranslated.length) console.warn(`⚠ Sans traduction française : ${untranslated.join(", ")}`);

await writeFile("src/data/achievements.json", JSON.stringify(achievements, null, 2) + "\n");
console.log(`${achievements.length} succès → src/data/achievements.json`);
if (achievements.length) {
  const rarest = achievements.at(-1);
  console.log(`  Le plus rare : « ${rarest.name} » (${rarest.percent} % des joueurs)`);
}
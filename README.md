# Planet Crafter Guide

![CI](https://github.com/alexis-nauleau/Planet-Crafter-Helper/actions/workflows/ci.yml/badge.svg)

Encyclopédie et planificateur de progression pour le jeu **The Planet Crafter** (Miju Games), à jour avec la DLC **Magnetaris**.

Les wikis existants répondent à la question « qu'est-ce que c'est ? ». Ce projet cherche à répondre à une autre question : **« où dois-je aller, et dans quel ordre, pour pouvoir fabriquer ce que je veux ? »**

Certains matériaux ne se trouvent que sur une seule planète ou lune. En remontant l'arbre des recettes du jeu, le guide calcule par quelles planètes il faut passer, dans quel ordre, et ce qu'il faut rapporter de chacune.

## Fonctionnalités

| Fonctionnalité | Statut |
| --- | --- |
| **Accueil** : présentation, chiffres clés, dernières news Steam | ✅ |
| **Encyclopédie** : recherche et filtres par catégorie (minerais, ressources, bâtiments, plantes, animaux, équipement, nourriture, ressources de Magnetaris) | ✅ |
| Cartes façon inventaire du jeu, avec recette, quantités et description officielle au survol | ✅ |
| **Fiche d'un objet** : recette, « utilisé dans », production, niveaux, déblocage | ✅ |
| **Plans** : seuil de déblocage de chaque plan, avec la phase de terraformation correspondante | ✅ |
| Plans à trouver : ce que débloque chaque puce de plan | ✅ |
| **Planètes** : accès et objets exclusifs des 7 planètes et lunes, DLC comprises | ✅ |
| **Progression** : parcours entre les planètes calculé à partir des recettes, avec sauvegarde dans le navigateur | ✅ |
| **Succès** : les 55 succès Steam, avec rareté, traduction française et suivi de progression | ✅ |
| Noms et descriptions en français issus des traductions officielles du jeu | ✅ |
| Tests automatisés et intégration continue | ✅ |

## Points techniques

- **Données extraites directement des fichiers du jeu** (Unity), puis transformées par des scripts Node.js. Aucune donnée n'est recopiée d'un site tiers. → [docs/EXTRACTION.md](docs/EXTRACTION.md)
- **Données inconnues décodées par recoupement** : les numéros d'unités internes du jeu ont été identifiés en comparant des seuils connus, puis vérifiés sur d'autres objets. Pour la jauge ajoutée par Magnetaris (stabilisation magnétique), l'unité de base (le nanotesla) a été déduite en comparant les seuils des fichiers avec les objets débloqués ou verrouillés en jeu.
- **Parcours calculé, pas recopié** : l'ordre des planètes est déduit des dépendances entre recettes. L'analyse montre par exemple qu'Aqualis doit précéder Selenea et Skeo, et que les DLC (Humble, Toxicity, Magnetaris) peuvent être jouées indépendamment. L'application vérifie en développement que l'ordre affiché respecte ces dépendances.
- **Ne pas croire les données sur parole** : le jeu rattache certains quartz à une seule planète, alors qu'ils se ramassent sur plusieurs. Prise au pied de la lettre, cette donnée créait une fausse dépendance : Magnetaris semblait avoir besoin de Skeo. L'anomalie a été repérée en recoupant avec une carte des ressources, corrigée, puis couverte par un test.
- **Logique métier séparée de l'interface** : `src/lib/` ne dépend pas de React (dépendances entre planètes, phases, unités, index inversés des recettes).
- **Tests unitaires** avec Vitest sur la logique métier. Les données du jeu sont remplacées par des jeux de test (`vi.mock`) : les tests vérifient la logique, et ne cassent pas à chaque mise à jour du jeu.
- **Intégration continue** avec GitHub Actions : types TypeScript et tests vérifiés à chaque push et à chaque pull request.
- **API Steam appelée côté Node** : l'API Steam n'autorise pas les appels depuis un navigateur (CORS). Les news et les succès sont donc récupérés par des scripts, et la clé API reste dans un fichier `.env` exclu de Git.
- **Routes dynamiques** (`/objet/:id`) avec React Router.

## Stack technique

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [React Router](https://reactrouter.com)
- [Vitest](https://vitest.dev) et [GitHub Actions](https://github.com/features/actions)
- Données statiques en JSON (aucun back-end)
- Scripts Node.js pour l'extraction des données et l'API Steam

## Installation

Prérequis : Node.js 22 ou plus récent.

```bash
git clone https://github.com/alexis-nauleau/Planet-Crafter-Helper.git
cd Planet-Crafter-Helper
npm install
npm run dev
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualise le build |
| `npm run typecheck` | Vérifie les types TypeScript de tout le projet |
| `npm test` | Lance les tests unitaires |
| `npm run lint` | Analyse du code |
| `npm run data` | Régénère les données à partir de l'export du jeu |
| `npm run news` | Récupère les dernières annonces Steam du jeu |
| `npm run achievements` | Récupère les succès Steam (nécessite une clé dans `.env`) |

### Configuration (facultatif)

La commande `npm run achievements` utilise l'API Steam, qui demande une clé personnelle. Le fichier `.env.example` montre la variable attendue, sans valeur : copiez-le en `.env`, puis renseignez votre clé.

```bash
cp .env.example .env
```

```
STEAM_API_KEY=votre_clé
```

La clé s'obtient gratuitement sur [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey). Steam exige que l'authentificateur mobile Steam Guard soit activé sur le compte. Le fichier `.env` est exclu de Git : la clé ne doit jamais être commitée.

Sans clé, le site fonctionne normalement : les succès déjà récupérés sont dans `src/data/achievements.json`.

## Structure du projet

```
├── .github/workflows/ci.yml      # intégration continue : types + tests
├── docs/
│   └── EXTRACTION.md             # méthode d'extraction des données du jeu
├── scripts/
│   ├── build-recipes.mjs         # objets, recettes, icônes, phases de terraformation
│   ├── build-names.mjs           # noms, descriptions et phases en français
│   ├── fetch-news.mjs            # dernières annonces Steam
│   ├── fetch-achievements.mjs    # succès Steam + traduction française
│   └── analyze-planets.mjs       # analyse des dépendances entre planètes, avec leur cause
├── extraction/                   # export brut du jeu (non versionné)
├── public/images/game/           # icônes extraites du jeu (non versionnées)
├── .env.example                  # variables d'environnement attendues
└── src/
    ├── types/                    # modèle de données (Planet, GameItem, Recipe)
    ├── data/                     # données JSON (générées ou saisies à la main)
    ├── lib/                      # logique métier pure, sans React, et ses tests (*.test.ts)
    │   ├── achievements.ts       # succès et rareté
    │   ├── categories.ts         # classement des objets, noms affichés
    │   ├── origin.ts             # planètes d'origine d'un objet
    │   ├── planets.ts            # objets exclusifs par planète
    │   ├── progression.ts        # étapes du parcours et dépendances entre planètes
    │   ├── relations.ts          # « utilisé dans », niveaux, puces de plan
    │   ├── stages.ts             # phases de terraformation
    │   └── units.ts              # unités du jeu et formatage des seuils
    ├── hooks/                    # useLocalStorage
    ├── components/               # Header, ItemSlot, ItemCard, ItemLink, UnitsLegend, SteamLink
    └── pages/                    # Home, Encyclopedia, ItemDetail, Blueprints, Planets, Progression, Achievements
```

## Données du jeu

Les objets, recettes, icônes, phases de terraformation et noms français sont **extraits directement des fichiers du jeu** avec [AssetStudioMod](https://github.com/aelurum/AssetStudio), puis transformés par des scripts Node.js :

- **802 objets** (dont 602 visibles dans l'encyclopédie) et **509 recettes**, avec les quantités ;
- **747 icônes** officielles, retrouvées grâce aux références internes du jeu ;
- **681 noms** et **364 descriptions** en français, issus des traductions officielles ;
- les **phases de terraformation** des 7 planètes et lunes, avec leurs seuils ;
- les **10 jauges** du jeu, dont la stabilisation magnétique propre à Magnetaris.

Tout se régénère avec une seule commande après une mise à jour du jeu :

```bash
npm run data
```

👉 Méthode complète, difficultés rencontrées et limites : [docs/EXTRACTION.md](docs/EXTRACTION.md)

Les données ont été recoupées avec [Pindrop](https://pindrop.gg/planet-crafter).

**Les succès** viennent de l'API Steam. Le studio ne les a pas traduits : les noms restent en anglais, et les 48 descriptions publiques sont accompagnées d'une traduction française non officielle.

## Avertissement

Projet de fan, non officiel et non commercial, **sans lien avec Miju Games**.
*The Planet Crafter*, ses noms, ses visuels et ses données sont la propriété de [Miju Games](https://mijugames.com).
Ce dépôt ne contient aucun fichier du jeu : les icônes et l'export brut sont exclus via `.gitignore`.
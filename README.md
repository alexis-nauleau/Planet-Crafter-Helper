# Planet Crafter Guide

Encyclopédie et planificateur de progression pour le jeu **The Planet Crafter** (Miju Games).

Les wikis existants répondent à la question « qu'est-ce que c'est ? ». Ce projet cherche à répondre à une autre question : **« où dois-je aller, et dans quel ordre, pour pouvoir fabriquer ce que je veux ? »**

Certains matériaux ne se débloquent que sur une seule planète ou lune. En remontant l'arbre des recettes du jeu, le guide calcule par quelles planètes il faut passer, dans quel ordre, et ce qu'il faut rapporter de chacune.


## Fonctionnalités

| Fonctionnalité | Statut |
| --- | --- |
| **Accueil** : présentation, chiffres clés, dernières news Steam | ✅ |
| **Encyclopédie** : recherche et filtres par catégorie (minerais, ressources, bâtiments, plantes, animaux, équipement, nourriture) | ✅ |
| Cartes façon inventaire du jeu, avec recette, quantités et description officielle au survol | ✅ |
| **Fiche d'un objet** : recette, « utilisé dans », production, niveaux, déblocage | ✅ |
| **Plans** : seuil de déblocage de chaque plan, avec la phase de terraformation correspondante | ✅ |
| Plans à trouver : ce que débloque chaque puce de plan | ✅ |
| **Planètes** : accès et objets exclusifs de chaque planète | ✅ |
| **Progression** : parcours entre les planètes calculé à partir des recettes, avec sauvegarde dans le navigateur | ✅ |
| Noms et descriptions en français issus des traductions officielles | ✅ |
| Page des succès Steam | ✅ |
| Tests automatisés et intégration continue | ✅ |

✅ terminé · 🚧 en cours · ⏳ prévu

## Points techniques

- **Données extraites directement des fichiers du jeu** (Unity), puis transformées par des scripts Node.js. Aucune donnée n'est recopiée d'un site tiers. → [docs/EXTRACTION.md](docs/EXTRACTION.md)
- **Données inconnues décodées par recoupement** : les numéros d'unités internes du jeu ont été identifiés en comparant des seuils connus, puis vérifiés sur d'autres objets.
- **Parcours calculé, pas recopié** : l'ordre des planètes est déduit des dépendances entre recettes. L'analyse a montré par exemple qu'Aqualis doit précéder Selenea et Skeo, et qu'aucune planète ne dépend des DLC. L'application vérifie en développement que l'ordre affiché respecte ces dépendances.
- **Logique métier séparée de l'interface** : `src/lib/` ne dépend pas de React (dépendances entre planètes, phases, unités, index inversés des recettes).
- **Routes dynamiques** (`/objet/:id`) avec React Router.

## Stack technique

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [React Router](https://reactrouter.com)
- Données statiques en JSON (aucun back-end)
- Scripts Node.js pour l'extraction des données et la récupération des news Steam

## Installation

Prérequis : Node.js 20 ou plus récent.

```bash
git clone https://github.com/<ton-pseudo>/planet-crafter-guide.git
cd planet-crafter-guide
npm install
npm run dev
```

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualise le build |
| `npm run typecheck` | Vérifie les types TypeScript de tout le projet |
| `npm run lint` | Analyse du code |
| `npm run data` | Régénère les données à partir de l'export du jeu |
| `npm run news` | Récupère les dernières annonces Steam du jeu |

## Structure du projet

```
├── docs/
│   └── EXTRACTION.md             # méthode d'extraction des données du jeu
├── scripts/
│   ├── build-recipes.mjs         # objets, recettes, icônes, phases de terraformation
│   ├── build-names.mjs           # noms, descriptions et phases en français
│   ├── fetch-news.mjs            # dernières annonces Steam
│   └── analyze-planets.mjs       # analyse des dépendances entre planètes
├── extraction/                   # export brut du jeu (non versionné)
├── public/images/game/           # icônes extraites du jeu (non versionnées)
└── src/
    ├── types/                    # modèle de données (Planet, GameItem, Recipe)
    ├── data/                     # données JSON
    │   ├── *.generated.json, game-items.json, recipes.json, terra-stages.json   # générés
    │   ├── planets.json, progression.json, names-fr.json                       # saisie manuelle
    │   └── news.json                                                           # généré (Steam)
    ├── lib/                      # logique métier pure, sans React
    │   ├── categories.ts         # classement des objets, noms affichés
    │   ├── origin.ts             # planètes d'origine d'un objet
    │   ├── planets.ts            # objets exclusifs par planète
    │   ├── progression.ts        # étapes du parcours et dépendances entre planètes
    │   ├── relations.ts          # « utilisé dans », niveaux, puces de plan
    │   ├── stages.ts             # phases de terraformation
    │   └── units.ts              # unités du jeu et formatage des seuils
    ├── hooks/                    # useLocalStorage
    ├── components/               # Header, ItemSlot, ItemCard, ItemLink, UnitsLegend
    └── pages/                    # Home, Encyclopedia, ItemDetail, Blueprints, Planets, Progression
```

## Données du jeu

Les objets, recettes, icônes, phases de terraformation et noms français sont **extraits directement des fichiers du jeu** avec [AssetStudioMod](https://github.com/aelurum/AssetStudio), puis transformés par des scripts Node.js :

- **732 objets** et **473 recettes**, avec les quantités ;
- **687 icônes** officielles, retrouvées grâce aux références internes du jeu ;
- **619 noms** et **336 descriptions** en français, issus des traductions officielles ;
- les **phases de terraformation** de chaque planète, avec leurs seuils.

Tout se régénère avec une seule commande après une mise à jour du jeu :

```bash
npm run data
```

👉 Méthode complète, difficultés rencontrées et limites : [docs/EXTRACTION.md](docs/EXTRACTION.md)

Les données ont été comparées à [Pindrop](https://pindrop.gg/planet-crafter), une base construite elle aussi à partir des fichiers du jeu : 546 objets visibles ici, contre 574 chez eux (build 2.008).

## Avertissement

Projet de fan, non officiel et non commercial, **sans lien avec Miju Games**.
*The Planet Crafter*, ses noms, ses visuels et ses données sont la propriété de [Miju Games](https://mijugames.com).
Ce dépôt ne contient aucun fichier du jeu : les icônes et l'export brut sont exclus via `.gitignore`, et doivent être extraits par chacun à partir de son propre exemplaire du jeu.
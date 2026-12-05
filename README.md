# Planet Crafter Guide

Encyclopédie et planificateur de progression pour le jeu **The Planet Crafter** (Miju Games).

Les wikis existants répondent à la question « qu'est-ce que c'est ? ». Ce projet cherche à répondre à une autre question : **« où dois-je aller, et dans quel ordre, pour pouvoir fabriquer ce que je veux ? »**

Certaines ressources ne se débloquent que sur une seule planète ou lune . Le guide remonte l'arbre des recettes jusqu'aux matières premières pour indiquer par quelles planètes il faut passer avant de pouvoir fabriquer un objet.

> 🚧 Projet en cours de développement.

## Fonctionnalités

| Fonctionnalité | Statut |
| --- | --- |
| Extraction des objets et recettes depuis les fichiers du jeu | ✅ |
| Extraction des icônes officielles | ✅ |
| Noms et descriptions en français issus des traductions officielles | ✅ |
| Encyclopédie : recherche et filtres par catégorie (minerais, ressources, bâtiments, plantes, animaux, équipement, nourriture) | ✅ |
| Cartes façon inventaire du jeu, avec recette et quantités | ✅ |
| Couleur et badge de la planète d'origine de chaque objet | ✅ |
| Description officielle au survol | ✅ |
| Fiche détaillée d'un objet (production, déblocage, « utilisé dans ») | ⏳ |
| Page des planètes et lunes | ✅ |
| Planificateur de progression entre les planètes | ⏳ |
| Checklist de progression sauvegardée dans le navigateur | ⏳ |

✅ terminé · 🚧 en cours · ⏳ prévu

## Stack technique

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [React Router](https://reactrouter.com)
- Données statiques en JSON (aucun back-end)
- Scripts Node.js pour extraire et transformer les données du jeu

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
| `npm run lint` | Analyse du code |
| `npm run data` | Régénère toutes les données à partir de l'export du jeu (voir plus bas) |

## Structure du projet

```
├── docs/
│   └── EXTRACTION.md          # méthode d'extraction des données du jeu
├── scripts/
│   ├── build-recipes.mjs      # objets, recettes et icônes
│   └── build-names.mjs        # noms et descriptions en français
├── extraction/                # export brut du jeu (non versionné)
├── public/images/game/        # icônes extraites du jeu (non versionnées)
└── src/
    ├── types/                 # modèle de données (Planet, GameItem, Recipe)
    ├── data/                  # données du jeu en JSON + chargement
    │   ├── game-items.json            # généré
    │   ├── recipes.json               # généré
    │   ├── names-fr.generated.json    # généré
    │   ├── descriptions-fr.generated.json  # généré
    │   ├── names-fr.json              # corrections manuelles des noms
    │   └── planets.json               # planètes (saisie manuelle)
    ├── lib/                   # logique métier pure, sans React
    │   ├── categories.ts      # classement des objets, noms affichés
    │   └── origin.ts          # planètes d'origine d'un objet
    ├── components/            # ItemSlot (case d'inventaire), ItemCard, Header
    └── pages/                 # une page par route
```

`src/lib/` ne dépend pas de React : la logique de calcul peut ainsi être testée indépendamment de l'interface.

## Données du jeu

Les objets, recettes, icônes et noms français sont **extraits directement des fichiers du jeu** avec [AssetStudioMod](https://github.com/aelurum/AssetStudio), puis transformés par des scripts Node.js :

- **732 objets** et **473 recettes**, avec les quantités ;
- **687 icônes** officielles, retrouvées grâce aux références internes du jeu ;
- **619 noms** et **336 descriptions** en français, issus des traductions officielles.

Tout se régénère avec une seule commande après une mise à jour du jeu :

```bash
npm run data
```

👉 Méthode complète, difficultés rencontrées et limites : [docs/EXTRACTION.md](docs/EXTRACTION.md)

Pour vérifier la cohérence des données, elles ont été comparées à [Pindrop](https://pindrop.gg/planet-crafter), une base construite elle aussi à partir des fichiers du jeu : 546 objets visibles ici, contre 574 chez eux (build 2.008).

## Avertissement

Projet de fan, non officiel et non commercial, **sans lien avec Miju Games**.
*The Planet Crafter*, ses noms, ses visuels et ses données sont la propriété de [Miju Games](https://mijugames.com).
Ce dépôt ne contient aucun fichier du jeu : les icônes et l'export brut sont exclus via `.gitignore`, et doivent être extraits par chacun à partir de son propre exemplaire du jeu.


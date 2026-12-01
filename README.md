# Planet Crafter Guide

Encyclopédie et planificateur de progression pour le jeu **The Planet Crafter** (Miju Games).


Certaines ressources n'existent que sur une seule planète ou lune . Le guide remonte l'arbre des recettes jusqu'aux matières premières pour indiquer quelles planètes visiter avant de pouvoir construire un bâtiment.

> 🚧 Projet en cours de développement.

## Fonctionnalités

| Fonctionnalité | Statut |
| --- | --- |
| Fiches des planètes et lunes (accès, DLC, ressources exclusives) | ✅ |
| Encyclopédie avec recherche et filtre par planète | 🚧 |
| Extraction des icônes depuis les fichiers du jeu | 🚧 |
| Extraction des recettes depuis les fichiers du jeu | ⏳ |
| Calcul des planètes nécessaires pour fabriquer un objet | 🚧 |
| Checklist de progression sauvegardée dans le navigateur | ⏳ |

## Stack technique

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev)
- [React Router](https://reactrouter.com)
- Données statiques en JSON (aucun back-end)
- Scripts Node.js pour transformer les données extraites du jeu

## Installation

Prérequis : Node.js 20 ou plus récent.

```bash
git clone https://github.com/<ton-pseudo>/planet-crafter-guide.git
cd planet-crafter-guide
npm install
npm run dev
```

Scripts disponibles :

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualise le build |
| `npm run lint` | Analyse du code |

## Structure du projet

```
├── docs/                 # documentation (extraction des données, sources)
├── scripts/              # scripts Node : extraction et transformation des données du jeu
├── extraction/           # export brut du jeu (non versionné)
├── public/images/game/   # icônes extraites du jeu (non versionnées)
└── src/
    ├── types/            # modèle de données (Planet, Item, Recipe)
    ├── data/             # données du jeu en JSON + chargement et contrôle d'intégrité
    ├── lib/              # logique métier pure, sans React (calcul des dépendances)
    ├── components/       # composants réutilisables
    └── pages/            # une page par route
```

`src/lib/` ne dépend pas de React : la logique de calcul peut ainsi être testée indépendamment de l'interface.

## Données du jeu

Les données (objets, recettes, icônes) viennent directement des fichiers du jeu, et pas d'un site tiers.

**Les fichiers du jeu ne sont pas inclus dans ce dépôt.** Pour obtenir les icônes, il faut posséder le jeu et les extraire soi-même :

1. Télécharger [AssetRipper](https://github.com/AssetRipper/AssetRipper) et lancer `AssetRipper.GUI.Free.exe`.
2. Ouvrir l'interface dans le navigateur (adresse affichée dans la console).
3. **File → Open Folder** : sélectionner le dossier `Planet Crafter_Data` du jeu (Steam → clic droit sur le jeu → Gérer → Parcourir les fichiers locaux).
4. **Export → Exporter tous les fichiers → Exporter le projet Unity**, vers le dossier `extraction/` du projet.
5. Repérer les icônes :
   ```bash
   node scripts/find-icons.mjs extraction
   ```
   Puis ouvrir `extraction/_icons/index.html` dans le navigateur.

Pour vérifier la cohérence des données, on peut les comparer avec [PinDrop](https://pindrop.gg/planet-crafter), une base construite elle aussi à partir des fichiers du jeu.

## Avertissement

Projet de fan, non officiel et non commercial, **sans lien avec Miju Games**.
*The Planet Crafter*, ses noms, ses visuels et ses données sont la propriété de [Miju Games](https://mijugames.com).
Le code source de ce dépôt ne contient aucun fichier du jeu.


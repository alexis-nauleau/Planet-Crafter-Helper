# Extraction des données du jeu

Toutes les données du site (objets, recettes, icônes, noms français, phases de terraformation) sont extraites **directement des fichiers du jeu**, sans passer par un site tiers. Cette page explique comment, pourquoi certains choix ont été faits, et comment refaire l'extraction après une mise à jour.

> Les fichiers du jeu ne sont pas inclus dans ce dépôt. Il faut posséder *The Planet Crafter* pour refaire l'extraction.

## Outils

| Outil | Rôle |
| --- | --- |
| [AssetStudioMod](https://github.com/aelurum/AssetStudio) **v0.19+** (version GUI net9) | Export des données (MonoBehaviour), des icônes (Sprite) et des traductions (TextAsset). La v0.19 est nécessaire : le jeu utilise Unity 6. Demande le **.NET 9 Desktop Runtime**. |
| [AssetRipper](https://github.com/AssetRipper/AssetRipper) | *(facultatif)* Export des textures, utilisées en secours quand une icône n'est pas trouvée via son sprite. |
| Node.js 22+ | Exécution des scripts de transformation. |

## 1. Export avec AssetStudio

1. **File → Load folder** → dossier `Planet Crafter_Data` du jeu
   (Steam → clic droit sur le jeu → Gérer → Parcourir les fichiers locaux).
2. Quand AssetStudio demande le dossier des *assemblies*, choisir **`Planet Crafter_Data\Managed`**. Sans lui, les MonoBehaviour sont exportés vides (nombreux messages *failed*).
3. **Options → Export options** :
   - *Group exported assets by* : **source file name**
   - *File name format* : avec **PathID** (`Drill1@117562.json` ou `Drill1 @117562.json` : les deux sont reconnus)
   - *Image format* : **PNG**
4. Onglet **Asset List**, puis pour chaque type ci-dessous : **Filter Type** → type, barre de recherche vide, **Export → Filtered assets**.

| Type | Destination | Contenu |
| --- | --- | --- |
| MonoBehaviour | `extraction/extraction-data/` | définitions des objets, recettes, planètes et phases |
| Sprite | `extraction/extraction-data/` | icônes |
| TextAsset `LocalizationSpaceCrafter` | `extraction/localization/` | traductions (Export → Selected assets) |

> ⚠️ Dans la fenêtre de choix du dossier, il faut **entrer** dans `extraction-data` avant de valider. Sinon, AssetStudio exporte dans le dossier parent, et `npm run data` ne trouve rien.

### Alléger l'export

L'export complet produit environ 800 000 fichiers, dont l'immense majorité vient des scènes (`level0` à `level276`) : rochers, décors, objets posés dans les cartes. **Le site n'en a pas besoin** : les définitions d'objets, de planètes et de phases sont dans `resources.assets`, les `sharedassets…` et `globalgamemanagers`. Après l'export, on peut mettre les scènes de côté :

```powershell
New-Item -ItemType Directory -Force extraction\levels | Out-Null
Get-ChildItem extraction\extraction-data -Directory -Filter "level*_export" | Move-Item -Destination extraction\levels
```

Résultat vérifié : exactement les mêmes données (objets, recettes, icônes, phases), mais `npm run data` lit 16 774 fichiers au lieu de 800 000, et passe de 4 minutes à quelques secondes.

## 2. Transformation

```bash
npm run data
```

| Script | Produit |
| --- | --- |
| `scripts/build-recipes.mjs` | `src/data/game-items.json`, `src/data/recipes.json`, `src/data/terra-stages.json`, `public/images/game/items/*.png` |
| `scripts/build-names.mjs` | `src/data/names-fr.generated.json`, `src/data/descriptions-fr.generated.json`, `src/data/stages-fr.generated.json` |

Les fichiers `*.generated.json` sont régénérés à chaque lancement : **ne pas les modifier à la main**. Les corrections manuelles de noms vont dans `src/data/names-fr.json`, qui est prioritaire.

Résultat actuel (patch Magnetaris v2.208) : **802 objets** (dont 200 internes), **509 recettes**, **747 icônes**, **681 noms**, **364 descriptions**, **7 planètes** avec leurs phases.

## Comment fonctionne l'extraction

### Les objets et les recettes
Chaque objet du jeu est un *ScriptableObject* Unity, exporté en JSON. On le reconnaît à ses champs `id` et `recipeIngredients`. Les ingrédients ne sont pas écrits avec leur nom, mais sous forme de références internes (`m_PathID`), que le script traduit en ids lisibles.

**La quantité est codée par répétition** : un ingrédient demandé deux fois apparaît deux fois dans la liste. Le script les regroupe :

```
recipeIngredients: [Iron, Titanium, Titanium]   →   1 × Iron + 2 × Titanium
```

### Les PathID ne sont pas uniques
Le jeu range ses données dans des centaines de fichiers internes (`resources.assets`, `sharedassets0.assets`, `level14`…), et **un même PathID peut exister dans plusieurs fichiers**. Le premier essai identifiait les objets par leur seul PathID : des définitions s'écrasaient entre elles et seuls 24 objets ressortaient. La clé utilisée est donc `fichier interne + PathID`, d'où l'export groupé par *source file name*.

### Les objets internes
Les fichiers contiennent aussi des objets que le joueur ne fabrique jamais : états internes (`Frog11Hatched`, `Seed3Growable`), éléments de décor (`WreckSafe`, `EscapePod`), cosmétiques (`Skin-13`). Ils sont conservés mais marqués `internal`, et masqués dans l'encyclopédie. Règles :
- objets marqués `hideInCrafter` par le jeu ;
- objets **sans icône** (ils n'apparaissent dans aucun menu du jeu) ;
- quelques motifs de noms (`INTERNAL_PATTERNS` dans le script).

### Les catégories
Le jeu classe ses objets avec un numéro (`itemCategory`), décodé dans `src/lib/categories.ts` en observant quels objets portent chaque numéro :

| Numéro | Catégorie du site |
| --- | --- |
| 0 | mélange : minerais (liste `ORE_IDS`), ressources, plantes aquatiques (`Algae…`, `Phytoplankton…`), plans et jetons (→ Autres) |
| 1 | Équipement |
| 2, 3, 5 | Plantes |
| 6 | Animaux |
| 12 | Nourriture |
| 14 | Ressources de Magnetaris (foudre, plasma, eau, matière organique et quantique de magnétar) |

Les bâtiments sont reconnus à part, quelle que soit leur catégorie.

### Les icônes
Chaque objet pointe vers son sprite par une référence interne. Le script cherche, dans l'ordre :
1. le sprite exact, dans le même fichier interne que l'objet ;
2. un sprite au PathID unique dans tout l'export ;
3. en secours, une texture AssetRipper portant le nom de l'objet.

### Les jauges et leurs unités
Le seuil de déblocage d'un objet est donné par deux champs : `unlockingWorldUnit` (un numéro de jauge) et `unlockingValue`. Le jeu ne dit nulle part quel numéro correspond à quelle jauge : la correspondance a été établie en comparant des seuils connus, puis vérifiée sur d'autres objets.

| N° | Jauge | Unités affichées |
| --- | --- | --- |
| 1 | Oxygène | ppq → % |
| 3 | Chaleur | pK → K |
| 4 | Pression | nPa → kPa |
| 5 | Terraformation | Ti → YTi |
| 6 | Biomasse | g → Tt |
| 7 | Plantes | g → Tt |
| 8 | Insectes | g → Tt |
| 9 | Animaux | g → Tt |
| 10 | Terraformation du système | Ti → YTi |
| 11 | Purification | sans unité (k, M, G…) |
| 12 | Stabilisation magnétique (Magnetaris) | nT → kT |

**La jauge 12 a été décodée à la sortie de Magnetaris.** Son nom vient du jeu (« Stabilisation magnétique : 1,25 /s » sur le paratonnerre T1, valeur identique à celle des fichiers). Son unité de base vient d'un recoupement : en jeu, la planète affichait 19,00 µT, avec le premier objet débloqué et les suivants verrouillés. Avec des seuils de 10 000 puis 75 000 dans les fichiers, seule une base en **nanotesla** (10 µT, puis 75 µT) donne cette situation.

La production des machines suit la même logique, avec un champ par jauge (`unitGenerationOxygen`, `unitGenerationHeat`… et, depuis Magnetaris, `unitGenerationMagneticStabilization`). Le script ne lit que les champs listés dans `PRODUCTION_KEYS` : **un nouveau champ ajouté par le jeu doit y être ajouté**, sinon la machine paraît ne rien produire.

### Les phases de terraformation
Chaque planète a un objet `PlanetData-<Planète>`, dont le champ `allTerraStages` liste ses phases. Chaque phase a un `id`, un `unitType` (5 = terraformation) et un `startValue` (le seuil). Les objets `Requirement…`, qui n'ont pas d'`id`, sont ignorés. Les noms français viennent des clés `TERRASTAGE_<id>` du fichier de traduction.

### Les planètes
Les objets `PlanetData-…` donnent aussi :

| Champ | Utilisation |
| --- | --- |
| `startingPlanet` | on peut commencer une partie sur cette planète |
| `showInInterplanetaryTravel` | la planète est accessible en fusée. Aucune condition de départ n'existe : on peut voyager depuis n'importe quelle planète |
| `showInBuild` | `false` pour les planètes internes (`Orbital`, `Test`), écartées par le script |
| `steamAppId` | numéro Steam de la DLC (Humble 3142540, Toxicity 4078590, Magnetaris 5478920) |

### Les traductions
Le fichier `LocalizationSpaceCrafter` est un texte à colonnes séparées par `*`. La première ligne donne l'ordre des langues (`*Note*english*french*…`). Clés utilisées :
- `GROUP_NAME_<id>` : nom de l'objet ;
- `GROUP_DESC_<id>` : description ;
- `TERRASTAGE_<id>` : nom de la phase.

Les plans (`Blueprint…`) n'ont pas de nom propre : le site affiche « Plan : » suivi du nom de l'objet visé.

### Les puces de plan
Le champ `unlocksGroup` d'une puce indique l'objet qu'elle débloque. Le site s'en sert pour la section « Plans à trouver ».

## Dépendances entre planètes

Le champ `unlockInPlanets` indique sur quelle(s) planète(s) un objet est disponible. En remontant l'arbre des recettes, `scripts/analyze-planets.mjs` calcule quels objets demandent un matériau exclusif à une autre planète, et **pourquoi** (ligne « à cause de »).

```bash
node scripts/analyze-planets.mjs
```

### Le piège des quartz
Pour les minerais, `unlockInPlanets` est fiable : sélénium (Selenea), phosphore (Aqualis), ambre (Skeo), bauxite (Humble). **Pour les quartz, il ne l'est pas.** Le jeu rattache le quartz magnétar à Skeo seul, alors qu'il se ramasse aussi sur Aqualis et Toxicity. De plus, ce quartz a une recette facultative, qui demande de l'ambre.

Pris au pied de la lettre, ces deux points faisaient croire que Magnetaris dépendait de Skeo (26 objets, dont le paratonnerre T1). C'est impossible pour une planète de départ. Règle appliquée, dans le script comme sur le site (`src/lib/progression.ts`, couverte par un test) : **pour un quartz, on ignore à la fois sa planète et sa recette**.

## API Steam

| Script | API | Clé |
| --- | --- | --- |
| `fetch-news.mjs` | `GetNewsForApp` (annonces officielles uniquement) | non |
| `fetch-achievements.mjs` | `GetSchemaForGame` + `GetGlobalAchievementPercentagesForApp` | oui, dans `.env` |

Les succès ne sont fournis qu'en anglais. Les descriptions publiques ont une traduction française **non officielle**, écrite dans `DESCRIPTIONS_FR`. Le script signale les succès sans traduction.

## Validation

- Recoupement avec [Pindrop](https://pindrop.gg/planet-crafter), une base construite elle aussi à partir des fichiers du jeu : seuils de déblocage, correspondance des jauges, répartition des minerais et quartz par planète.
- Tests unitaires (`npm test`) sur la logique : unités, phases, dépendances, rareté des succès.
- Vérifications en jeu pour ce qui n'est écrit nulle part (unité de la jauge 12).

## Limites connues

- `unlockInPlanets` n'est pas fiable pour les quartz (voir plus haut). Une erreur du même genre sur un autre matériau ne serait détectée que par recoupement.
- La présence du quartz magnétar sur Magnetaris n'est pas encore confirmée par une carte des ressources : Pindrop n'a pas encore de colonne Magnetaris.
- 5 objets visibles n'ont pas de traduction dans le jeu (`MagnetarWater`, `MagnetismStabilizer1`…) : ils s'affichent sous leur identifiant mis en forme.
- Les traductions des succès ne sont pas officielles.
- Les données correspondent à la version du jeu exportée (patch Magnetaris v2.208) : elles doivent être régénérées après chaque mise à jour.

## Checklist après une mise à jour du jeu

1. Vérifier qu'aucune mise à jour Steam n'est en attente, puis refaire l'export (étape 1) dans un dossier `extraction-data` vide.
2. Mettre les dossiers `level…_export` de côté.
3. `npm run data` : comparer les chiffres avec la section « Transformation ». Surveiller les avertissements (noms manquants, références non résolues).
4. `node scripts/analyze-planets.mjs` : une nouvelle dépendance doit avoir une cause crédible.
5. Nouvelles catégories, jauges ou champs `unitGeneration…` : les décoder, puis les ajouter dans `categories.ts`, `units.ts` et `PRODUCTION_KEYS`.
6. `npm run news` et `npm run achievements`.
7. `npm run typecheck` et `npm test`.
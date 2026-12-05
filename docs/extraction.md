# Extraction des données du jeu

Toutes les données du site (objets, recettes, icônes, noms français) sont extraites **directement des fichiers du jeu**, sans passer par un site tiers. Cette page explique comment, et comment refaire l'extraction après une mise à jour.

> Les fichiers du jeu ne sont pas inclus dans ce dépôt. Il faut posséder *The Planet Crafter* pour refaire l'extraction.

## Outils

| Outil | Rôle |
| --- | --- |
| [AssetStudioMod](https://github.com/aelurum/AssetStudio) **v0.19+** | Export des données (MonoBehaviour), des icônes (Sprite) et des traductions (TextAsset). La v0.19 est nécessaire : le jeu utilise Unity 6 (`6000.3.2f1`). |
| [AssetRipper](https://github.com/AssetRipper/AssetRipper) | *(facultatif)* Export des textures, utilisées en secours quand une icône n'est pas trouvée via son sprite. |
| Node.js 20+ | Exécution des scripts de transformation. |

## 1. Export avec AssetStudio

1. **File → Load folder** → dossier `Planet Crafter_Data` du jeu
   (Steam → clic droit sur le jeu → Gérer → Parcourir les fichiers locaux).
2. **Options → Export options** :
   - *Group exported assets by* : **source file name**
   - *File name format* : avec **PathID** (ex. `Drill1 @117562.json`)
3. Onglet **Asset List**, puis pour chaque type ci-dessous : **Filter Type** → type, barre de recherche vide, **Export → Filtered assets**.

| Type | Destination | Contenu |
| --- | --- | --- |
| MonoBehaviour | `extraction/extraction-data/` | définitions des objets et recettes |
| Sprite | `extraction/extraction-data/` | icônes |
| TextAsset `LocalizationSpaceCrafter` | `extraction/localization/` | traductions (Export → Selected assets) |

## 2. Transformation

```bash
npm run data
```

| Script | Produit |
| --- | --- |
| `scripts/build-recipes.mjs` | `src/data/game-items.json`, `src/data/recipes.json`, `public/images/game/items/*.png` |
| `scripts/build-names.mjs` | `src/data/names-fr.generated.json`, `src/data/descriptions-fr.generated.json` |

Les fichiers `*.generated.json` sont régénérés à chaque lancement : **ne pas les modifier à la main**. Les corrections manuelles de noms vont dans `src/data/names-fr.json`, qui est prioritaire.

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
Le jeu classe ses objets avec un numéro (`itemCategory`), décodé dans `src/lib/categories.ts` en observant quels objets portent chaque numéro : 1 = équipement, 2/3/5 = graines
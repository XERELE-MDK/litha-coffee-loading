# Défi « Litha Coffee Loading » — dossier de rendu

*Français · [English](CHALLENGE.md)*

**Équipe ByteStorm** · Nuit de l'Info 2026 · Défi proposé par Litha Espresso Chartres

| | Lien |
|---|---|
| Paquet npm (3D, notre rendu principal) | https://www.npmjs.com/package/bytestorm-litha-coffee-loading-3d |
| Démo 3D en ligne et son propre dossier du défi | https://defi-sec2-bytestorm.nuit2026.com/ · [CHALLENGE.fr.md](https://github.com/XERELE-MDK/bytestorm-litha-coffee-loading-3d/blob/main/docs/CHALLENGE.fr.md) |
| Paquet npm (2D, version légère, aussi le repli de la 3D) | https://www.npmjs.com/package/litha-coffee-loading |
| Code source 2D | https://github.com/XERELE-MDK/litha-coffee-loading |
| Code source 3D | https://github.com/XERELE-MDK/bytestorm-litha-coffee-loading-3d |
| Démo en ligne | https://defi-sec2-bytestorm.nuit2026.com/ (le dessin 2D s'y affiche avec `render3d: false` ou sans WebGL) |
| Mode d'emploi et guide des choix | [GUIDE.fr.md](GUIDE.fr.md) |

## Ce que demande le défi

Transformer un temps de chargement en pause-café : un indicateur de chargement en fenêtre modale, où une machine à café Litha Espresso remplit progressivement un verre, distribué comme **composant JavaScript réutilisable sur npm**, avec documentation et démo en ligne.

## Exigences obligatoires

| Exigence de l'énoncé | Notre réponse | Comment le vérifier |
|---|---|---|
| Fenêtre modale avec une machine à café aux couleurs de Litha Espresso | `<dialog>` natif ; verts Litha (`#006638`, `#165c2e`) et crème (`#fef6ec`) relevés sur leur site ; trois machines au choix, dont la **classique entièrement verte** | Démo, bouton « Progression réelle » ; option `machine` |
| Animation de l'écoulement du café et remplissage progressif d'un verre | Deux filets animés qui s'arrêtent à la surface, verre qui se remplit par couches (café, crème, lait, mousse), vapeur, dernières gouttes | Démo, n'importe quel bouton |
| Déclencher et arrêter le loader depuis JavaScript | `start()`, `stop()`, `done()`, `fail()`, `close()`, plus `track(promise)`, `fetch()` et `CoffeeLoader.wrap()` | README, section *Methods* ; démo |
| Chargement à durée indéterminée **et** progression réelle 0-100 % | Sans `setProgress()`, le verre monte doucement sans jamais paraître fini trop tôt ; avec, il suit la vraie valeur. `loader.fetch()` lit la vraie progression d'un téléchargement | Démo : « Chargement indéterminé », « Progression réelle », « Téléchargement avec `loader.fetch()` » |
| Composant JavaScript autonome, indépendant de tout framework | Aucune dépendance ; styles isolés dans un Shadow DOM ; plus un composant web standard `<litha-coffee-loading>` | `npm ls` : zéro dépendance |
| Paquet npm installable et publié | `npm install litha-coffee-loading` (version 1.5.1) ; formats ES module et UMD/CDN, types TypeScript | `npm view litha-coffee-loading` |
| Documentation : installation, utilisation, personnalisation | README anglais et français, mode d'emploi, guide des choix | Liens ci-dessus |
| Page web de démonstration en ligne | Page de démo complète (toutes les options, code d'exemple), avec une section jury qui prouve chaque exigence en un clic | Lien « Démo en ligne » |
| Interface responsive et accessible, `prefers-reduced-motion` | Testé jusqu'à 293 px de large ; voir la section Accessibilité | Réduire la fenêtre ; activer « réduire les animations » du système |

## Pistes « pour aller plus loin »

| Piste de l'énoncé | Fait |
|---|---|
| Plusieurs boissons | ✅ espresso, café long, cappuccino, latte, chacun avec ses couches |
| Personnalisation des couleurs et des messages | ✅ option `theme` (toutes les couleurs), `labels`, `messages`, `brand`, `logo` |
| Effets visuels : vapeur, mousse, grains | ✅ vapeur pendant et après le versement, crème marbrée, mousse, latte art, surface qui ondule, gouttes, flaque en cas d'erreur |
| Messages humoristiques | ✅ dix messages FR et EN qui défilent (« Mouture des octets… »), ou `messages: 'litha'` : des faits publiés par Litha Espresso (torréfaction maison, torréfacteur à granulés de bois, café transporté à la voile), reformulés par nous |
| Ambiance sonore facultative, désactivée par défaut | ✅ `sound: true` ; son synthétisé (aucun fichier audio) |
| Intégration React, Vue.js, Angular… | ✅ composant web utilisable partout, exemples React, Vue, Angular, Svelte dans le mode d'emploi |
| Tests automatisés | ✅ 47 tests (2D) + 24 tests (3D), lancés avant chaque publication |
| Optimiser le poids et limiter la consommation | ✅ ~17 Ko gzippé sans dépendance ; animation arrêtée dès la fermeture ; 4 mises à jour/s en mode animations réduites |

Et au-delà de l'énoncé :
- **Styles au choix** : 3 machines (moderne, argentée, classique verte) et 5 récipients (verre double paroi, verre strié, mug, tasse et soucoupe, tasse latte), un style différent possible sur chaque page (`CoffeeLoader.setDefaults`).
- **Mode sombre** automatique.
- **Temps restant** estimé d'après la vitesse réelle (« 62 % · ≈ 4 s »).
- **`CoffeeLoader.watchFetch()`** : une ligne affiche le chargeur pour chaque requête lente d'une application, jamais pour les rapides.
- **Section jury** en haut de la démo : chaque exigence avec un bouton qui la prouve en direct.
- **Version 3D temps réel** (paquet séparé) : 3 machines × 6 récipients modélisés dans Blender par script, dont une machine verte et crème Litha et un gobelet en carton vert Litha, affichés en WebGL, avec retour automatique à la 2D.

## Accessibilité

- Fenêtre modale native : le focus reste dans la fenêtre, puis revient à l'élément d'origine. Échap ferme quand c'est permis.
- `role="progressbar"` avec valeur et texte ; les lecteurs d'écran entendent le début, 25 / 50 / 75 % et la fin, pas chaque pourcentage ni les messages drôles.
- Quand le café est prêt, le focus passe sur « Déguster ».
- `prefers-reduced-motion` : plus d'écoulement, de vapeur ni de gouttes animés ; option `reducedMotion: true` pour l'imposer.
- Contrastes du texte entre 7:1 et 9,8:1 en clair comme en sombre (minimum légal 4,5:1). Boutons de 44 px.
- Rien ne dépend du son.

## Écoconception

- Zéro dépendance, aucune police ni image téléchargée : la machine est un SVG généré, le son est synthétisé.
- Le DOM n'est créé qu'au premier affichage, la boucle d'animation ne tourne que fenêtre ouverte.
- Budget de poids vérifié automatiquement à chaque build (`npm run size`).
- La version 3D ne télécharge three.js et les modèles qu'à la première ouverture (ou avec `preload()`), puis les garde en mémoire.

## Pertinence de notre travail par rapport à l'énoncé

**Points forts.** Toutes les fonctionnalités obligatoires et toutes les pistes « pour aller plus loin » sont couvertes. Le cœur du défi, un composant réutilisable et publié, est traité en profondeur : API complète, composant web, types, tests, accessibilité vérifiée, poids maîtrisé.

**Points d'attention, en toute transparence :**
1. **« Aux couleurs de Litha Espresso ».** La machine par défaut (`modern`) est anthracite avec des accents verts Litha, inspirée des machines professionnelles réelles. La version la plus fidèle à la charte est `machine: 'classic'` (entièrement verte) ou `theme: { machine: '#165c2e' }`. Pour le jury, nous montrons les deux.
2. **Le logo.** Nous n'avons pas reproduit le logo déposé de Litha ; un badge texte « Litha ESPRESSO » le remplace, et l'option `logo` accepte le fichier officiel s'il nous est fourni.
3. **Machine « exacte ».** Nous n'avions pas de modèle officiel de machine Litha : nos machines sont des créations originales inspirées de photos de machines professionnelles, sans copier de marque.
4. **2D ou 3D.** Notre rendu principal est le paquet 3D ; ce paquet 2D est son repli plus léger, aussi publié seul pour les sites qui ne veulent pas de 3D.

## Tester en 2 minutes

```bash
npm install litha-coffee-loading
```

```js
import { CoffeeLoader } from 'litha-coffee-loading'
const loader = new CoffeeLoader({ drink: 'cappuccino', machine: 'classic' })
loader.start()
setTimeout(() => loader.setProgress(60), 800)
setTimeout(() => loader.done(), 2500)
```

Ou sans installation, dans n'importe quelle page :

```html
<script src="https://unpkg.com/litha-coffee-loading"></script>
<script>
  const l = new LithaCoffeeLoading.CoffeeLoader({ cup: 'mug' })
  l.start(); setTimeout(() => l.done(), 3000)
</script>
```

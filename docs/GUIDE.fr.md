# Mode d'emploi et guide des choix

*Français · [English](GUIDE.md)*

Ce guide accompagne le [README](../README.fr.md) (référence complète des options) : il explique **comment** l'utiliser dans un vrai projet et **quoi choisir** selon votre situation.

## 1. Installer

```bash
npm install litha-coffee-loading
```

Sans bundler : `<script src="https://unpkg.com/litha-coffee-loading"></script>`, puis `LithaCoffeeLoading.CoffeeLoader`.

## 2. Les trois façons de l'utiliser

**a. Autour d'une promesse (le plus simple).** Le chargeur s'ouvre, puis se ferme tout seul, que la promesse réussisse ou échoue.

```js
import { CoffeeLoader } from 'litha-coffee-loading'
const user = await CoffeeLoader.wrap(fetch('/api/user').then((r) => r.json()))
```

**b. Avec une vraie progression.** Pour un envoi de fichier, un calcul long ou plusieurs étapes.

```js
const loader = new CoffeeLoader({ drink: 'lungo' })
loader.start({ progress: 0 })
for (const [i, step] of steps.entries()) {
  await step()
  loader.setProgress(((i + 1) / steps.length) * 100)
}
await loader.done()
```

**c. Un téléchargement.** `loader.fetch()` lit l'en-tête `Content-Length` et remplit le verre au rythme réel.

```js
const response = await loader.fetch('/exports/rapport.pdf')
```

En cas d'erreur, appelez `loader.fail('Message')` : le café déborde, un bouton « Fermer » apparaît.

## 3. Dans votre framework

Le composant web `<litha-coffee-loading>` marche partout. Enregistrez-le une fois :

```js
import { defineCoffeeLoaderElement } from 'litha-coffee-loading'
defineCoffeeLoaderElement()
```

**React**

```jsx
export function Saving({ busy, percent }) {
  return <litha-coffee-loading open={busy ? '' : undefined} progress={percent} drink="cappuccino" />
}
```

**Vue**

```vue
<litha-coffee-loading :open="busy || null" :progress="percent" cup="mug" @coffee-close="busy = false" />
```

Dans `vite.config.js` : `vue({ template: { compilerOptions: { isCustomElement: (t) => t === 'litha-coffee-loading' } } })`.

**Angular**

```ts
// dans le composant (standalone) ou le module
schemas: [CUSTOM_ELEMENTS_SCHEMA]
```

```html
<litha-coffee-loading [attr.open]="busy ? '' : null" [attr.progress]="percent" machine="silver"></litha-coffee-loading>
```

**Svelte**

```svelte
<litha-coffee-loading open={busy || undefined} progress={percent} cup="latte" />
```

Vous préférez l'API JavaScript ? Créez un `CoffeeLoader` dans un effet (`useEffect`, `onMounted`, `ngOnInit`) et appelez `destroy()` au démontage.

## 4. Personnaliser

```js
new CoffeeLoader({
  machine: 'classic',            // 'modern' | 'silver' | 'classic'
  cup: 'mug',                    // 'glass' | 'ribbed' | 'mug' | 'cup' | 'latte'
  drink: 'cappuccino',           // 'espresso' | 'lungo' | 'cappuccino' | 'latte'
  locale: 'fr',
  title: 'Envoi de votre commande',
  messages: ['On moud les grains…', 'On tasse…'],
  theme: { accent: '#006638', machine: '#165c2e' },
  logo: '/images/logo-litha.svg', // imprimé sur les tasses en porcelaine
})
```

**Un style par page :**

```js
// accueil.js
CoffeeLoader.setDefaults({ machine: 'silver', cup: 'mug' })
// paiement.js
CoffeeLoader.setDefaults({ machine: 'classic', cup: 'cup', drink: 'espresso' })
```

## 5. Bien choisir

### 2D ou 3D ?

| Situation | Choix |
|---|---|
| Site public, mobile, connexion lente, écoconception | **2D** `litha-coffee-loading` (~17 Ko, aucune dépendance) |
| Application qui utilise déjà three.js, vitrine, salon, borne | **3D** `bytestorm-litha-coffee-loading-3d` (charge three.js et les modèles à la première ouverture ; `machine: 'litha'` et `cup: 'paper'` pour le vert Litha) |
| Doute | 2D : la 3D n'apporte rien si le chargement dure moins d'une seconde |

### Quelle machine ?

| Contexte | `machine` |
|---|---|
| Fidélité maximale aux couleurs Litha Espresso (démo au partenaire, site de la marque) | `'classic'` |
| Site sombre, application pro, tableau de bord | `'modern'` (défaut) |
| Site clair, institutionnel, e-commerce haut de gamme | `'silver'` |

### Quel récipient ?

| Pour… | `cup` |
|---|---|
| Voir la progression le plus clairement (couches visibles) | `'glass'` ou `'ribbed'` |
| Mettre la marque en avant (badge ou logo imprimé) | `'mug'`, `'cup'` ou `'latte'` |
| Accorder avec la boisson | espresso → `'cup'` ou `'ribbed'`, café long → `'mug'`, latte et cappuccino → `'latte'` ou `'glass'` |

### Quelle boisson ?

C'est un clin d'œil à la durée : **espresso** pour une attente courte, **café long** pour une longue, **cappuccino / latte** pour les étapes multiples (les couches se voient monter).

### Comportement

| Question | Recommandation |
|---|---|
| Durée connue ? | Oui → `setProgress()` (le temps restant s'affiche tout seul ; `timeLeft: false` le masque) ; non → laissez l'indéterminé (le verre ne paraît jamais fini trop tôt) |
| Beaucoup de requêtes dans l'application ? | `CoffeeLoader.watchFetch()` une seule fois au démarrage plutôt qu'un chargeur par appel |
| Quels messages ? | Les drôles pour un public général ; `messages: 'litha'` sur un site Litha Espresso ou pour la démo au partenaire |
| Moins de 400 ms d'attente ? | N'affichez rien : un chargeur qui clignote gêne plus qu'il n'aide |
| L'utilisateur doit-il pouvoir annuler ? | `cancelable: true` et écoutez l'événement `cancel` pour interrompre votre requête |
| Fermeture automatique ? | Gardez `autoClose: true` ; `false` seulement si le résultat doit être lu avant de continuer |
| Son ? | Laissez-le coupé (défaut) ; activez-le seulement sur un geste de l'utilisateur, jamais au chargement de la page |
| Animations ? | Ne forcez jamais les animations : `reducedMotion: 'auto'` respecte le réglage du système |

### Accessibilité : ce qui reste à votre charge

- Donnez un `title` qui dit **ce qui** charge (« Envoi de votre commande »), pas seulement « Chargement ».
- En cas d'erreur, passez un message utile à `fail()` (« Le serveur ne répond pas, réessayez »).
- Ne lancez pas deux chargeurs en même temps : réutilisez la même instance.

## 6. Dépannage

| Problème | Solution |
|---|---|
| Rien ne s'affiche | Appelez `start()` après que `document.body` existe (pas dans le `<head>` sans `defer`) |
| Rendu côté serveur (SSR) | Créez le chargeur côté client seulement ; le constructeur ne touche pas au DOM, `start()` si |
| Votre CSP bloque les styles | Autorisez `style-src 'unsafe-inline'` ou servez la page avec une CSP qui permet les feuilles de style du Shadow DOM |
| Le logo ne s'affiche pas | L'URL doit être en `https`, relative ou `data:image` ; les autres sont ignorées par sécurité |
| Version 3D toujours en 2D | WebGL indisponible, `machine: 'classic'`, `scene: 'closeup'`, ou modèles introuvables : vérifiez `assetsUrl` et la console |

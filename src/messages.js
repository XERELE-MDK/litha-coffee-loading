// Default texts. Every string can be overridden with the `labels` and `messages` options.

export const LABELS = {
  fr: {
    title: 'Votre café se prépare',
    ready: 'Votre café est prêt !',
    readyHint: 'Bonne dégustation.',
    failed: 'Oups, le café a débordé…',
    drink: 'Déguster',
    close: 'Fermer',
    cancel: 'Annuler',
    progress: 'Progression du chargement',
    percent: '{n} %',
    timeLeft: '≈ {n} s',
    started: 'Chargement en cours.',
    milestone: 'Chargement : {n} %.',
    drinks: { espresso: 'Espresso', lungo: 'Café long', cappuccino: 'Cappuccino', latte: 'Latte' },
  },
  en: {
    title: 'Brewing your coffee',
    ready: 'Your coffee is ready!',
    readyHint: 'Enjoy.',
    failed: 'Oops, the coffee overflowed…',
    drink: 'Enjoy',
    close: 'Close',
    cancel: 'Cancel',
    progress: 'Loading progress',
    percent: '{n}%',
    timeLeft: '≈ {n}s',
    started: 'Loading.',
    milestone: 'Loading: {n}%.',
    drinks: { espresso: 'Espresso', lungo: 'Lungo', cappuccino: 'Cappuccino', latte: 'Latte' },
  },
}

export const MESSAGES = {
  fr: [
    'Mouture des octets…',
    'Tassage des paquets réseau…',
    'Préchauffage du serveur à 93 °C…',
    'Extraction des données en cours…',
    'Le barista compile votre commande…',
    'Ajout d’une pincée de JavaScript…',
    'Vérification : pas de jus de chaussette…',
    'Réveil des développeurs encore endormis…',
    'Torréfaction des pixels…',
    'Le cache est en pause-café, patience…',
  ],
  en: [
    'Grinding the bytes…',
    'Tamping the network packets…',
    'Preheating the server to 93 °C…',
    'Extracting your data…',
    'The barista is compiling your order…',
    'Adding a pinch of JavaScript…',
    'Making sure it is not dishwater…',
    'Waking up the developers…',
    'Roasting the pixels…',
    'The cache is on a coffee break, hang on…',
  ],
}

// `messages: 'litha'`: facts published by Litha Espresso on litha-espresso.fr, in our own words.
export const LITHA_MESSAGES = {
  fr: [
    'Litha torréfie son café elle-même, de façon artisanale…',
    'Recettes co-créées avec un torréfacteur Meilleur Ouvrier de France…',
    'Torréfaction au granulé de bois : bien moins de CO₂…',
    'Granulés issus de déchets d’entreprises locales…',
    'Premiers cafés de Colombie arrivés en cargo à voile…',
    'Chaque lot : courbe de torréfaction et échantillon gardé…',
    'Dégustation des lots chaque vendredi…',
    'Machine installée, entretenue et prêtée en cas de panne…',
    'Analyse du cycle de vie d’une tasse, lancée en 2020…',
    'Livraison et entretien en Eure-et-Loir par l’agence de Chartres…',
  ],
  en: [
    'Litha roasts its own coffee, the artisanal way…',
    'Recipes co-created with a Meilleur Ouvrier de France roaster…',
    'Roasted on wood pellets: far less CO₂…',
    'Pellets made from local companies’ waste…',
    'First Colombian coffees shipped by sailing cargo…',
    'Every batch: a logged roast curve and a kept sample…',
    'Batches cupped every Friday…',
    'Machine installed, serviced, and lent while yours is repaired…',
    'Life-cycle analysis of a cup, started in 2020…',
    'Delivery and service across Eure-et-Loir from the Chartres agency…',
  ],
}

export const fill = (text, n) => text.replace('{n}', String(n))

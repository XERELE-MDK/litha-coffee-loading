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

export const fill = (text, n) => text.replace('{n}', String(n))

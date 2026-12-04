import { CoffeeLoader, defineCoffeeLoaderElement } from '../src/index.js'

const form = document.getElementById('options')
const log = document.getElementById('log')
const say = (text) => {
  log.textContent = text
}

const options = () => {
  const data = new FormData(form)
  return {
    scene: data.get('scene'),
    machine: data.get('machine'),
    cup: data.get('cup'),
    drink: data.get('drink'),
    locale: data.get('locale'),
    messages: data.get('messages') === 'litha' ? 'litha' : undefined,
    sound: data.has('sound'),
    cancelable: data.has('cancelable'),
    reducedMotion: data.has('reducedMotion') ? true : 'auto',
    colorScheme: data.get('colorScheme'),
    // The machine colour only applies once changed, so each machine keeps its own look by default.
    theme: {
      ...(form.elements.machineColor.value !== form.elements.machineColor.defaultValue && { machine: data.get('machineColor') }),
      coffee: data.get('coffee'),
    },
  }
}

const loader = new CoffeeLoader(options())

// Page theme switch (auto / light / dark): also drives the loader's window theme selector.
const themeButtons = document.querySelectorAll('[data-theme-choice]')
const applyTheme = (choice) => {
  document.documentElement.dataset.theme = choice
  themeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === choice)))
  form.elements.colorScheme.value = choice
  loader.update(options())
  jury?.update({ colorScheme: choice })
}
themeButtons.forEach((b) =>
  b.addEventListener('click', () => {
    localStorage.setItem('lcl-demo-theme', b.dataset.themeChoice)
    applyTheme(b.dataset.themeChoice)
  }),
)
form.addEventListener('change', () => loader.update(options()))
loader.on('done', () => say('Événement « done » : café prêt.'))
loader.on('cancel', () => say('Événement « cancel » : chargement annulé.'))
loader.on('close', () => say(`${log.textContent} Fenêtre fermée.`.trim()))

const wait = (ms) => new Promise((r) => setTimeout(r, ms))

// A fake slow download with a real Content-Length, so loader.fetch() can show true progress.
function slowResponse(totalBytes = 400_000, chunks = 40, delay = 90) {
  const chunkSize = Math.ceil(totalBytes / chunks)
  let sent = 0
  const body = new ReadableStream({
    async pull(controller) {
      await wait(delay)
      const size = Math.min(chunkSize, totalBytes - sent)
      controller.enqueue(new Uint8Array(size))
      sent += size
      if (sent >= totalBytes) controller.close()
    },
  })
  return new Response(body, { headers: { 'content-length': String(totalBytes), 'content-type': 'application/octet-stream' } })
}

const demos = {
  async indeterminate() {
    say('start() sans progression connue…')
    loader.start()
    await wait(4000)
    if (loader.state === 'loading') await loader.done()
  },
  async progress() {
    say('setProgress() de 0 à 100…')
    loader.start({ progress: 0 })
    for (let p = 0; p <= 100 && loader.state === 'loading'; p += 4) {
      loader.setProgress(p)
      await wait(140)
    }
    if (loader.state === 'loading') await loader.done()
  },
  async fetch() {
    say('loader.fetch() sur un téléchargement lent de 400 Ko…')
    const realFetch = window.fetch
    window.fetch = async () => slowResponse()
    try {
      const res = await loader.fetch('/demo-file.bin')
      const blob = await res.blob()
      say(`Téléchargé : ${Math.round(blob.size / 1024)} Ko.`)
    } finally {
      window.fetch = realFetch
    }
  },
  async wrap() {
    say('CoffeeLoader.wrap() autour d’une promesse de 3 s…')
    const result = await CoffeeLoader.wrap(wait(3000).then(() => 42), options())
    say(`Promesse résolue avec ${result}.`)
  },
  async fail() {
    say('fail() : affichage d’une erreur…')
    loader.start()
    await wait(1800)
    loader.fail()
  },
}

document.querySelectorAll('[data-demo]').forEach((button) => {
  button.addEventListener('click', () => demos[button.dataset.demo]().catch((err) => say(`Erreur : ${err.message}`)))
})

defineCoffeeLoaderElement()
const wc = document.getElementById('wc')
document.getElementById('wc-open').addEventListener('click', async () => {
  wc.removeAttribute('progress')
  wc.setAttribute('open', '')
  for (let p = 0; p <= 100 && wc.hasAttribute('open'); p += 10) {
    wc.setAttribute('progress', String(p))
    await wait(250)
  }
  if (wc.hasAttribute('open')) wc.setAttribute('ready', '')
})
wc.addEventListener('coffee-close', () => say('Composant web : événement « coffee-close ».'))

// ---------------------------------------------------------------- jury section
const juryLog = document.getElementById('jury-log')
const jurySay = (text) => {
  juryLog.textContent = text
}
const litha = { machine: 'classic', messages: 'litha', locale: 'fr', closeDelay: 1400 }
const jury = new CoffeeLoader(litha)
applyTheme(document.documentElement.dataset.theme || 'auto')
const run = async (opts, steps) => {
  jury.update({ ...litha, colorScheme: form.elements.colorScheme.value, reducedMotion: 'auto', drink: 'espresso', cup: 'glass', ...opts })
  await steps()
}
const fill = async (step = 4, delay = 150) => {
  jury.start({ progress: 0 })
  for (let p = 0; p <= 100 && jury.state === 'loading'; p += step) {
    jury.setProgress(p)
    await wait(delay)
  }
  if (jury.state === 'loading') await jury.done()
}

const juryDemos = {
  colors: () => run({ drink: 'lungo' }, () => fill(3, 120)),
  pour: () => run({ machine: 'modern', drink: 'cappuccino' }, () => fill(2, 110)),
  startstop: () =>
    run({}, async () => {
      jurySay('loader.start()… puis loader.stop() 2,5 s plus tard.')
      jury.start()
      await wait(2500)
      jury.stop()
      jurySay('loader.stop() : fermé.')
    }),
  indeterminate: () =>
    run({ drink: 'latte' }, async () => {
      jurySay('Sans progression connue, le verre monte lentement sans jamais paraître fini trop tôt.')
      jury.start()
      await wait(5000)
      if (jury.state === 'loading') await jury.done()
    }),
  progress: () =>
    run({ machine: 'silver', cup: 'mug' }, async () => {
      jurySay('setProgress() à vitesse réelle : le temps restant est estimé (« 40 % · ≈ 3 s »).')
      await fill(2, 120)
    }),
  reduced: () =>
    run({ reducedMotion: true }, async () => {
      jurySay('Animations réduites : pas d’écoulement ni de vapeur animés, mise à jour 4 fois par seconde.')
      await fill(5, 200)
    }),
  drinks: () =>
    run({}, async () => {
      for (const drink of ['espresso', 'lungo', 'cappuccino', 'latte']) {
        jury.update({ drink })
        jurySay(`Boisson : ${drink}`)
        jury.start({ progress: 0 })
        for (let p = 0; p <= 100 && jury.state === 'loading'; p += 10) {
          jury.setProgress(p)
          await wait(90)
        }
        if (jury.state !== 'loading') return
      }
      await jury.done()
    }),
  styles: () =>
    run({}, async () => {
      const combos = [
        ['classic', 'glass'], ['modern', 'glass'], ['modern', 'cup'], ['silver', 'mug'], ['silver', 'ribbed'], ['modern', 'latte'],
      ]
      jury.start({ progress: 70 })
      for (const [machine, cup] of combos) {
        if (jury.state !== 'loading') return
        jury.update({ machine, cup })
        jurySay(`machine: '${machine}', cup: '${cup}'`)
        await wait(1100)
      }
      await jury.done()
    }),
  watch: async () => {
    jurySay('CoffeeLoader.watchFetch() : la requête rapide ne montre rien, la lente ouvre le chargeur.')
    const realFetch = window.fetch
    window.fetch = (url) => wait(String(url).includes('slow') ? 3000 : 100).then(() => new Response('{}'))
    const unwatch = CoffeeLoader.watchFetch({ ...litha, delay: 400 })
    try {
      await fetch('/api/fast')
      jurySay('Requête rapide (100 ms) : aucun chargeur. Requête lente (3 s) en cours…')
      await fetch('/api/slow')
      jurySay('Requête lente terminée : chargeur fermé automatiquement.')
      await wait(1600)
    } finally {
      unwatch()
      window.fetch = realFetch
    }
  },
  fail: () =>
    run({}, async () => {
      jury.start()
      await wait(1800)
      jury.fail('Le serveur ne répond pas, réessayez.')
    }),
}

document.querySelectorAll('[data-jury]').forEach((button) => {
  button.addEventListener('click', () => {
    jurySay('')
    juryDemos[button.dataset.jury]().catch((err) => jurySay(`Erreur : ${err.message}`))
  })
})

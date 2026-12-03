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
    sound: data.has('sound'),
    cancelable: data.has('cancelable'),
    reducedMotion: data.has('reducedMotion') ? true : 'auto',
    colorScheme: data.get('colorScheme'),
    theme: { machine: data.get('machine'), coffee: data.get('coffee') },
  }
}

const loader = new CoffeeLoader(options())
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

// Copie le bundle construit vers les ressources statiques du backend,
// versionné : analysis/app/src/main/resources/static/ai-page/v<version>/
// => servi à l'exécution sous http://<host>:8080/ai-page/v<version>/...
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const frontend = join(here, '..')
const dist = join(frontend, 'dist-lib')

if (!existsSync(join(dist, 'ai-page.js'))) {
  console.error('[ship] dist-lib absent : lancer "npm run build:lib" d abord.')
  process.exit(1)
}

const { version } = JSON.parse(readFileSync(join(frontend, 'package.json'), 'utf8'))
const target = join(
  frontend,
  '..',
  'analysis',
  'app',
  'src',
  'main',
  'resources',
  'static',
  'ai-page',
  `v${version}`,
)

mkdirSync(target, { recursive: true })
cpSync(dist, target, { recursive: true })

console.log(`[ship] version ${version} -> ${target}`)
console.log(`[ship] JS   : /ai-page/v${version}/ai-page.umd.js`)
console.log(`[ship] ESM  : /ai-page/v${version}/ai-page.js`)
console.log(`[ship] CSS  : /ai-page/v${version}/ai-page.css`)

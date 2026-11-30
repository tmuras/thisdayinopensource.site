// Copies the generated events (../data/events.json) into src/data so the app bundles them.
import { copyFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
mkdirSync(resolve(root, 'src/data'), { recursive: true })
copyFileSync(resolve(root, '../data/events.json'), resolve(root, 'src/data/events.json'))
console.log('synced data/events.json')

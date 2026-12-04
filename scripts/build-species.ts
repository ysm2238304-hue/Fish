import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { speciesFromManifest } from './species-from-manifest'

const root = resolve(fileURLToPath(import.meta.url), '../..')
const manifest = JSON.parse(readFileSync(resolve(root, 'docs/fish-art/species_manifest_100.json'), 'utf-8'))
const species = speciesFromManifest(manifest)
writeFileSync(resolve(root, 'src/data/species.json'), JSON.stringify(species, null, 2) + '\n')
console.log(`wrote ${species.length} species to src/data/species.json`)

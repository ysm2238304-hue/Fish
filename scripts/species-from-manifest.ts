import { validateSpecies } from '../src/data/validate'
import type { Species, Zone, SpeciesKind } from '../src/data/types'

const ZONE_MAP: Record<string, Zone> = {
  淡水雨林草缸: 'freshwater',
  熱帶珊瑚海水缸: 'coral',
  夢幻深海冷水缸: 'deepsea',
}

const KIND_MAP: Record<string, SpeciesKind> = {
  原種: 'original',
  '秘方／育種品系': 'bred',
  稀有發光品系: 'bred',
  雙人聯姻限定: 'couple',
}

interface ManifestItem {
  id: number
  file: string
  zh: string
  en: string
  zone: string
  kind: string
  anim_type: string
}

export function speciesFromManifest(json: unknown): Species[] {
  const items = (json as { items?: unknown })?.items
  if (!Array.isArray(items)) throw new Error('Manifest has no items array')
  const list = (items as ManifestItem[]).map((it) => {
    const zone = ZONE_MAP[it.zone]
    const kind = KIND_MAP[it.kind]
    if (!zone) throw new Error(`Species ${it.id}: unknown zone ${it.zone}`)
    if (!kind) throw new Error(`Species ${it.id}: unknown kind ${it.kind}`)
    return {
      id: it.id,
      zone,
      kind,
      zh: it.zh,
      en: it.en,
      file: it.file.replace(/^art\/fish\//, ''),
      anim: it.anim_type,
    }
  })
  return validateSpecies(list)
}

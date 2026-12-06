import type { InteractiveResultsSave, MedallionKind, SaveData } from '../../storage/types'

export type MachineKind = 'claw' | 'feed' | 'coin_press' | 'photo_booth'

export const MACHINE_COSTS: Record<MachineKind, number> = {
  claw: 10,
  feed: 5,
  coin_press: 8,
  photo_booth: 12,
}

export const MACHINE_TITLES: Record<MachineKind, string> = {
  claw: '🕹️ 海洋夾娃娃機',
  feed: '🐟 小魚飼料投幣機',
  coin_press: '🪙 手搖紀念壓幣機',
  photo_booth: '📸 海洋拍立得拍貼機',
}

export function getInteractiveResults(save: SaveData): InteractiveResultsSave {
  const r = save.interactiveResults
  return {
    plushShelf: Array.isArray(r?.plushShelf) ? [...r.plushShelf] : [],
    medallions: {
      whale: !!r?.medallions?.whale,
      jelly: !!r?.medallions?.jelly,
      penguin: !!r?.medallions?.penguin,
      turtle: !!r?.medallions?.turtle,
    },
    photoWall: Array.isArray(r?.photoWall) ? [...r.photoWall] : [],
    machineCoins: r?.machineCoins ? { ...r.machineCoins } : {},
  }
}

export function addPlushToShelf(save: SaveData, toyId: string): SaveData {
  const cur = getInteractiveResults(save)
  const used = new Set(cur.plushShelf.map((p) => p.slot))
  let slot = 1
  while (used.has(slot) && slot <= 12) slot++
  const nextShelf = slot <= 12 ? [...cur.plushShelf, { slot, toyId }] : [...cur.plushShelf.slice(1), { slot: 12, toyId }]
  return {
    ...save,
    furnitureStock: { ...save.furnitureStock, [toyId]: (save.furnitureStock[toyId] ?? 0) + 1 },
    interactiveResults: { ...cur, plushShelf: nextShelf },
  }
}

export function unlockMedallion(save: SaveData, kind: MedallionKind): SaveData {
  const cur = getInteractiveResults(save)
  const itemId = `coin_medallion_${kind}`
  return {
    ...save,
    furnitureStock: { ...save.furnitureStock, [itemId]: (save.furnitureStock[itemId] ?? 0) + 1 },
    interactiveResults: {
      ...cur,
      medallions: { ...cur.medallions, [kind]: true },
    },
  }
}

export function pinPolaroidToWall(save: SaveData, dataUrl: string, theme: string): SaveData {
  const cur = getInteractiveResults(save)
  const used = new Set(cur.photoWall.map((p) => p.slot))
  let slot = 1
  while (used.has(slot) && slot <= 8) slot++
  const nextWall =
    slot <= 8
      ? [...cur.photoWall, { slot, dataUrl, theme }]
      : [...cur.photoWall.slice(1), { slot: 8, dataUrl, theme }]
  return {
    ...save,
    furnitureStock: { ...save.furnitureStock, prop_polaroid_3d: (save.furnitureStock.prop_polaroid_3d ?? 0) + 1 },
    interactiveResults: { ...cur, photoWall: nextWall },
  }
}

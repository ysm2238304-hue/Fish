/** A change of clothes for a keeper. Each is a full-body picture, `characters/<keeper>_outfit_<id>.webp`. */
export interface Outfit {
  id: string
  zh: string
  /** The hall's star rating needed to wear it. */
  minStars: number
}

export const OUTFITS: readonly Outfit[] = [
  { id: 'sailor', zh: '水手服', minStars: 1 },
  { id: 'raincoat', zh: '黃雨衣', minStars: 1 },
  { id: 'pajamas', zh: '魚紋睡衣', minStars: 2 },
  { id: 'diver', zh: '潛水裝', minStars: 2 },
  { id: 'festival', zh: '夏日浴衣', minStars: 3 },
  { id: 'winter', zh: '冬日毛衣', minStars: 4 },
]

/** The keepers who have outfits drawn. */
const WITH_OUTFITS: readonly string[] = ['keeper_01']

export function outfitsFor(keeperId: string | null): readonly Outfit[] {
  return keeperId !== null && WITH_OUTFITS.includes(keeperId) ? OUTFITS : []
}

/** The picture key of a keeper in an outfit. */
export function outfitKey(keeperId: string, outfitId: string): string {
  return `${keeperId}_outfit_${outfitId}`
}

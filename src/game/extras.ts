import type { SaveData } from '../storage/types'
import { EconomyError } from './economy'

export interface StaffDef {
  id: string
  name: string
  role: string
  price: number
  desc: string
  presetIndex: number
}

/** Coin-unlocked 3D staff assistants (using QCharEngine staff presets). */
export const STAFF_CATALOG: readonly StaffDef[] = [
  {
    id: 'staff_guide',
    name: '小晴導覽員',
    role: '館內導覽員',
    price: 600,
    desc: '在館內巡迴導覽，讓遊客更開心並提升小費機率。',
    presetIndex: 1,
  },
  {
    id: 'staff_keeper',
    name: '阿海飼育員',
    role: '專業飼育員',
    price: 900,
    desc: '定時巡視各展廳，自動幫忙維持魚缸潔淨。',
    presetIndex: 2,
  },
]

export const DAILY_REWARDS = [80, 120, 160, 220, 280, 350, 500] as const

export function todayKey(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function canClaimDaily(save: SaveData, now: Date = new Date()): boolean {
  return save.dailyCheckIn?.lastDate !== todayKey(now)
}

export function claimDailyCheckIn(save: SaveData, now: Date = new Date()): { save: SaveData; reward: number; streak: number } {
  const today = todayKey(now)
  if (save.dailyCheckIn?.lastDate === today) throw new EconomyError('blocked')
  const prevStreak = save.dailyCheckIn?.streak ?? 0
  const streak = (prevStreak % DAILY_REWARDS.length) + 1
  const reward = DAILY_REWARDS[streak - 1]
  return {
    save: {
      ...save,
      player: { ...save.player, coins: save.player.coins + reward },
      dailyCheckIn: { lastDate: today, streak },
    },
    reward,
    streak,
  }
}

export function unlockStaff(save: SaveData, staffId: string): SaveData {
  const def = STAFF_CATALOG.find((s) => s.id === staffId)
  if (!def) throw new EconomyError('not-found')
  const owned = save.staffUnlocked ?? []
  if (owned.includes(staffId)) return save
  if (save.player.coins < def.price) throw new EconomyError('poor')
  return {
    ...save,
    player: { ...save.player, coins: save.player.coins - def.price },
    staffUnlocked: [...owned, staffId],
  }
}

export interface AchievementDef {
  id: string
  title: string
  desc: string
  reward: number
  target: number
  value: (save: SaveData) => number
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  { id: 'fish_5', title: '🐠 魚群起步', desc: '館內擁有 5 條以上的魚', reward: 100, target: 5, value: (s) => s.fish.length },
  { id: 'fish_15', title: '🌊 海洋生態家', desc: '館內擁有 15 條以上的魚', reward: 260, target: 15, value: (s) => s.fish.length },
  { id: 'furn_60', title: '🏛 佈置達人', desc: '場上擺放達 60 件模組', reward: 180, target: 60, value: (s) => s.furniture.length },
  { id: 'coins_1000', title: '🪙 水族富翁', desc: '持有金幣達到 1,000 幣', reward: 200, target: 1000, value: (s) => s.player.coins },
  { id: 'staff_1', title: '🧑‍✈️ 團隊啟航', desc: '用金幣解鎖 1 位 3D 館員助手', reward: 150, target: 1, value: (s) => (s.staffUnlocked ?? []).length },
  { id: 'checkin_3', title: '📅 忠實館長', desc: '累積每日簽到 3 天', reward: 180, target: 3, value: (s) => s.dailyCheckIn?.streak ?? 0 },
]

export function claimAchievement(save: SaveData, id: string): { save: SaveData; reward: number } {
  const def = ACHIEVEMENTS.find((a) => a.id === id)
  if (!def) throw new EconomyError('not-found')
  const claimed = save.achievementsClaimed ?? []
  if (claimed.includes(id)) throw new EconomyError('blocked')
  if (def.value(save) < def.target) throw new EconomyError('blocked')
  return {
    save: {
      ...save,
      player: { ...save.player, coins: save.player.coins + def.reward },
      achievementsClaimed: [...claimed, id],
    },
    reward: def.reward,
  }
}

export interface GuestReview {
  author: string
  stars: number
  text: string
}

export function guestReviewsFor(save: SaveData): GuestReview[] {
  const aq = save.player.name || '我的水族館'
  return [
    { author: '攝影師小陳', stars: 5, text: `「${aq}」的玻璃花房商店跟水母館超好拍，光影絕美！` },
    { author: '插畫家小雅', stars: 5, text: '夜晚自動點亮的水母地燈跟廣場噴泉太浪漫了，畫了好多速寫～' },
    { author: '海洋教授', stars: 5, text: `目前館內共有 ${save.fish.length} 條活力滿滿的魚，水質跟生態維護得很棒！` },
    { author: '甜點師小琳', stars: 5, text: '逛累了在貝殼椅吹海風喝海鹽氣泡飲，完美的一日遊！' },
    { author: '潛水迷阿豪', stars: 5, text: '海底隧道抬頭就能看到魚群游過，下次一定帶朋友再來！' },
  ]
}

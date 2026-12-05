<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Game } from '../game/game'
import {
  ACHIEVEMENTS,
  DAILY_REWARDS,
  STAFF_CATALOG,
  canClaimDaily,
  claimAchievement,
  claimDailyCheckIn,
  guestReviewsFor,
  unlockStaff,
} from '../game/extras'
import { describeEconomyError } from '../game/shopActions'

const props = defineProps<{ game: Game }>()
const emit = defineEmits<{ close: []; changed: []; say: [msg: string] }>()

const tab = ref<'daily' | 'staff' | 'ach' | 'reviews'>('daily')
const tick = ref(0)

const save = computed(() => {
  void tick.value
  return props.game.save
})
const dailyReady = computed(() => canClaimDaily(save.value))
const streak = computed(() => save.value.dailyCheckIn?.streak ?? 0)
const staffOwned = computed(() => new Set(save.value.staffUnlocked ?? []))
const achClaimed = computed(() => new Set(save.value.achievementsClaimed ?? []))
const reviews = computed(() => guestReviewsFor(save.value))

function doCheckIn(): void {
  try {
    let reward = 0
    props.game.apply((s) => {
      const res = claimDailyCheckIn(s)
      reward = res.reward
      return res.save
    })
    tick.value++
    emit('changed')
    emit('say', `📅 每日簽到成功！獲得 +${reward} 金幣`)
  } catch (e) {
    emit('say', describeEconomyError(e))
  }
}

function doUnlockStaff(id: string): void {
  try {
    props.game.apply((s) => unlockStaff(s, id))
    tick.value++
    emit('changed')
    emit('say', '🧑‍✈️ 已用金幣解鎖 3D 館員助手，立即開始巡館服務！')
  } catch (e) {
    emit('say', describeEconomyError(e))
  }
}

function doClaimAch(id: string): void {
  try {
    let reward = 0
    props.game.apply((s) => {
      const res = claimAchievement(s, id)
      reward = res.reward
      return res.save
    })
    tick.value++
    emit('changed')
    emit('say', `🏆 成就獎勵已領取！獲得 +${reward} 金幣`)
  } catch (e) {
    emit('say', describeEconomyError(e))
  }
}
</script>

<template>
  <div class="hub-backdrop" role="dialog" aria-modal="true" aria-label="館務中心" @click.self="emit('close')">
    <section class="hub-modal">
      <header class="hub-head">
        <h2>🌟 水族館館務中心</h2>
        <button type="button" class="hub-close" aria-label="關閉" @click="emit('close')">✕</button>
      </header>

      <nav class="hub-tabs">
        <button type="button" :class="{ on: tab === 'daily' }" @click="tab = 'daily'">📅 每日簽到<span v-if="dailyReady" class="ping"></span></button>
        <button type="button" :class="{ on: tab === 'staff' }" @click="tab = 'staff'">🧑‍✈️ 3D 館員</button>
        <button type="button" :class="{ on: tab === 'ach' }" @click="tab = 'ach'">🏆 成就徽章</button>
        <button type="button" :class="{ on: tab === 'reviews' }" @click="tab = 'reviews'">💬 好評牆</button>
      </nav>

      <div v-if="tab === 'daily'" class="hub-pane">
        <p class="sub">連續簽到領取遞增金幣獎勵（目前已累積 {{ streak }} 天）</p>
        <div class="daily-grid">
          <div v-for="(amt, idx) in DAILY_REWARDS" :key="idx" class="day-card" :class="{ done: idx < streak }">
            <small>第 {{ idx + 1 }} 天</small>
            <strong>🪙 {{ amt }}</strong>
          </div>
        </div>
        <button type="button" class="btn-primary" :disabled="!dailyReady" @click="doCheckIn">
          {{ dailyReady ? '✨ 領取今日簽到獎勵' : '✅ 今日已完成簽到' }}
        </button>
      </div>

      <div v-else-if="tab === 'staff'" class="hub-pane">
        <p class="sub">使用金幣永久解鎖 3D Q 版館員助手，在館內巡視並協助經營！</p>
        <div class="list">
          <article v-for="st in STAFF_CATALOG" :key="st.id" class="row-card">
            <div>
              <strong>{{ st.name }}</strong> <span class="tag">{{ st.role }}</span>
              <p>{{ st.desc }}</p>
            </div>
            <button v-if="staffOwned.has(st.id)" type="button" class="btn-done" disabled>✅ 已解鎖</button>
            <button v-else type="button" class="btn-buy" @click="doUnlockStaff(st.id)">🪙 {{ st.price }} 解鎖</button>
          </article>
        </div>
      </div>

      <div v-else-if="tab === 'ach'" class="hub-pane">
        <div class="list">
          <article v-for="a in ACHIEVEMENTS" :key="a.id" class="row-card">
            <div>
              <strong>{{ a.title }}</strong>
              <p>{{ a.desc }}（進度 {{ Math.min(a.value(save), a.target) }}/{{ a.target }}）</p>
            </div>
            <button v-if="achClaimed.has(a.id)" type="button" class="btn-done" disabled>✅ 已領取</button>
            <button v-else-if="a.value(save) >= a.target" type="button" class="btn-buy" @click="doClaimAch(a.id)">領取 +{{ a.reward }}</button>
            <span v-else class="reward-tag">🪙 {{ a.reward }}</span>
          </article>
        </div>
      </div>

      <div v-else class="hub-pane">
        <p class="sub">來自今日造訪「{{ save.player.name }}」的 3D 遊客五星評價：</p>
        <div class="list">
          <article v-for="(r, i) in reviews" :key="i" class="review-card">
            <div class="rev-top">
              <strong>{{ r.author }}</strong>
              <span class="stars">{{ '★'.repeat(r.stars) }}</span>
            </div>
            <p>{{ r.text }}</p>
          </article>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hub-backdrop {
  position: fixed;
  inset: 0;
  z-index: 45;
  display: grid;
  place-items: center;
  background: rgba(4, 18, 32, 0.62);
  backdrop-filter: blur(7px);
  padding: 1rem;
}
.hub-modal {
  width: min(40rem, 94vw);
  max-height: 84vh;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 1.1rem 1.25rem;
  border-radius: 20px;
  background: linear-gradient(155deg, rgba(11, 38, 64, 0.96), rgba(6, 22, 40, 0.97));
  border: 1px solid rgba(118, 214, 255, 0.42);
  box-shadow: 0 22px 54px rgba(0, 10, 24, 0.6);
  color: #eaf7ff;
}
.hub-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.hub-head h2 {
  margin: 0;
  font-size: 1.15rem;
}
.hub-close {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  border: 1px solid rgba(130, 214, 255, 0.35);
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  cursor: pointer;
}
.hub-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.35rem;
}
.hub-tabs button {
  position: relative;
  border: 1px solid rgba(130, 214, 255, 0.3);
  background: rgba(255, 255, 255, 0.07);
  color: #d4f0ff;
  border-radius: 999px;
  padding: 0.38rem 0.5rem;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.hub-tabs button.on {
  background: linear-gradient(135deg, #27a8f0, #1675c4);
  border-color: #82dcff;
  color: #fff;
}
.ping {
  display: inline-block;
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: #ff6b81;
  margin-left: 0.25rem;
}
.hub-pane {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  overflow-y: auto;
}
.sub {
  margin: 0;
  font-size: 0.84rem;
  color: #a2d8f2;
}
.daily-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(4.6rem, 1fr));
  gap: 0.45rem;
}
.day-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  padding: 0.55rem 0.3rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(130, 214, 255, 0.25);
}
.day-card.done {
  background: rgba(46, 204, 113, 0.2);
  border-color: rgba(88, 232, 148, 0.55);
}
.btn-primary {
  border: 0;
  border-radius: 999px;
  padding: 0.55rem 1.1rem;
  background: linear-gradient(135deg, #27c6e0, #1482c8);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}
.btn-primary:disabled {
  opacity: 0.55;
  cursor: default;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.row-card,
.review-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0.8rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(130, 214, 255, 0.24);
}
.review-card {
  flex-direction: column;
  align-items: stretch;
  gap: 0.25rem;
}
.rev-top {
  display: flex;
  justify-content: space-between;
}
.stars {
  color: #ffd573;
}
.row-card p,
.review-card p {
  margin: 0.18rem 0 0;
  font-size: 0.8rem;
  color: #b7e2f7;
}
.tag {
  font-size: 0.72rem;
  padding: 0.08rem 0.45rem;
  border-radius: 999px;
  background: rgba(118, 214, 255, 0.2);
  color: #9ee0ff;
}
.btn-buy {
  border: 0;
  border-radius: 999px;
  padding: 0.4rem 0.85rem;
  background: linear-gradient(135deg, #f6b93b, #e58e26);
  color: #241300;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.btn-done {
  border: 1px solid rgba(88, 232, 148, 0.5);
  border-radius: 999px;
  padding: 0.35rem 0.75rem;
  background: rgba(46, 204, 113, 0.18);
  color: #9effc4;
  white-space: nowrap;
}
.reward-tag {
  font-size: 0.82rem;
  color: #ffe28a;
  white-space: nowrap;
}
</style>

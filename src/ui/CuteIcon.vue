<script setup lang="ts">
export type CuteIconName =
  | 'tank'
  | 'hall'
  | 'shop'
  | 'bag'
  | 'orders'
  | 'book'
  | 'hub'
  | 'photo'
  | 'save'
  | 'soundOn'
  | 'soundOff'
  | 'help'
  | 'layout'

defineProps<{ name: CuteIconName; size?: number }>()
</script>

<template>
  <svg
    :width="size ?? 28"
    :height="size ?? 28"
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="cute-svg"
    aria-hidden="true"
  >
    <!-- 魚缸：可愛小丑魚 -->
    <template v-if="name === 'tank'">
      <path d="M26 18L33 12.5V23.5L26 18Z" fill="#FF8C42" stroke="#5A2810" stroke-width="1.8" stroke-linejoin="round" />
      <ellipse cx="16.5" cy="18" rx="11.5" ry="8.5" fill="#FF9F43" stroke="#5A2810" stroke-width="1.8" />
      <path d="M13 10.2C14.8 14.5 14.8 21.5 13 25.8" stroke="#FFF7EB" stroke-width="3.4" stroke-linecap="round" />
      <path d="M21 11.2C22.4 15 22.4 21 21 24.8" stroke="#FFF7EB" stroke-width="2.8" stroke-linecap="round" />
      <circle cx="9.8" cy="16.2" r="2.2" fill="#2A1B12" />
      <circle cx="9.1" cy="15.4" r="0.8" fill="#FFF" />
      <circle cx="11.5" cy="19.5" r="1.4" fill="#FF6B81" opacity="0.7" />
    </template>

    <!-- 展館：圓潤玻璃水族館 -->
    <template v-else-if="name === 'hall'">
      <path d="M6 17C6 10.4 11.4 6 18 6C24.6 6 30 10.4 30 17V29H6V17Z" fill="#63D2FF" stroke="#164B73" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M11 29V20C11 16.5 14 14 18 14C22 14 25 16.5 25 20V29" fill="#B8F0FF" stroke="#164B73" stroke-width="1.8" />
      <rect x="4" y="28" width="28" height="3.5" rx="1.75" fill="#F6D365" stroke="#164B73" stroke-width="1.5" />
      <circle cx="18" cy="10.5" r="2.2" fill="#FFF" opacity="0.85" />
    </template>

    <!-- 商店：條紋遮雨棚小舖 -->
    <template v-else-if="name === 'shop'">
      <rect x="7" y="15" width="22" height="15" rx="3" fill="#FFF3D6" stroke="#6E3B16" stroke-width="1.8" />
      <path d="M5 15L8 8H28L31 15C31 17.2 29.2 19 27 19C25.2 19 23.8 17.8 23.4 16.2C22.8 17.8 21.4 19 19.6 19C17.8 19 16.4 17.8 16 16.2C15.6 17.8 14.2 19 12.4 19C10.6 19 9.2 17.8 8.8 16.2C8.4 17.8 7 19 5.5 19C5.2 19 5 17.2 5 15Z" fill="#FF6B81" stroke="#6E3B16" stroke-width="1.8" stroke-linejoin="round" />
      <rect x="14.5" y="21" width="7" height="9" rx="2" fill="#63C5FF" stroke="#6E3B16" stroke-width="1.6" />
    </template>

    <!-- 背包：粉紅可愛小書包 -->
    <template v-else-if="name === 'bag'">
      <path d="M13.5 10V8C13.5 6.3 15.5 5 18 5C20.5 5 22.5 6.3 22.5 8V10" stroke="#7A2844" stroke-width="2" stroke-linecap="round" />
      <rect x="7" y="10" width="22" height="21" rx="7" fill="#FF7EA5" stroke="#7A2844" stroke-width="1.8" />
      <rect x="11" y="19" width="14" height="8" rx="3.5" fill="#FFD1E0" stroke="#7A2844" stroke-width="1.6" />
      <circle cx="18" cy="15.5" r="2" fill="#FFE66D" stroke="#7A2844" stroke-width="1.4" />
    </template>

    <!-- 委託：愛心記事板 -->
    <template v-else-if="name === 'orders'">
      <rect x="7" y="7" width="22" height="24" rx="4" fill="#FFF8E7" stroke="#5E452A" stroke-width="1.8" />
      <rect x="13" y="4.5" width="10" height="5" rx="2.5" fill="#FFB347" stroke="#5E452A" stroke-width="1.6" />
      <path d="M12 15.5H24M12 20.5H24M12 25.5H19" stroke="#68A8E0" stroke-width="2.2" stroke-linecap="round" />
    </template>

    <!-- 圖鑑：海洋精裝書 -->
    <template v-else-if="name === 'book'">
      <path d="M6 10C6 8.3 7.3 7 9 7H17.5V28H9C7.3 28 6 29.3 6 31V10Z" fill="#7CE0FF" stroke="#1A4D70" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M30 10C30 8.3 28.7 7 27 7H18.5V28H27C28.7 28 30 29.3 30 31V10Z" fill="#B8F0FF" stroke="#1A4D70" stroke-width="1.8" stroke-linejoin="round" />
      <circle cx="12" cy="15" r="2.2" fill="#FF9F43" />
      <path d="M22 14H26M22 18.5H26" stroke="#1A4D70" stroke-width="1.8" stroke-linecap="round" />
    </template>

    <!-- 館務：閃亮皇冠 -->
    <template v-else-if="name === 'hub'">
      <path d="M6 26L8 12L14 17.5L18 9L22 17.5L28 12L30 26H6Z" fill="#FFD95A" stroke="#7A4E0B" stroke-width="1.8" stroke-linejoin="round" />
      <rect x="6" y="26" width="24" height="3.5" rx="1.75" fill="#FFB347" stroke="#7A4E0B" stroke-width="1.6" />
      <circle cx="18" cy="21" r="2.2" fill="#FF6B81" />
    </template>

    <!-- 拍照：Q 版拍立得相機 -->
    <template v-else-if="name === 'photo'">
      <rect x="5" y="11" width="26" height="19" rx="5" fill="#A7D8FF" stroke="#1D4B73" stroke-width="1.8" />
      <path d="M12 11L14 7.5H22L24 11" fill="#7BC0F7" stroke="#1D4B73" stroke-width="1.8" stroke-linejoin="round" />
      <circle cx="18" cy="20.5" r="5.5" fill="#FFF" stroke="#1D4B73" stroke-width="1.8" />
      <circle cx="18" cy="20.5" r="2.8" fill="#52B2FF" />
      <circle cx="26.5" cy="15.5" r="1.6" fill="#FF6B81" />
    </template>

    <!-- 存檔：可愛粉紫磁碟 -->
    <template v-else-if="name === 'save'">
      <path d="M7 9C7 7.3 8.3 6 10 6H24L29 11V27C29 28.7 27.7 30 26 30H10C8.3 30 7 28.7 7 27V9Z" fill="#B59CFF" stroke="#3F2B78" stroke-width="1.8" stroke-linejoin="round" />
      <rect x="12" y="6" width="11" height="8" rx="1.5" fill="#FFF" stroke="#3F2B78" stroke-width="1.5" />
      <rect x="11" y="19" width="14" height="11" rx="2" fill="#FFE6A7" stroke="#3F2B78" stroke-width="1.5" />
    </template>

    <!-- 音效開啟：可愛小喇叭 + 音波 -->
    <template v-else-if="name === 'soundOn'">
      <path d="M7 14.5H12.5L20 9V27L12.5 21.5H7C5.9 21.5 5 20.6 5 19.5V16.5C5 15.4 5.9 14.5 7 14.5Z" fill="#7BE3A5" stroke="#1A5C3B" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M24 14C25.8 15.5 25.8 20.5 24 22" stroke="#FFE66D" stroke-width="2.2" stroke-linecap="round" />
      <path d="M27.5 11C30.5 14 30.5 22 27.5 25" stroke="#FFE66D" stroke-width="2.2" stroke-linecap="round" />
    </template>

    <!-- 音效關閉 -->
    <template v-else-if="name === 'soundOff'">
      <path d="M7 14.5H12.5L20 9V27L12.5 21.5H7C5.9 21.5 5 20.6 5 19.5V16.5C5 15.4 5.9 14.5 7 14.5Z" fill="#B0C4D8" stroke="#3B4F63" stroke-width="1.8" stroke-linejoin="round" />
      <path d="M24 14.5L30 21.5M30 14.5L24 21.5" stroke="#FF6B81" stroke-width="2.4" stroke-linecap="round" />
    </template>

    <!-- 說明：可愛問號泡泡 -->
    <template v-else-if="name === 'help'">
      <circle cx="18" cy="18" r="12" fill="#82E3FF" stroke="#185073" stroke-width="1.8" />
      <path d="M14.5 14.5C14.5 12.2 16.1 11 18.2 11C20.3 11 21.8 12.2 21.8 14C21.8 15.6 20.4 16.4 19 17.2C18.2 17.7 18 18.3 18 19.5" stroke="#185073" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="18" cy="24" r="1.5" fill="#185073" />
    </template>

    <!-- 介面編輯：調色盤/方塊排版 -->
    <template v-else-if="name === 'layout'">
      <rect x="6" y="6" width="10" height="10" rx="3" fill="#FF9F89" stroke="#5A281E" stroke-width="1.7" />
      <rect x="20" y="6" width="10" height="10" rx="3" fill="#7CE0FF" stroke="#164B73" stroke-width="1.7" />
      <rect x="6" y="20" width="10" height="10" rx="3" fill="#FFE66D" stroke="#6E4E0B" stroke-width="1.7" />
      <rect x="20" y="20" width="10" height="10" rx="3" fill="#8EE8A5" stroke="#1B5C35" stroke-width="1.7" />
    </template>
  </svg>
</template>

<style scoped>
.cute-svg {
  display: block;
  flex-shrink: 0;
  filter: drop-shadow(0 2px 3px rgba(0, 12, 26, 0.32));
}
</style>

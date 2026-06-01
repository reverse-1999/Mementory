<template>
  <view class="memo-tabbar" :style="barStyle">
    <view
      v-for="(tab, idx) in tabs"
      :key="idx"
      class="memo-tabbar__item"
      @click="switchTab(idx)"
    >
      <text :style="getLabelStyle(idx)">{{ tab.text }}</text>
      <view v-if="tab.active" class="memo-tabbar__dot" :style="dotStyle"></view>
    </view>
  </view>
</template>

<script>
const THEMES = {
  default: { bg: '#FFFFFF', active: '#6366F1', inactive: '#9CA3AF', border: '#E5E7EB' },
  ink:      { bg: '#FAF7F2', active: '#4A4A4A', inactive: '#A0988E', border: '#D4C9BC' },
  vintage:  { bg: '#FEFBF0', active: '#B87333', inactive: '#B8A088', border: '#E8D5B7' },
  healing:  { bg: '#F8FDF9', active: '#6EE7B7', inactive: '#6EE7B7', border: '#A7F3D0' },
  lavender: { bg: '#FAF8FF', active: '#A78BFA', inactive: '#A094C4', border: '#DDD6FE' },
  sunset:   { bg: '#FFFCF8', active: '#FB923C', inactive: '#FDBA74', border: '#FED7AA' }
}

export default {
  data() {
    return {
      currentTheme: 'default',
      safeBottom: 0,
      tabs: [
        { path: '/pages/index/index', text: '笔记', active: false },
        { path: '/pages/todos/todos', text: '待办', active: false }
      ]
    }
  },
  computed: {
    t() { return THEMES[this.currentTheme] || THEMES.default },
    barStyle() {
      return {
        paddingBottom: this.safeBottom + 'px',
        background: this.t.bg,
        borderTopColor: this.t.border,
        fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Hiragino Sans GB',sans-serif"
      }
    },
    dotStyle() {
      return { background: this.t.active }
    }
  },
  created() {
    try {
      const sys = uni.getSystemInfoSync()
      this.safeBottom = (sys.safeAreaInsets && sys.safeAreaInsets.bottom) || 0
    } catch (e) {}
    this.syncTheme()
    this.updateActive()
  },
  mounted() {
    this._timer = setInterval(() => {
      this.syncTheme()
      this.updateActive()
    }, 400)
  },
  beforeDestroy() {
    if (this._timer) clearInterval(this._timer)
  },
  methods: {
    syncTheme() {
      const theme = uni.getStorageSync('memento_theme')
      if (theme && theme !== this.currentTheme) {
        this.currentTheme = theme
      }
    },
    switchTab(idx) {
      const tab = this.tabs[idx]
      if (tab) uni.switchTab({ url: tab.path })
    },
    updateActive() {
      const pages = getCurrentPages()
      if (pages.length) {
        const route = '/' + pages[pages.length - 1].route
        this.tabs.forEach(t => { t.active = t.path === route })
      }
    },
    getLabelStyle(idx) {
      const tab = this.tabs[idx]
      return {
        fontSize: '28rpx',
        fontWeight: tab.active ? '700' : '500',
        color: tab.active ? this.t.active : this.t.inactive,
        letterSpacing: '2rpx'
      }
    }
  }
}
</script>

<style>
.memo-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 80rpx;
  height: 100rpx;
  border-top: 1rpx solid;
  z-index: 9999;
}

.memo-tabbar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8rpx 0;
}
</style>

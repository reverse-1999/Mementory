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
var THEMES = {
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
      var sys = uni.getSystemInfoSync()
      this.safeBottom = (sys.safeAreaInsets && sys.safeAreaInsets.bottom) || 0
    } catch (e) {}
    this.syncTheme()
    this.updateActive()
  },
  mounted() {
    var self = this
    uni.$on('themeChanged', function() {
      self.syncTheme()
    })
  },
  beforeDestroy() {
    uni.$off('themeChanged')
  },
  methods: {
    syncTheme() {
      try {
        var raw = uni.getStorageSync('memento_theme')
        if (raw) {
          var theme = JSON.parse(raw)
          if (typeof theme === 'string' && theme !== this.currentTheme) {
            this.currentTheme = theme
          }
        }
      } catch (e) {}
    },
    switchTab(idx) {
      var tab = this.tabs[idx]
      if (tab) uni.switchTab({ url: tab.path })
    },
    updateActive() {
      var pages = getCurrentPages()
      if (pages.length) {
        var route = '/' + pages[pages.length - 1].route
        this.tabs.forEach(function(t) { t.active = t.path === route })
      }
    },
    getLabelStyle(idx) {
      var tab = this.tabs[idx]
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
  justify-content: space-around;
  padding-top: 8rpx;
  border-top: 1rpx solid;
  z-index: 200;
  backdrop-filter: blur(16px);
}

.memo-tabbar__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12rpx 32rpx;
  gap: 4rpx;
}

.memo-tabbar__dot {
  width: 36rpx;
  height: 6rpx;
  border-radius: 3rpx;
}
</style>

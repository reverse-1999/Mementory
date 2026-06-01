<template>
  <view class="top-menu" v-if="visible">
    <view class="top-menu__mask" @click="$emit('close')"></view>
    <view class="top-menu__panel" :style="{ top: menuTop + 'px' }">
      <view class="top-menu__item" @click="$emit('toggleView')">
        <text class="top-menu__icon">{{ viewMode === 'list' ? '▦' : '☰' }}</text>
        <text class="top-menu__label">切换至{{ viewMode === 'list' ? '宫格' : '列表' }}视图</text>
      </view>
      <view class="top-menu__item" @click="$emit('toggleBatch')">
        <text class="top-menu__icon">☑</text>
        <text class="top-menu__label">批量删除</text>
      </view>
      <view class="top-menu__divider"></view>
      <view class="top-menu__item" @click="$emit('changeSort')">
        <text class="top-menu__icon">⏱</text>
        <view class="top-menu__label-wrap">
          <text class="top-menu__label">排序方式</text>
          <text class="top-menu__sub">{{ sortBy === 'updatedAt' ? '编辑时间' : '创建时间' }}</text>
        </view>
      </view>
      <view class="top-menu__divider"></view>
      <view class="top-menu__item" @click="$emit('goSettings')">
        <text class="top-menu__icon">⚙</text>
        <text class="top-menu__label">设置</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'TopMenu',
  props: {
    visible: { type: Boolean, default: false },
    viewMode: { type: String, default: 'grid' },
    sortBy: { type: String, default: 'updatedAt' }
  },
  emits: ['close', 'toggleView', 'toggleBatch', 'changeSort', 'goSettings'],
  data() {
    return {
      menuTop: 56
    }
  },
  created() {
    try {
      const menuButton = uni.getMenuButtonBoundingClientRect()
      this.menuTop = menuButton.bottom + 8
    } catch (e) {}
  }
}
</script>

<style scoped>
.top-menu {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
}

.top-menu__mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.top-menu__panel {
  position: absolute;
  right: 24rpx;
  background: var(--memo-bg-secondary);
  border-radius: 16rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.12);
  padding: 8rpx 0;
  min-width: 300rpx;
  z-index: 1;
}

.top-menu__item {
  display: flex;
  align-items: center;
  padding: 22rpx 28rpx;
  transition: background 0.15s;
}

.top-menu__item:active {
  background: var(--memo-search-bg);
}

.top-menu__icon {
  font-size: 32rpx;
  margin-right: 18rpx;
  width: 40rpx;
  text-align: center;
}

.top-menu__label {
  font-size: 28rpx;
  color: var(--memo-text);
  flex: 1;
}

.top-menu__label-wrap {
  flex: 1;
}

.top-menu__sub {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  display: block;
  margin-top: 2rpx;
}

.top-menu__divider {
  height: 1rpx;
  background: var(--memo-border);
  margin: 4rpx 0;
}
</style>

<template>
  <view class="category-dropdown" v-if="visible">
    <view class="category-dropdown__mask" @click="$emit('close')"></view>
    <view class="category-dropdown__panel">
      <view class="category-dropdown__header">
        <text class="category-dropdown__header-title">笔记分类</text>
        <text class="category-dropdown__header-btn" @click="$emit('manage')">管理</text>
      </view>
      <scroll-view scroll-y class="category-dropdown__list">
        <view
          class="category-dropdown__item"
          :class="{ 'category-dropdown__item--active': currentId === 'all' }"
          @click="select('all')"
        >
          <text class="category-dropdown__icon">☰</text>
          <text class="category-dropdown__name">全部笔记</text>
          <text v-if="currentId === 'all'" class="category-dropdown__check">✔</text>
        </view>
        <view v-for="cat in categories" :key="cat.id">
          <view
            class="category-dropdown__item"
            :class="{
              'category-dropdown__item--active': currentId === cat.id,
              'category-dropdown__item--folder': cat.type === 'folder'
            }"
            @click="select(cat.id)"
          >
            <text class="category-dropdown__icon">{{ cat.icon }}</text>
            <text class="category-dropdown__name">{{ cat.name }}</text>
            <text v-if="cat.type === 'folder'" class="category-dropdown__arrow">›</text>
            <text v-if="currentId === cat.id && cat.type !== 'folder'" class="category-dropdown__check">✔</text>
          </view>
          <view v-if="cat.children && (cat.expanded || currentId === cat.id)" class="category-dropdown__children">
            <view
              v-for="child in cat.children"
              :key="child.id"
              class="category-dropdown__item category-dropdown__item--child"
              :class="{ 'category-dropdown__item--active': currentId === child.id }"
              @click="select(child.id)"
            >
              <text class="category-dropdown__icon">{{ child.icon }}</text>
              <text class="category-dropdown__name">{{ child.name }}</text>
              <text v-if="currentId === child.id" class="category-dropdown__check">✔</text>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'CategoryDropdown',
  props: {
    visible: { type: Boolean, default: false },
    categories: { type: Array, default: () => [] },
    currentId: { type: String, default: 'all' }
  },
  emits: ['close', 'select', 'manage'],
  methods: {
    select(id) {
      this.$emit('select', id)
      this.$emit('close')
    }
  }
}
</script>

<style scoped>
.category-dropdown {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
}

.category-dropdown__mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
}

.category-dropdown__panel {
  position: absolute;
  top: 120rpx;
  left: 24rpx;
  right: 24rpx;
  max-height: 600rpx;
  background: var(--memo-bg-secondary);
  border-radius: 20rpx;
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.12);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.category-dropdown__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24rpx 28rpx;
  border-bottom: 1rpx solid var(--memo-border);
}

.category-dropdown__header-title {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--memo-text);
}

.category-dropdown__header-btn {
  font-size: 26rpx;
  color: var(--memo-primary);
}

.category-dropdown__list {
  flex: 1;
  padding: 8rpx 0;
}

.category-dropdown__item {
  display: flex;
  align-items: center;
  padding: 22rpx 28rpx;
  transition: background 0.15s;
}

.category-dropdown__item:active {
  background: var(--memo-search-bg);
}

.category-dropdown__item--active {
  background: var(--memo-primary-light);
}

.category-dropdown__item--child {
  padding-left: 64rpx;
}

.category-dropdown__icon {
  font-size: 32rpx;
  margin-right: 18rpx;
}

.category-dropdown__name {
  flex: 1;
  font-size: 28rpx;
  color: var(--memo-text);
}

.category-dropdown__arrow {
  font-size: 36rpx;
  color: var(--memo-text-tertiary);
  font-weight: 300;
}

.category-dropdown__check {
  font-size: 28rpx;
  color: var(--memo-primary);
  font-weight: 700;
}

.category-dropdown__children {
  background: var(--memo-bg);
}
</style>

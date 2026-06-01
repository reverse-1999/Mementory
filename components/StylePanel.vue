<template>
  <view class="style-panel">
    <view class="style-panel__section">
      <text class="style-panel__label">文字样式</text>
      <view class="style-panel__row">
        <view class="style-panel__btn" :class="{ 'style-panel__btn--active': bold }" @click="$emit('apply', { type: 'bold' })">
          <text class="style-panel__btn-text style-panel__btn-text--bold">B</text>
        </view>
        <view class="style-panel__btn" :class="{ 'style-panel__btn--active': italic }" @click="$emit('apply', { type: 'italic' })">
          <text class="style-panel__btn-text style-panel__btn-text--italic">I</text>
        </view>
        <view class="style-panel__btn" :class="{ 'style-panel__btn--active': underline }" @click="$emit('apply', { type: 'underline' })">
          <text class="style-panel__btn-text style-panel__btn-text--underline">U</text>
        </view>
      </view>
    </view>

    <view class="style-panel__section">
      <text class="style-panel__label">对齐方式</text>
      <view class="style-panel__row">
        <view class="style-panel__btn" :class="{ 'style-panel__btn--active': align === 'left' }" @click="$emit('apply', { type: 'align', value: 'left' })">
          <text class="style-panel__btn-icon">▌▌▌</text>
        </view>
        <view class="style-panel__btn" :class="{ 'style-panel__btn--active': align === 'center' }" @click="$emit('apply', { type: 'align', value: 'center' })">
          <text class="style-panel__btn-icon">▌▌▌</text>
        </view>
        <view class="style-panel__btn" :class="{ 'style-panel__btn--active': align === 'right' }" @click="$emit('apply', { type: 'align', value: 'right' })">
          <text class="style-panel__btn-icon">▌▌▌</text>
        </view>
      </view>
    </view>

    <view class="style-panel__section">
      <text class="style-panel__label">字号: {{ fontSize }}rpx</text>
      <view class="style-panel__slider-wrap">
        <slider
          :value="fontSize"
          :min="24"
          :max="44"
          :step="2"
          activeColor="var(--memo-primary)"
          backgroundColor="var(--memo-search-bg)"
          block-size="24"
          @change="onSizeChange"
        />
      </view>
    </view>

    <view class="style-panel__section">
      <text class="style-panel__label">字体颜色</text>
      <view class="style-panel__colors">
        <view
          v-for="c in colors"
          :key="c"
          class="style-panel__color"
          :class="{ 'style-panel__color--active': fontColor === c }"
          :style="{ background: c }"
          @click="$emit('apply', { type: 'color', value: c })"
        ></view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'StylePanel',
  props: {
    bold: { type: Boolean, default: false },
    italic: { type: Boolean, default: false },
    underline: { type: Boolean, default: false },
    align: { type: String, default: 'left' },
    fontSize: { type: Number, default: 28 },
    fontColor: { type: String, default: '#1F2937' }
  },
  emits: ['apply', 'close'],
  data() {
    return {
      colors: ['#1F2937', '#6366F1', '#EF4444', '#F59E0B', '#10B981', '#EC4899', '#3B82F6', '#8B5CF6', '#FB923C']
    }
  },
  methods: {
    onSizeChange(e) {
      this.$emit('apply', { type: 'fontSize', value: e.detail.value })
    }
  }
}
</script>

<style scoped>
.style-panel {
  background: var(--memo-bg-secondary);
  padding: 20rpx 28rpx 32rpx;
  border-top: 1rpx solid var(--memo-border);
}

.style-panel__section {
  margin-bottom: 20rpx;
}

.style-panel__label {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
  display: block;
  margin-bottom: 12rpx;
}

.style-panel__row {
  display: flex;
  gap: 16rpx;
}

.style-panel__btn {
  width: 80rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12rpx;
  background: var(--memo-search-bg);
  transition: all 0.15s;
}

.style-panel__btn:active {
  opacity: 0.7;
}

.style-panel__btn--active {
  background: var(--memo-primary-light);
  border: 2rpx solid var(--memo-primary);
}

.style-panel__btn-text {
  font-size: 32rpx;
  color: var(--memo-text);
}

.style-panel__btn-text--bold {
  font-weight: 900;
}

.style-panel__btn-text--italic {
  font-style: italic;
  font-family: Georgia, serif;
}

.style-panel__btn-text--underline {
  text-decoration: underline;
}

.style-panel__btn-icon {
  font-size: 20rpx;
  color: var(--memo-text-secondary);
  letter-spacing: 2rpx;
}

.style-panel__slider-wrap {
  padding: 0 8rpx;
}

.style-panel__colors {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.style-panel__color {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  border: 3rpx solid transparent;
  transition: all 0.15s;
}

.style-panel__color:active {
  transform: scale(1.15);
}

.style-panel__color--active {
  border-color: var(--memo-text);
  box-shadow: 0 0 0 4rpx var(--memo-primary-light);
}
</style>

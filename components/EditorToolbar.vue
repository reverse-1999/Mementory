<template>
  <view class="md-toolbar">
    <view class="md-toolbar__icons">
      <view class="md-toolbar__icon" @click="$emit('insertImage')">
        <text class="md-toolbar__icon-symbol">🖼</text>
        <text class="md-toolbar__icon-label">图片</text>
      </view>
      <view class="md-toolbar__icon" @click="$emit('insertLink')">
        <text class="md-toolbar__icon-symbol">🔗</text>
        <text class="md-toolbar__icon-label">链接</text>
      </view>
      <view class="md-toolbar__icon" @click="$emit('insertBold')">
        <text class="md-toolbar__icon-symbol md-toolbar__icon-symbol--bold">B</text>
        <text class="md-toolbar__icon-label">加粗</text>
      </view>
      <view class="md-toolbar__icon" @click="$emit('insertCodeBlock')">
        <text class="md-toolbar__icon-symbol">{ }</text>
        <text class="md-toolbar__icon-label">代码块</text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  name: 'EditorToolbar',
  emits: ['insertImage', 'insertLink', 'insertBold', 'insertCodeBlock']
}
</script>

<style scoped>
.md-toolbar {
  background: var(--memo-bg-secondary);
  border-top: 1rpx solid var(--memo-border);
}

.md-toolbar__icons {
  display: flex;
  justify-content: space-around;
  padding: 16rpx 0;
}

.md-toolbar__icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  padding: 12rpx 36rpx;
  border-radius: 12rpx;
  transition: background 0.15s;
}

.md-toolbar__icon:active {
  background: var(--memo-search-bg);
}

.md-toolbar__icon-symbol {
  font-size: 36rpx;
  width: 48rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
  color: var(--memo-text);
}

.md-toolbar__icon-symbol--bold {
  font-weight: 900;
  font-size: 40rpx;
}

.md-toolbar__icon-label {
  font-size: 20rpx;
  color: var(--memo-text-tertiary);
}
</style>

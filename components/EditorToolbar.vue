<template>
  <view class="editor-toolbar">
    <view class="editor-toolbar__icons">
      <view class="editor-toolbar__icon" :class="{ 'editor-toolbar__icon--active': activePanel === 'style' }" @click="togglePanel('style')">
        <text class="editor-toolbar__icon-text">A</text>
        <text class="editor-toolbar__icon-label">样式</text>
      </view>
      <view class="editor-toolbar__icon" @click="$emit('insertImage')">
        <text class="editor-toolbar__icon-svg">◻</text>
        <text class="editor-toolbar__icon-label">图片</text>
      </view>
      <view class="editor-toolbar__icon" @click="$emit('insertLink')">
        <text class="editor-toolbar__icon-svg">↗</text>
        <text class="editor-toolbar__icon-label">链接</text>
      </view>
      <view class="editor-toolbar__icon" @click="$emit('insertAudio')">
        <text class="editor-toolbar__icon-svg">♪</text>
        <text class="editor-toolbar__icon-label">语音</text>
      </view>
    </view>
    <StylePanel
      v-if="activePanel === 'style'"
      @apply="$emit('applyStyle', $event)"
      @close="activePanel = ''"
    />
  </view>
</template>

<script>
import StylePanel from './StylePanel.vue'

export default {
  name: 'EditorToolbar',
  components: { StylePanel },
  emits: ['insertImage', 'insertLink', 'insertAudio', 'applyStyle'],
  data() {
    return {
      activePanel: ''
    }
  },
  methods: {
    togglePanel(name) {
      this.activePanel = this.activePanel === name ? '' : name
    }
  }
}
</script>

<style scoped>
.editor-toolbar {
  background: var(--memo-bg-secondary);
  border-top: 1rpx solid var(--memo-border);
}

.editor-toolbar__icons {
  display: flex;
  justify-content: space-around;
  padding: 16rpx 0;
}

.editor-toolbar__icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  padding: 12rpx 28rpx;
  border-radius: 12rpx;
  transition: background 0.15s;
}

.editor-toolbar__icon:active {
  background: var(--memo-search-bg);
}

.editor-toolbar__icon--active {
  background: var(--memo-primary-light);
}

.editor-toolbar__icon-text {
  font-size: 36rpx;
  font-weight: 700;
  color: var(--memo-text);
  width: 48rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
}

.editor-toolbar__icon-svg {
  font-size: 36rpx;
  width: 48rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
}

.editor-toolbar__icon-label {
  font-size: 20rpx;
  color: var(--memo-text-tertiary);
}
</style>

<template>
  <view
    class="note-card"
    :class="[viewMode === 'grid' ? 'note-card--grid' : 'note-card--list', { 'note-card--selected': selected }]"
    @click="$emit('click')"
    @longpress="$emit('longpress')"
  >
    <view v-if="batchMode" class="note-card__check" @click.stop="$emit('check')">
      <view class="note-card__check-box" :class="{ 'note-card__check-box--active': selected }">
        <text v-if="selected" class="note-card__check-icon">✔</text>
      </view>
    </view>
    <view class="note-card__body">
      <view class="note-card__header">
        <text class="note-card__title">{{ note.title || '无标题' }}</text>
        <view class="note-card__meta">
          <text class="note-card__time">{{ formatDate(note.createdAt, 'short') }}</text>
          <text class="note-card__time-sep">·</text>
          <text class="note-card__time">{{ getTimePeriodFromTimestamp(note.createdAt) }}</text>
        </view>
      </view>
      <text v-if="getContentPreview(note.content)" class="note-card__preview">
        {{ getContentPreview(note.content) }}
      </text>
      <view v-if="note.images && note.images.length" class="note-card__images">
        <image
          v-for="(img, idx) in note.images.slice(0, 3)"
          :key="idx"
          :src="img"
          mode="aspectFill"
          class="note-card__image-item"
          @click.stop="previewImages(idx)"
        ></image>
        <view v-if="note.images.length > 3" class="note-card__image-more">
          <text>+{{ note.images.length - 3 }}</text>
        </view>
      </view>
      <view v-if="note.audio" class="note-card__tags">
        <text class="note-card__tag">♪ 语音</text>
      </view>
    </view>
  </view>
</template>

<script>
import { formatDate, getTimePeriodFromTimestamp, getContentPreview } from '../utils/helpers'

export default {
  name: 'NoteCard',
  props: {
    note: { type: Object, required: true },
    viewMode: { type: String, default: 'grid' },
    batchMode: { type: Boolean, default: false },
    selected: { type: Boolean, default: false }
  },
  emits: ['click', 'longpress', 'check'],
  setup() {
    return { formatDate, getTimePeriodFromTimestamp, getContentPreview }
  },
  methods: {
    previewImages(idx) {
      uni.previewImage({
        urls: this.note.images,
        current: this.note.images[idx]
      })
    }
  }
}
</script>

<style scoped>
.note-card {
  background: var(--memo-card-bg);
  border-radius: var(--memo-card-radius);
  box-shadow: var(--memo-card-shadow);
  overflow: hidden;
  transition: all 0.25s ease;
}

.note-card--list {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 28rpx;
  margin-bottom: 16rpx;
}

.note-card--grid {
  padding: 20rpx;
}

.note-card--selected {
  box-shadow: 0 0 0 3rpx var(--memo-primary);
}

.note-card__check {
  margin-right: 20rpx;
  margin-top: 4rpx;
  flex-shrink: 0;
}

.note-card__check-box {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 3rpx solid var(--memo-border);
  display: flex;
  align-items: center;
  justify-content: center;
}

.note-card__check-box--active {
  background: var(--memo-primary);
  border-color: var(--memo-primary);
}

.note-card__check-icon {
  color: #fff;
  font-size: 24rpx;
  font-weight: 700;
}

.note-card__body {
  flex: 1;
  min-width: 0;
}

.note-card--grid .note-card__body {
  min-height: 100rpx;
}

.note-card__header {
  margin-bottom: 10rpx;
}

.note-card__title {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--memo-text);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-card__meta {
  display: flex;
  align-items: center;
  margin-top: 6rpx;
}

.note-card__time {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
}

.note-card__time-sep {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  margin: 0 8rpx;
}

.note-card__preview {
  font-size: 26rpx;
  color: var(--memo-text-secondary);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.note-card__images {
  display: flex;
  gap: 8rpx;
  margin-top: 12rpx;
}

.note-card__image-item {
  width: 140rpx;
  height: 140rpx;
  border-radius: 10rpx;
  flex-shrink: 0;
}

.note-card--grid .note-card__image-item {
  width: 120rpx;
  height: 120rpx;
}

.note-card__image-more {
  width: 140rpx;
  height: 140rpx;
  border-radius: 10rpx;
  background: var(--memo-search-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.note-card__image-more text {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
  font-weight: 600;
}

.note-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  margin-top: 12rpx;
}

.note-card__tag {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  background: var(--memo-search-bg);
  border-radius: 8rpx;
  padding: 4rpx 12rpx;
}
</style>

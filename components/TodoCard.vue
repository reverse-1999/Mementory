<template>
  <view
    class="todo-card"
    :class="[viewMode === 'grid' ? 'todo-card--grid' : 'todo-card--list', { 'todo-card--selected': selected }]"
    @click="$emit('click')"
    @longpress="$emit('longpress')"
  >
    <view v-if="batchMode" class="todo-card__check" @click.stop="$emit('check')">
      <view class="todo-card__check-box" :class="{ 'todo-card__check-box--active': selected }">
        <text v-if="selected" class="todo-card__check-icon">✔</text>
      </view>
    </view>
    <view class="todo-card__body">
      <view class="todo-card__header">
        <text class="todo-card__title" :class="{ 'todo-card__title--done': todo.doneAt }">
          {{ todo.title || '无标题' }}
        </text>
        <view class="todo-card__meta">
          <text class="todo-card__time">{{ formatDate(todo.createdAt, 'short') }}</text>
        </view>
      </view>
      <view v-if="todo.checklist && todo.checklist.length" class="todo-card__checklist">
        <view v-for="item in todo.checklist.slice(0, 3)" :key="item.id" class="todo-card__check-item">
          <view class="todo-card__check-dot" :class="{ 'todo-card__check-dot--done': item.checked }">
            <text v-if="item.checked">✔</text>
          </view>
          <text class="todo-card__check-text" :class="{ 'todo-card__check-text--done': item.checked }">
            {{ item.text }}
          </text>
        </view>
        <text v-if="todo.checklist.length > 3" class="todo-card__more">
          还有 {{ todo.checklist.length - 3 }} 项...
        </text>
      </view>
      <view v-if="progress" class="todo-card__progress-wrap">
        <view class="todo-card__progress-bar">
          <view class="todo-card__progress-fill" :style="{ width: (progress.done / progress.total * 100) + '%' }"></view>
        </view>
        <text class="todo-card__progress-text">{{ progress.done }}/{{ progress.total }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { formatDate } from '../utils/helpers'
import { todoActions } from '../store/todoStore'

export default {
  name: 'TodoCard',
  props: {
    todo: { type: Object, required: true },
    viewMode: { type: String, default: 'list' },
    batchMode: { type: Boolean, default: false },
    selected: { type: Boolean, default: false }
  },
  emits: ['click', 'longpress', 'check'],
  computed: {
    progress() {
      return todoActions.getProgress(this.todo.id)
    }
  },
  setup() {
    return { formatDate }
  }
}
</script>

<style scoped>
.todo-card {
  background: var(--memo-card-bg);
  border-radius: var(--memo-card-radius);
  box-shadow: var(--memo-card-shadow);
  overflow: hidden;
  transition: all 0.25s ease;
}

.todo-card--list {
  display: flex;
  align-items: flex-start;
  padding: 24rpx 28rpx;
  margin-bottom: 16rpx;
}

.todo-card--grid {
  padding: 24rpx;
}

.todo-card--selected {
  box-shadow: 0 0 0 3rpx var(--memo-primary);
}

.todo-card__check {
  margin-right: 20rpx;
  margin-top: 4rpx;
  flex-shrink: 0;
}

.todo-card__check-box {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 3rpx solid var(--memo-border);
  display: flex;
  align-items: center;
  justify-content: center;
}

.todo-card__check-box--active {
  background: var(--memo-primary);
  border-color: var(--memo-primary);
}

.todo-card__check-icon {
  color: #fff;
  font-size: 24rpx;
  font-weight: 700;
}

.todo-card__body {
  flex: 1;
  min-width: 0;
}

.todo-card--grid .todo-card__body {
  min-height: 120rpx;
}

.todo-card__header {
  margin-bottom: 10rpx;
}

.todo-card__title {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--memo-text);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.todo-card__title--done {
  text-decoration: line-through;
  color: var(--memo-text-tertiary);
}

.todo-card__meta {
  display: flex;
  align-items: center;
  margin-top: 6rpx;
}

.todo-card__time {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
}

.todo-card__checklist {
  margin-top: 12rpx;
}

.todo-card__check-item {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.todo-card__check-dot {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  border: 2rpx solid var(--memo-border);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12rpx;
  flex-shrink: 0;
  font-size: 18rpx;
  color: #fff;
}

.todo-card__check-dot--done {
  background: var(--memo-success);
  border-color: var(--memo-success);
}

.todo-card__check-text {
  font-size: 24rpx;
  color: var(--memo-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.todo-card__check-text--done {
  text-decoration: line-through;
  color: var(--memo-text-tertiary);
}

.todo-card__more {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
}

.todo-card__progress-wrap {
  display: flex;
  align-items: center;
  margin-top: 12rpx;
}

.todo-card__progress-bar {
  flex: 1;
  height: 8rpx;
  background: var(--memo-search-bg);
  border-radius: 4rpx;
  overflow: hidden;
  margin-right: 12rpx;
}

.todo-card__progress-fill {
  height: 100%;
  background: var(--memo-success);
  border-radius: 4rpx;
  transition: width 0.3s ease;
}

.todo-card__progress-text {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  flex-shrink: 0;
}
</style>

<template>
  <view class="settings" :class="'theme-' + currentTheme">
    <view class="settings__section">
      <view class="settings__section-title">皮肤主题</view>
      <view class="settings__theme-grid">
        <view
          v-for="theme in themes"
          :key="theme.id"
          class="settings__theme-card"
          :class="{ 'settings__theme-card--active': currentTheme === theme.id }"
          @click="switchTheme(theme.id)"
        >
          <view class="settings__theme-preview" :style="{ background: theme.preview }">
            <text class="settings__theme-icon">{{ theme.icon }}</text>
          </view>
          <text class="settings__theme-name">{{ theme.name }}</text>
          <text v-if="currentTheme === theme.id" class="settings__theme-check">✔</text>
        </view>
      </view>
    </view>

    <view class="settings__section">
      <view class="settings__section-title">笔记分类管理</view>
      <view v-for="cat in flatNoteCategories" :key="cat.id" class="settings__item">
        <view class="settings__item-left">
          <text class="settings__item-icon">{{ cat.icon }}</text>
          <text class="settings__item-name">{{ cat.name }}</text>
        </view>
        <view class="settings__item-right" v-if="!cat.special">
          <text class="settings__item-delete" @click="deleteNoteCategory(cat)">删除</text>
        </view>
      </view>
      <view class="settings__add-btn" @click="addNoteCategory">
        <text class="settings__add-icon">+</text>
        <text class="settings__add-text">添加笔记分类</text>
      </view>
    </view>

    <view class="settings__section">
      <view class="settings__section-title">待办分类管理</view>
      <view v-for="cat in flatTodoCategories" :key="cat.id" class="settings__item">
        <view class="settings__item-left">
          <text class="settings__item-icon">{{ cat.icon }}</text>
          <text class="settings__item-name">{{ cat.name }}</text>
        </view>
        <view class="settings__item-right" v-if="!cat.special">
          <text class="settings__item-delete" @click="deleteTodoCategory(cat)">删除</text>
        </view>
      </view>
      <view class="settings__add-btn" @click="addTodoCategory">
        <text class="settings__add-icon">+</text>
        <text class="settings__add-text">添加待办分类</text>
      </view>
    </view>

    <view class="settings__section">
      <view class="settings__section-title">其他</view>
      <view class="settings__item" @click="clearAllData">
        <view class="settings__item-left">
          <text class="settings__item-icon">⌫</text>
          <text class="settings__item-name">清空所有数据</text>
        </view>
        <text class="settings__item-arrow">›</text>
      </view>
      <view class="settings__item">
        <view class="settings__item-left">
          <text class="settings__item-icon">ⓘ</text>
          <text class="settings__item-name">版本</text>
        </view>
        <text class="settings__item-value">1.0.0</text>
      </view>
    </view>
  </view>
</template>

<script>
import { noteState, noteActions } from '../../store/noteStore'
import { todoState, todoActions } from '../../store/todoStore'
import { themeState, themeActions, THEMES } from '../../store/themeStore'
import { remove, KEYS } from '../../utils/storage'

export default {
  data() {
    return {
      themes: THEMES,
      currentTheme: themeState.current
    }
  },
  computed: {
    flatNoteCategories() {
      const result = []
      noteState.categories.forEach(cat => {
        result.push(cat)
        if (cat.children) {
          cat.children.forEach(child => result.push(child))
        }
      })
      return result
    },
    flatTodoCategories() {
      const result = []
      todoState.categories.forEach(cat => {
        result.push(cat)
        if (cat.children) {
          cat.children.forEach(child => result.push(child))
        }
      })
      return result
    }
  },
  methods: {
    switchTheme(themeId) {
      this.currentTheme = themeId
      themeActions.setTheme(themeId)
      uni.showToast({ title: '主题已切换', icon: 'none' })
    },

    addNoteCategory() {
      var self = this
      uni.showModal({
        title: '添加分类',
        editable: true,
        placeholderText: '请输入分类名称（最多10个字）',
        success: (res) => {
          if (res.confirm && res.content && res.content.trim()) {
            var name = res.content.trim()
            if (name.length > 10) {
              uni.showToast({ title: '分类名称不能超过10个字', icon: 'none' })
              return
            }
            var exists = self.flatNoteCategories.some(function(c) { return c.name === name })
            if (exists) {
              uni.showToast({ title: '分类名称已存在', icon: 'none' })
              return
            }
            noteActions.addCategory(null, name, '◻', '#6366F1')
            uni.showToast({ title: '分类已添加', icon: 'none' })
          }
        }
      })
    },

    addTodoCategory() {
      var self = this
      uni.showModal({
        title: '添加分类',
        editable: true,
        placeholderText: '请输入分类名称（最多10个字）',
        success: (res) => {
          if (res.confirm && res.content && res.content.trim()) {
            var name = res.content.trim()
            if (name.length > 10) {
              uni.showToast({ title: '分类名称不能超过10个字', icon: 'none' })
              return
            }
            var exists = self.flatTodoCategories.some(function(c) { return c.name === name })
            if (exists) {
              uni.showToast({ title: '分类名称已存在', icon: 'none' })
              return
            }
            todoActions.addCategory(null, name, '☰', '#6366F1')
            uni.showToast({ title: '分类已添加', icon: 'none' })
          }
        }
      })
    },

    deleteNoteCategory(cat) {
      uni.showModal({
        title: '删除分类',
        content: `确定删除"${cat.name}"？该分类下的笔记将移至未分类。`,
        success: (res) => {
          if (res.confirm) {
            noteActions.removeCategory(cat.id)
            uni.showToast({ title: '已删除', icon: 'none' })
          }
        }
      })
    },

    deleteTodoCategory(cat) {
      uni.showModal({
        title: '删除分类',
        content: `确定删除"${cat.name}"？该分类下的待办将移至未分类。`,
        success: (res) => {
          if (res.confirm) {
            todoActions.removeCategory(cat.id)
            uni.showToast({ title: '已删除', icon: 'none' })
          }
        }
      })
    },

    clearAllData() {
      uni.showModal({
        title: '清空数据',
        content: '确定清空所有笔记、待办和分类数据？此操作不可恢复。',
        success: (res) => {
          if (res.confirm) {
            remove(KEYS.NOTES)
            remove(KEYS.TODOS)
            remove(KEYS.CATEGORIES)
            remove(KEYS.TODO_CATEGORIES)
            noteState.notes = []
            todoState.todos = []
            noteState.categories = []
            todoState.categories = []
            uni.showToast({ title: '已清空', icon: 'none' })
          }
        }
      })
    },

  }
}
</script>

<style scoped>
.settings {
  min-height: 100vh;
  background: var(--memo-bg);
  padding: 16rpx 0 80rpx;
}

.settings__section {
  margin-bottom: 32rpx;
}

.settings__section-title {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
  padding: 16rpx 28rpx 12rpx;
  text-transform: uppercase;
  letter-spacing: 2rpx;
}

.settings__theme-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  padding: 0 28rpx;
}

.settings__theme-card {
  width: calc(33.33% - 14rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 8rpx;
  border-radius: 16rpx;
  background: var(--memo-card-bg);
  box-shadow: var(--memo-card-shadow);
  position: relative;
  transition: all 0.2s;
}

.settings__theme-card:active {
  opacity: 0.8;
}

.settings__theme-card--active {
  box-shadow: 0 0 0 3rpx var(--memo-primary);
}

.settings__theme-preview {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10rpx;
}

.settings__theme-icon {
  font-size: 36rpx;
}

.settings__theme-name {
  font-size: 24rpx;
  color: var(--memo-text);
  font-weight: 500;
}

.settings__theme-check {
  position: absolute;
  top: 8rpx;
  right: 12rpx;
  font-size: 24rpx;
  color: var(--memo-primary);
  font-weight: 700;
}

.settings__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22rpx 28rpx;
  background: var(--memo-card-bg);
  border-bottom: 1rpx solid var(--memo-divider);
}

.settings__item-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.settings__item-icon {
  font-size: 32rpx;
}

.settings__item-name {
  font-size: 28rpx;
  color: var(--memo-text);
}

.settings__item-right {
  display: flex;
  align-items: center;
}

.settings__item-delete {
  font-size: 24rpx;
  color: var(--memo-danger);
  padding: 6rpx 16rpx;
  background: var(--memo-danger-bg);
  border-radius: 12rpx;
}

.settings__item-arrow {
  font-size: 36rpx;
  color: var(--memo-text-tertiary);
  font-weight: 300;
}

.settings__item-value {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
}

.settings__add-btn {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 20rpx 28rpx;
  border-bottom: 1rpx solid var(--memo-divider);
}

.settings__add-icon {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: var(--memo-primary-light);
  color: var(--memo-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 300;
  line-height: 1;
}

.settings__add-text {
  font-size: 26rpx;
  color: var(--memo-primary);
}
</style>

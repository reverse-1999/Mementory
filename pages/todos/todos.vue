<template>
  <view class="todos-page" :class="'theme-' + currentTheme" :style="{ paddingTop: safeTop + 'px' }">
    <view class="todos-page__header">
      <view class="todos-page__brand-wrap">
        <text class="todos-page__brand">Mementory</text>
        <text class="todos-page__brand-line"></text>
      </view>
      <view class="todos-page__title-row">
        <view class="todos-page__title-left" @click="showCategory = true">
          <text class="todos-page__title">{{ categoryName }}</text>
          <text class="todos-page__title-arrow">▾</text>
        </view>
        <text class="todos-page__count">{{ todoCount }} 条待办</text>
        <view class="todos-page__menu-btn" @click="showMenu = true">
          <text class="todos-page__menu-dots">⋮⋮</text>
        </view>
      </view>
      <view class="todos-page__search-wrap">
        <view class="todos-page__search-box" @click="goSearch">
          <text class="todos-page__search-icon">◎</text>
          <text class="todos-page__search-placeholder">搜索待办</text>
        </view>
      </view>
    </view>

    <view v-if="todoState.isBatchMode" class="todos-page__batch-bar">
      <text class="todos-page__batch-count">已选 {{ todoState.selectedIds.length }} 项</text>
      <view class="todos-page__batch-actions">
        <text class="todos-page__batch-btn" @click="batchDelete">删除</text>
        <text class="todos-page__batch-btn" @click="batchMoveCategory">移动分类</text>
        <text class="todos-page__batch-btn" @click="todoState.isBatchMode = false">取消</text>
      </view>
    </view>

    <scroll-view
      scroll-y
      class="todos-page__scroll"
      @refresherrefresh="onRefresh"
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
    >
      <view class="todos-page__content">
        <view v-if="filteredTodos.length === 0" class="todos-page__empty">
        <text class="todos-page__empty-icon">☑</text>
        <text class="todos-page__empty-text">暂无待办</text>
        <text class="todos-page__empty-sub">点击右下角 + 创建第一条待办吧</text>
      </view>

      <view v-else :class="todoState.viewMode === 'grid' ? 'todos-page__grid' : 'todos-page__list'">
        <view v-for="todo in filteredTodos" :key="todo.id" :class="todoState.viewMode === 'grid' ? 'todos-page__grid-item' : ''">
          <TodoCard
            :todo="todo"
            :viewMode="todoState.viewMode"
            :batchMode="todoState.isBatchMode"
            :selected="todoState.selectedIds.includes(todo.id)"
            @click="goDetail(todo)"
            @longpress="onLongPress(todo)"
            @check="todoActions.toggleBatchSelect(todo.id)"
            @toggleCheck="toggleTodoItem"
          />
        </view>
      </view>

      </view>

      <view class="todos-page__bottom-safe"></view>
    </scroll-view>

    <FloatingButton @click="goCreate" />

    <view class="memo-tabbar">
      <view class="memo-tabbar__item" @click="goHome">
        <text class="memo-tabbar__label">笔记</text>
      </view>
      <view class="memo-tabbar__item" @click="stayHere">
        <text class="memo-tabbar__label memo-tabbar__label--active">待办</text>
      </view>
    </view>

    <CategoryDropdown
      :visible="showCategory"
      :categories="todoState.categories"
      :currentId="todoState.currentCategoryId"
      @close="showCategory = false"
      @select="onCategorySelect"
    />

    <TopMenu
      :visible="showMenu"
      :viewMode="todoState.viewMode"
      :sortBy="todoState.sortBy"
      @close="showMenu = false"
      @toggleView="toggleView"
      @toggleBatch="toggleBatch"
      @changeSort="changeSort"
      @goSettings="goSettings"
    />
  </view>
</template>

<script>
import { todoState, todoActions } from '../../store/todoStore'
import { themeActions } from '../../store/themeStore'
import TodoCard from '../../components/TodoCard.vue'
import CategoryDropdown from '../../components/CategoryDropdown.vue'
import TopMenu from '../../components/TopMenu.vue'
import FloatingButton from '../../components/FloatingButton.vue'

export default {
  components: { TodoCard, CategoryDropdown, TopMenu, FloatingButton },
  setup() {
    return { todoState, todoActions }
  },
  data() {
    return {
      showCategory: false,
      showMenu: false,
      refreshing: false,
      statusBarHeight: 20,
      safeTop: 64,
      currentTheme: 'default'
    }
  },
  computed: {
    filteredTodos() {
      return todoActions.getFilteredTodos()
    },
    todoCount() {
      return todoActions.getTodoCount()
    },
    categoryName() {
      return todoActions.getCurrentCategoryName()
    }
  },
  onLoad() {
    try {
      const winInfo = uni.getWindowInfo()
      this.statusBarHeight = winInfo.statusBarHeight || 20
    } catch (e) {
      const sysInfo = uni.getSystemInfoSync()
      this.statusBarHeight = sysInfo.statusBarHeight || 20
    }
    try {
      const menuInfo = uni.getMenuButtonBoundingClientRect()
      this.safeTop = this.statusBarHeight + 10
    } catch (e) {
      this.safeTop = this.statusBarHeight + 10
    }
  },
  onShow() {
    this.currentTheme = themeActions.getCurrent()
    uni.hideTabBar()
    todoActions.cleanupTrash()
  },
  methods: {
    goCreate() {
      uni.navigateTo({ url: '/pages/editor/editor?type=todo' })
    },

    goDetail(todo) {
      if (todoState.isBatchMode) {
        todoActions.toggleBatchSelect(todo.id)
        return
      }
      uni.navigateTo({ url: '/pages/editor/editor?type=todo&id=' + todo.id })
    },

    goSearch() {
      uni.navigateTo({ url: '/pages/search/search?source=todos' })
    },

    onCategorySelect(id) {
      todoActions.setCurrentCategory(id)
    },

    toggleTodoItem(todoId, itemIdx) {
      const todo = todoState.todos.find(t => t.id === todoId)
      if (todo && todo.checklist && todo.checklist[itemIdx]) {
        todo.checklist[itemIdx].checked = !todo.checklist[itemIdx].checked
        todoActions.update(todoId, { checklist: todo.checklist.map(c => ({ ...c })) })
      }
    },

    onLongPress(todo) {
      uni.showActionSheet({
        itemList: ['收藏', '移动到分类', '删除', '取消'],
        success: (res) => {
          if (res.tapIndex === 0) {
            todoActions.toggleFavorite(todo.id)
            uni.showToast({ title: todo.isFavorite ? '已收藏' : '已取消收藏', icon: 'none' })
          } else if (res.tapIndex === 1) {
            this.moveToCategory(todo)
          } else if (res.tapIndex === 2) {
            uni.showModal({
              title: '删除待办',
              content: '删除后将移至最近删除，可保留30天',
              success: (r) => {
                if (r.confirm) {
                  todoActions.remove(todo.id)
                  uni.showToast({ title: '已移至最近删除', icon: 'none' })
                }
              }
            })
          }
        }
      })
    },

    moveToCategory(todo) {
      const flatCategories = todoState.categories.filter(c => c.type !== 'folder').map(c => c.name)
      uni.showActionSheet({
        itemList: flatCategories,
        success: (res) => {
          const targetCat = todoState.categories.filter(c => c.type !== 'folder')[res.tapIndex]
          if (targetCat) {
            todoActions.update(todo.id, { categoryId: targetCat.id })
            uni.showToast({ title: '已移动', icon: 'none' })
          }
        }
      })
    },

    toggleView() {
      todoActions.setViewMode(todoState.viewMode === 'grid' ? 'list' : 'grid')
      uni.showToast({ title: todoState.viewMode === 'grid' ? '宫格视图' : '列表视图', icon: 'none' })
      this.showMenu = false
    },

    toggleBatch() {
      todoState.isBatchMode = !todoState.isBatchMode
      if (!todoState.isBatchMode) todoState.selectedIds = []
      this.showMenu = false
    },

    changeSort() {
      todoActions.setSortBy(todoState.sortBy === 'updatedAt' ? 'createdAt' : 'updatedAt')
      uni.showToast({ title: todoState.sortBy === 'updatedAt' ? '按编辑时间排序' : '按创建时间排序', icon: 'none' })
      this.showMenu = false
    },

    batchDelete() {
      if (todoState.selectedIds.length === 0) return
      uni.showModal({
        title: '批量删除',
        content: '确定删除 ' + todoState.selectedIds.length + ' 条待办？',
        success: (r) => {
          if (r.confirm) {
            todoActions.batchDelete(todoState.selectedIds)
            uni.showToast({ title: '已移至最近删除', icon: 'none' })
          }
        }
      })
    },

    batchMoveCategory() {
      const cats = todoState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites')
      const catNames = cats.map(c => c.name)
      uni.showActionSheet({
        itemList: catNames,
        success: (res) => {
          const targetCat = cats[res.tapIndex]
          if (targetCat) {
            todoActions.batchMoveCategory([...todoState.selectedIds], targetCat.id)
            uni.showToast({ title: '已移动', icon: 'none' })
          }
        }
      })
    },

    goSettings() {
      this.showMenu = false
      uni.navigateTo({ url: '/pages/settings/settings' })
    },

    onRefresh() {
      this.refreshing = true
      setTimeout(() => { this.refreshing = false }, 600)
    },

    stayHere() {},
    goHome() {
      uni.switchTab({ url: '/pages/index/index' })
    }
  }
}
</script>

<style scoped>
.todos-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--memo-bg);
}

.todos-page__header {
  padding: 0 28rpx;
  flex-shrink: 0;
}

.todos-page__brand-wrap {
  padding-top: 8rpx;
  padding-bottom: 4rpx;
}

.todos-page__brand {
  font-size: 64rpx;
  font-weight: 900;
  color: var(--memo-primary);
  line-height: 1.1;
  display: block;
}

.todos-page__brand-line {
  display: block;
  width: 120rpx;
  height: 6rpx;
  border-radius: 3rpx;
  background: linear-gradient(135deg, var(--memo-primary), var(--memo-accent));
  margin-top: 8rpx;
}

.todos-page__title-row {
  display: flex;
  align-items: center;
  padding-top: 12rpx;
}

.todos-page__title-left {
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.todos-page__title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--memo-text);
}

.todos-page__title-arrow {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
  margin-top: 4rpx;
}

.todos-page__count {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
  margin-left: 14rpx;
  margin-top: 6rpx;
}

.todos-page__menu-btn {
  margin-left: auto;
  padding: 8rpx 12rpx;
}

.todos-page__menu-dots {
  font-size: 32rpx;
  color: var(--memo-text-secondary);
  letter-spacing: -4rpx;
  font-weight: 700;
}

.todos-page__search-wrap {
  padding: 12rpx 0 6rpx;
}

.todos-page__search-box {
  display: flex;
  align-items: center;
  background: var(--memo-search-bg);
  border-radius: 20rpx;
  padding: 16rpx 24rpx;
}

.todos-page__search-icon {
  font-size: 28rpx;
  margin-right: 16rpx;
}

.todos-page__search-placeholder {
  font-size: 28rpx;
  color: var(--memo-text-tertiary);
}

.todos-page__batch-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 28rpx;
  background: var(--memo-primary-light);
  flex-shrink: 0;
}

.todos-page__batch-count {
  font-size: 26rpx;
  color: var(--memo-primary);
  font-weight: 500;
}

.todos-page__batch-actions {
  display: flex;
  gap: 24rpx;
}

.todos-page__batch-btn {
  font-size: 26rpx;
  color: var(--memo-primary);
}

.todos-page__scroll {
  flex: 1;
}

.todos-page__content {
  padding: 8rpx 28rpx 0;
}

.todos-page__list {
  display: flex;
  flex-direction: column;
}

.todos-page__grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.todos-page__grid-item {
  width: calc(50% - 8rpx);
}

.todos-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 120rpx;
}

.todos-page__empty-icon {
  font-size: 80rpx;
  margin-bottom: 24rpx;
}

.todos-page__empty-text {
  font-size: 32rpx;
  color: var(--memo-text-secondary);
  margin-bottom: 8rpx;
}

.todos-page__empty-sub {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
}

.todos-page__bottom-safe {
  height: 120rpx;
}

.memo-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 100rpx;
  height: 100rpx;
  padding-bottom: env(safe-area-inset-bottom);
  background: var(--memo-bg-secondary);
  border-top: 1rpx solid var(--memo-border);
  z-index: 9999;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
}

.memo-tabbar__item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12rpx 32rpx;
}

.memo-tabbar__label {
  font-size: 32rpx;
  font-weight: 500;
  color: var(--memo-text-tertiary);
}

.memo-tabbar__label--active {
  font-size: 36rpx;
  font-weight: 800;
  color: var(--memo-primary);
}
</style>

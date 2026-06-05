<template>
  <view class="notes-page" :class="'theme-' + currentTheme" :style="{ paddingTop: safeTop + 'px' }">
    <view class="notes-page__header">
      <view class="notes-page__brand-wrap">
        <text class="notes-page__brand">Mementory</text>
        <text class="notes-page__brand-line"></text>
      </view>
      <view class="notes-page__title-row">
        <view class="notes-page__title-left" @click="showCategory = true">
          <text class="notes-page__title">{{ categoryName }}</text>
          <text class="notes-page__title-arrow">▾</text>
        </view>
        <text class="notes-page__count">{{ noteCount }} 条笔记</text>
        <view class="notes-page__menu-btn" @click="showMenu = true">
          <text class="notes-page__menu-dots">⋮⋮</text>
        </view>
      </view>
      <view class="notes-page__search-wrap">
        <view class="notes-page__search-box" @click="goSearch">
          <text class="notes-page__search-icon">◎</text>
          <text class="notes-page__search-placeholder">搜索笔记</text>
        </view>
      </view>
    </view>

    <view v-if="noteState.isBatchMode" class="notes-page__batch-bar">
      <text class="notes-page__batch-count">已选 {{ noteState.selectedIds.length }} 项</text>
      <view class="notes-page__batch-actions">
        <text class="notes-page__batch-btn" @click="batchDelete">删除</text>
        <text class="notes-page__batch-btn" @click="batchMoveCategory">移动分类</text>
        <text class="notes-page__batch-btn" @click="cancelBatch">取消</text>
      </view>
    </view>

    <scroll-view
      scroll-y
      class="notes-page__scroll"
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <view class="notes-page__content">
        <view v-if="filteredNotes.length === 0" class="notes-page__empty">
        <text class="notes-page__empty-icon">✐</text>
        <text class="notes-page__empty-text">暂无笔记</text>
        <text class="notes-page__empty-sub">点击右下角 + 创建第一条笔记吧</text>
      </view>

      <view v-else-if="noteState.viewMode === 'grid'" class="notes-page__grid">
        <view v-for="(pair, pidx) in notePairs" :key="'row-' + pidx" class="notes-page__grid-row">
          <view v-for="note in pair" :key="note.id" class="notes-page__grid-item">
            <NoteCard
              :note="note"
              viewMode="grid"
              :batchMode="noteState.isBatchMode"
              :selected="noteState.selectedIds.includes(note.id)"
              @click="goDetail(note)"
              @longpress="onLongPress(note)"
              @check="noteActions.toggleBatchSelect(note.id)"
            />
          </view>
        </view>
      </view>

      <view v-else-if="noteState.viewMode === 'list'" class="notes-page__list">
        <view v-for="note in filteredNotes" :key="note.id">
          <NoteCard
            :note="note"
            viewMode="list"
            :batchMode="noteState.isBatchMode"
            :selected="noteState.selectedIds.includes(note.id)"
            @click="goDetail(note)"
            @longpress="onLongPress(note)"
            @check="noteActions.toggleBatchSelect(note.id)"
          />
        </view>
      </view>

      </view>

      <view class="notes-page__bottom-safe"></view>
    </scroll-view>

    <FloatingButton @click="goCreate" />

    <CategoryDropdown
      :visible="showCategory"
      :categories="noteState.categories"
      :currentId="noteState.currentCategoryId"
      @close="showCategory = false"
      @select="onCategorySelect"
    />

    <TopMenu
      :visible="showMenu"
      :viewMode="noteState.viewMode"
      :sortBy="noteState.sortBy"
      @close="showMenu = false"
      @toggleView="toggleView"
      @toggleBatch="toggleBatch"
      @changeSort="changeSort"
      @goSettings="goSettings"
    />
  </view>
</template>

<script>
import { noteState, noteActions } from '../../store/noteStore'
import { themeActions } from '../../store/themeStore'
import NoteCard from '../../components/NoteCard.vue'
import CategoryDropdown from '../../components/CategoryDropdown.vue'
import TopMenu from '../../components/TopMenu.vue'
import FloatingButton from '../../components/FloatingButton.vue'

export default {
  components: { NoteCard, CategoryDropdown, TopMenu, FloatingButton },
  setup() {
    return { noteState, noteActions }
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
    filteredNotes() {
      return noteActions.getFilteredNotes()
    },
    noteCount() {
      return noteActions.getNoteCount()
    },
    categoryName() {
      return noteActions.getCurrentCategoryName()
    },
    notePairs() {
      var notes = this.filteredNotes
      var pairs = []
      for (var i = 0; i < notes.length; i += 2) {
        pairs.push(notes.slice(i, i + 2))
      }
      return pairs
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
    noteActions.cleanupTrash()
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  },
  onShareAppMessage() {
    return {
      title: 'Mementory - 轻量级 Markdown 笔记与待办管理',
      path: '/pages/index/index'
    }
  },
  onShareTimeline() {
    return {
      title: 'Mementory - 轻量级 Markdown 笔记小程序',
      query: ''
    }
  },
  methods: {
    goCreate() {
      uni.navigateTo({ url: '/pages/editor/editor?type=note' })
    },

    goDetail(note) {
      if (noteState.isBatchMode) {
        noteActions.toggleBatchSelect(note.id)
        return
      }
      uni.navigateTo({ url: '/pages/editor/editor?type=note&id=' + note.id })
    },

    goSearch() {
      uni.navigateTo({ url: '/pages/search/search?source=notes' })
    },

    onCategorySelect(id) {
      noteActions.setCurrentCategory(id)
    },

    onLongPress(note) {
      uni.showActionSheet({
        itemList: ['收藏', '移动到分类', '删除', '取消'],
        success: (res) => {
          if (res.tapIndex === 0) {
            noteActions.toggleFavorite(note.id)
            uni.showToast({ title: note.isFavorite ? '已收藏' : '已取消收藏', icon: 'none' })
          } else if (res.tapIndex === 1) {
            this.moveToCategory(note)
          } else if (res.tapIndex === 2) {
            uni.showModal({
              title: '删除笔记',
              content: '删除后将移至最近删除，可保留30天',
              success: (r) => {
                if (r.confirm) {
                  noteActions.remove(note.id)
                  uni.showToast({ title: '已移至最近删除', icon: 'none' })
                }
              }
            })
          }
        }
      })
    },

    moveToCategory(note) {
      var flatCategories = []
      var flatCatList = []
      noteState.categories.forEach(function(cat) {
        if (cat.special !== 'trash' && cat.special !== 'favorites') {
          flatCategories.push(cat.name)
          flatCatList.push(cat)
          if (cat.children) {
            cat.children.forEach(function(child) {
              flatCategories.push(child.name)
              flatCatList.push(child)
            })
          }
        }
      })
      uni.showActionSheet({
        itemList: flatCategories,
        success: function(res) {
          var targetCat = flatCatList[res.tapIndex]
          if (targetCat) {
            noteActions.update(note.id, { categoryId: targetCat.id })
            uni.showToast({ title: '已移动', icon: 'none' })
          }
        }
      })
    },

    toggleView() {
      noteActions.setViewMode(noteState.viewMode === 'grid' ? 'list' : 'grid')
      uni.showToast({ title: noteState.viewMode === 'grid' ? '宫格视图' : '列表视图', icon: 'none' })
      this.showMenu = false
    },

    toggleBatch() {
      noteState.isBatchMode = !noteState.isBatchMode
      if (!noteState.isBatchMode) noteState.selectedIds = []
      this.showMenu = false
    },

    changeSort() {
      noteActions.setSortBy(noteState.sortBy === 'updatedAt' ? 'createdAt' : 'updatedAt')
      uni.showToast({ title: noteState.sortBy === 'updatedAt' ? '按编辑时间排序' : '按创建时间排序', icon: 'none' })
      this.showMenu = false
    },

    cancelBatch() {
      noteState.isBatchMode = false
      noteState.selectedIds = []
    },

    batchDelete() {
      if (noteState.selectedIds.length === 0) return
      uni.showModal({
        title: '批量删除',
        content: '确定删除 ' + noteState.selectedIds.length + ' 条笔记？',
        success: (r) => {
          if (r.confirm) {
            noteActions.batchDelete(noteState.selectedIds)
            uni.showToast({ title: '已移至最近删除', icon: 'none' })
          }
        }
      })
    },

    batchMoveCategory() {
      var flatCategories = noteState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites').map(c => c.name)
      uni.showActionSheet({
        itemList: flatCategories,
        success: (res) => {
          const cats = noteState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites')
          const targetCat = cats[res.tapIndex]
          if (targetCat) {
            noteActions.batchMoveCategory([...noteState.selectedIds], targetCat.id)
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
      setTimeout(() => {
        this.refreshing = false
      }, 600)
    }
  }
}
</script>

<style scoped>
.notes-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--memo-bg);
}

.notes-page__header {
  padding: 0 28rpx;
  flex-shrink: 0;
}

.notes-page__brand-wrap {
  padding-top: 8rpx;
  padding-bottom: 4rpx;
}

.notes-page__brand {
  font-size: 64rpx;
  font-weight: 900;
  color: var(--memo-primary);
  line-height: 1.1;
  display: block;
}

.notes-page__brand-line {
  display: block;
  width: 120rpx;
  height: 6rpx;
  border-radius: 3rpx;
  background: linear-gradient(135deg, var(--memo-primary), var(--memo-accent));
  margin-top: 8rpx;
}

.notes-page__title-row {
  display: flex;
  align-items: center;
  padding-top: 12rpx;
}

.notes-page__title-left {
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.notes-page__title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--memo-text);
}

.notes-page__title-arrow {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
  margin-top: 4rpx;
}

.notes-page__count {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
  margin-left: 14rpx;
  margin-top: 6rpx;
}

.notes-page__menu-btn {
  margin-left: auto;
  padding: 8rpx 12rpx;
}

.notes-page__menu-dots {
  font-size: 32rpx;
  color: var(--memo-text-secondary);
  letter-spacing: -4rpx;
  font-weight: 700;
}

.notes-page__search-wrap {
  padding: 12rpx 0 6rpx;
}

.notes-page__search-box {
  display: flex;
  align-items: center;
  background: var(--memo-search-bg);
  border-radius: 20rpx;
  padding: 16rpx 24rpx;
}

.notes-page__search-icon {
  font-size: 28rpx;
  margin-right: 16rpx;
}

.notes-page__search-placeholder {
  font-size: 28rpx;
  color: var(--memo-text-tertiary);
}

.notes-page__batch-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 28rpx;
  background: var(--memo-primary-light);
  flex-shrink: 0;
}

.notes-page__batch-count {
  font-size: 26rpx;
  color: var(--memo-primary);
  font-weight: 500;
}

.notes-page__batch-actions {
  display: flex;
  gap: 24rpx;
}

.notes-page__batch-btn {
  font-size: 26rpx;
  color: var(--memo-primary);
}

.notes-page__scroll {
  flex: 1;
}

.notes-page__content {
  padding: 8rpx 28rpx 0;
}

.notes-page__list {
  display: flex;
  flex-direction: column;
}

.notes-page__grid {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.notes-page__grid-row {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
  align-items: stretch;
}

.notes-page__grid-item {
  width: calc(50% - 8rpx);
}

.notes-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 120rpx;
}

.notes-page__empty-icon {
  font-size: 80rpx;
  margin-bottom: 24rpx;
}

.notes-page__empty-text {
  font-size: 32rpx;
  color: var(--memo-text-secondary);
  margin-bottom: 8rpx;
}

.notes-page__empty-sub {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
}

.notes-page__bottom-safe {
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

<template>
  <view class="search-page" :class="'theme-' + currentTheme">
    <view class="search-page__input-wrap">
      <view class="search-page__input-box">
        <text class="search-page__search-icon">◎</text>
        <input
          class="search-page__input"
          v-model="keyword"
          :placeholder="placeholder"
          placeholder-style="color: var(--memo-text-tertiary);"
          :focus="true"
          @input="onSearch"
        />
        <text v-if="keyword" class="search-page__clear" @click="clearSearch">✘</text>
      </view>
    </view>

    <view class="search-page__header">
      <text class="search-page__count">{{ filteredResults.length }} 条结果</text>
    </view>

    <scroll-view scroll-y class="search-page__list">
      <view v-if="keyword && filteredResults.length === 0" class="search-page__empty">
        <text class="search-page__empty-icon">◎</text>
        <text class="search-page__empty-text">未找到相关{{ source === 'notes' ? '笔记' : '待办' }}</text>
        <text class="search-page__empty-sub">试试其他关键词吧</text>
      </view>

      <view v-if="source === 'notes'">
        <view
          v-for="note in filteredResults"
          :key="note.id"
          class="search-page__item"
          @click="goNoteDetail(note)"
        >
          <view class="search-page__item-header">
            <text class="search-page__item-title">
              <text
                v-for="(seg, si) in highlightText(note.title || '无标题', keyword)"
                :key="si"
                :class="{ 'search-page__highlight': seg.highlight }"
              >{{ seg.text }}</text>
            </text>
            <text class="search-page__item-time">{{ formatDate(note.updatedAt, 'short') }}</text>
          </view>
          <view v-if="getMatchContent(note)" class="search-page__item-preview">
            <text
              v-for="(seg, si) in highlightText(getMatchContent(note), keyword)"
              :key="si"
              :class="{ 'search-page__highlight': seg.highlight }"
            >{{ seg.text }}</text>
          </view>
        </view>
      </view>

      <view v-if="source === 'todos'">
        <view
          v-for="todo in filteredResults"
          :key="todo.id"
          class="search-page__item"
          @click="goTodoDetail(todo)"
        >
          <view class="search-page__item-header">
            <text class="search-page__item-title">
              <text
                v-for="(seg, si) in highlightText(todo.title || '无标题', keyword)"
                :key="si"
                :class="{ 'search-page__highlight': seg.highlight }"
              >{{ seg.text }}</text>
            </text>
            <text class="search-page__item-time">{{ formatDate(todo.updatedAt, 'short') }}</text>
          </view>
          <view v-if="getMatchTodoContent(todo)" class="search-page__item-preview">
            <text
              v-for="(seg, si) in highlightText(getMatchTodoContent(todo), keyword)"
              :key="si"
              :class="{ 'search-page__highlight': seg.highlight }"
            >{{ seg.text }}</text>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { noteState, noteActions } from '../../store/noteStore'
import { todoState, todoActions } from '../../store/todoStore'
import { themeActions } from '../../store/themeStore'
import { formatDate, highlightText, getContentPreview } from '../../utils/helpers'

export default {
  data() {
    return {
      source: 'notes',
      keyword: '',
      filteredResults: [],
      currentTheme: 'default',
      _searchTimer: null
    }
  },
  computed: {
    placeholder() {
      return this.source === 'notes' ? '搜索笔记' : '搜索待办'
    }
  },
  onLoad(options) {
    this.source = options.source || 'notes'
    noteActions.setSearchKeyword('')
    todoActions.setSearchKeyword('')
  },
  onShow() {
    this.currentTheme = themeActions.getCurrent()
  },
  methods: {
    onSearch() {
      var self = this
      if (this._searchTimer) clearTimeout(this._searchTimer)
      this._searchTimer = setTimeout(function() {
        self._doSearch()
      }, 300)
    },
    _doSearch() {      const kw = this.keyword.trim().toLowerCase()
      if (!kw) {
        this.filteredResults = []
        return
      }

      if (this.source === 'notes') {
        const notes = noteState.notes.filter(n => !n.isDeleted)
        this.filteredResults = notes.filter(n => {
          const titleMatch = (n.title || '').toLowerCase().includes(kw)
          const contentMatch = (n.content || '').toLowerCase().includes(kw)
          return titleMatch || contentMatch
        }).sort((a, b) => {
          const aTitle = (a.title || '').toLowerCase().includes(kw) ? 0 : 1
          const bTitle = (b.title || '').toLowerCase().includes(kw) ? 0 : 1
          if (aTitle !== bTitle) return aTitle - bTitle
          return b.updatedAt - a.updatedAt
        })
      } else {
        const todos = todoState.todos.filter(t => !t.isDeleted)
        this.filteredResults = todos.filter(t => {
          const titleMatch = (t.title || '').toLowerCase().includes(kw)
          const contentMatch = (t.content || '').toLowerCase().includes(kw)
          return titleMatch || contentMatch
        }).sort((a, b) => {
          const aTitle = (a.title || '').toLowerCase().includes(kw) ? 0 : 1
          const bTitle = (b.title || '').toLowerCase().includes(kw) ? 0 : 1
          if (aTitle !== bTitle) return aTitle - bTitle
          return b.updatedAt - a.updatedAt
        })
      }
    },

    clearSearch() {
      this.keyword = ''
      this.filteredResults = []
    },

    getMatchContent(note) {
      if (!this.keyword) return ''
      const kw = this.keyword.trim().toLowerCase()
      const content = note.content || ''
      const idx = content.toLowerCase().indexOf(kw)
      if (idx === -1) return getContentPreview(content, 60)
      const start = Math.max(0, idx - 15)
      const end = Math.min(content.length, idx + kw.length + 30)
      let snippet = content.substring(start, end)
      if (start > 0) snippet = '...' + snippet
      if (end < content.length) snippet = snippet + '...'
      return snippet
    },

    getMatchTodoContent(todo) {
      if (!this.keyword) return ''
      const kw = this.keyword.trim().toLowerCase()
      const checklistText = (todo.checklist || []).map(c => c.text).join(' ')
      const haystack = checklistText || todo.content || ''
      const idx = haystack.toLowerCase().indexOf(kw)
      if (idx === -1) return getContentPreview(haystack, 60)
      const start = Math.max(0, idx - 15)
      const end = Math.min(haystack.length, idx + kw.length + 30)
      let snippet = haystack.substring(start, end)
      if (start > 0) snippet = '...' + snippet
      if (end < haystack.length) snippet = snippet + '...'
      return snippet
    },

    goNoteDetail(note) {
      uni.navigateTo({ url: `/pages/editor/editor?type=note&id=${note.id}` })
    },

    goTodoDetail(todo) {
      uni.navigateTo({ url: `/pages/editor/editor?type=todo&id=${todo.id}` })
    }
  },
  setup() {
    return { formatDate, highlightText }
  }
}
</script>

<style scoped>
.search-page {
  min-height: 100vh;
  background: var(--memo-bg);
  display: flex;
  flex-direction: column;
}

.search-page__input-wrap {
  padding: 16rpx 24rpx;
  background: var(--memo-navbar-bg);
  border-bottom: 1rpx solid var(--memo-border);
}

.search-page__input-box {
  display: flex;
  align-items: center;
  background: var(--memo-search-bg);
  border-radius: 24rpx;
  padding: 14rpx 24rpx;
}

.search-page__search-icon {
  font-size: 28rpx;
  margin-right: 16rpx;
}

.search-page__input {
  flex: 1;
  font-size: 28rpx;
  color: var(--memo-text);
  height: 48rpx;
  line-height: 48rpx;
}

.search-page__clear {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: var(--memo-text-tertiary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  margin-left: 12rpx;
}

.search-page__header {
  padding: 16rpx 28rpx 8rpx;
}

.search-page__count {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
}

.search-page__list {
  flex: 1;
  padding: 0 24rpx;
}

.search-page__item {
  padding: 20rpx 0;
  border-bottom: 1rpx solid var(--memo-divider);
}

.search-page__item-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 8rpx;
}

.search-page__item-title {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--memo-text);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 16rpx;
}

.search-page__item-time {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  flex-shrink: 0;
}

.search-page__item-preview {
  font-size: 26rpx;
  color: var(--memo-text-secondary);
  line-height: 1.55;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.search-page__highlight {
  background: var(--memo-primary-light, #FEF08A);
  color: var(--memo-primary, #92400E);
  border-radius: 4rpx;
  padding: 0 4rpx;
}

.search-page__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 160rpx;
}

.search-page__empty-icon {
  font-size: 72rpx;
  margin-bottom: 24rpx;
}

.search-page__empty-text {
  font-size: 32rpx;
  color: var(--memo-text-secondary);
  margin-bottom: 8rpx;
}

.search-page__empty-sub {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
}
</style>

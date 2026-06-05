<template>
  <view class="editor" :class="'theme-' + currentTheme">
    <view class="editor__navbar" :style="{ paddingTop: (statusBarHeight + 14) + 'px' }">
      <view class="editor__navbar-inner">
        <view class="editor__nav-left" @click="goBack">
          <text class="editor__back-icon">‹</text>
        </view>
        <text class="editor__nav-title">{{ isNew ? '新建笔记' : (isEditing ? '笔记详情' : '笔记详情') }}</text>
        <view class="editor__nav-right">
          <text v-if="pageType === 'note' && (isEditing || isNew)" class="editor__save-top" @click="saveNote">保存</text>
        </view>
      </view>
    </view>

    <view v-if="pageType === 'note' && !isEditing && !isNew" class="editor__body" :style="{ paddingBottom: '140rpx' }" @click="enterEditMode">
      <view class="editor__meta-bar">
        <view class="editor__meta-row">
          <text class="editor__meta-label">时间</text>
          <text class="editor__meta-value">{{ formatDate(noteData.createdAt, 'full') }}</text>
          <text class="editor__meta-sep">·</text>
          <text class="editor__meta-value">{{ getTimePeriodFromTimestamp(noteData.createdAt) }}</text>
        </view>
        <view class="editor__meta-row">
          <text class="editor__meta-label">分类</text>
          <text class="editor__meta-value">{{ currentCategoryName }}</text>
        </view>
      </view>

      <view class="editor__readonly-title">
        <text>{{ noteData.title || '无标题' }}</text>
      </view>

      <view class="editor__readonly-content">
        <rich-text :nodes="mdNodes" class="editor__readonly-text"></rich-text>
      </view>

      <view v-if="noteData.images && noteData.images.length" class="editor__images">
        <view v-for="(img, idx) in noteData.images" :key="idx" class="editor__image-item" @click.stop>
          <image :src="img" mode="aspectFill" class="editor__image-thumb" @click="previewImage(idx)"></image>
        </view>
      </view>

      <view class="editor__spacer"></view>

      <NoteActionBar
        :note="noteData"
        :isFavorite="originalFavorite"
        @favorite="onToggleFavorite"
        @delete="onDeleteFromView"
        @more="onMoreActions"
        @share="onShareNote"
        @click.stop
      />
    </view>

    <view v-if="pageType === 'note' && (isEditing || isNew)" class="editor__body" :style="{ paddingBottom: editBodyPadding }">
      <view class="editor__meta-bar">
        <view class="editor__meta-row">
          <text class="editor__meta-label">时间</text>
          <text class="editor__meta-value">{{ formatDate(noteData.createdAt || Date.now(), 'full') }}</text>
          <text class="editor__meta-sep">·</text>
          <text class="editor__meta-value">{{ getTimePeriodFromTimestamp(noteData.createdAt || Date.now()) }}</text>
          <text class="editor__meta-sep">·</text>
          <text class="editor__meta-value">约{{ readingTime }}分钟</text>
        </view>
        <view class="editor__meta-row">
          <view class="editor__meta-left">
            <text class="editor__meta-label">分类</text>
            <picker :range="categoryNames" :value="categoryIndex" @change="onCategoryChange">
              <text class="editor__meta-value editor__meta-value--link">{{ currentCategoryName }}</text>
            </picker>
          </view>
          <view class="editor__meta-right">
            <text class="meta-mode-btn" :class="{ 'meta-mode-btn--active': editSubMode === 'preview' }" @click="editSubMode = 'preview'">预览模式</text>
            <text class="meta-mode-btn" :class="{ 'meta-mode-btn--active': editSubMode === 'edit' }" @click="editSubMode = 'edit'">编辑模式</text>
          </view>
        </view>
      </view>

      <view v-if="toc.length && editSubMode === 'preview'" class="editor__toc">
        <view class="editor__toc-header" @click="tocOpen = !tocOpen">
          <text class="editor__toc-title">📑 目录</text>
          <text class="editor__toc-arrow">{{ tocOpen ? '▾' : '▸' }}</text>
        </view>
        <view v-if="tocOpen" class="editor__toc-list">
          <text
            v-for="(item, idx) in toc"
            :key="idx"
            class="editor__toc-item"
            :style="{ paddingLeft: (item.level * 16) + 'rpx' }"
          >{{ item.level === 1 ? '●' : item.level === 2 ? '○' : '·' }} {{ item.text }}</text>
        </view>
      </view>

      <view class="editor__title-wrap">
        <input
          class="editor__title"
          v-model="noteData.title"
          placeholder="笔记标题"
          placeholder-style="color: var(--memo-text-tertiary);"
          :maxlength="100"
          :adjust-position="true"
        />
      </view>

      <view v-if="editSubMode === 'edit'" class="editor__content-wrap">
        <textarea
          class="editor__content editor__content--md"
          v-model="noteData.content"
          placeholder="开始用 Markdown 写笔记..."
          placeholder-style="color: var(--memo-text-tertiary);"
          auto-height
          :maxlength="10000"
          :adjust-position="true"
          @blur="onContentBlur"
        />
      </view>

      <view v-if="editSubMode === 'preview'" class="editor__content-wrap" @click="editSubMode = 'edit'">
        <rich-text :nodes="mdNodes" class="editor__md-preview"></rich-text>
      </view>

      <view v-if="editSubMode === 'preview' && codeBlocks.length" class="editor__code-actions">
        <text class="editor__code-label">代码块</text>
        <view v-for="(block, bidx) in codeBlocks" :key="'cb-' + bidx" class="editor__code-row">
          <text class="editor__code-preview" @click="editSubMode = 'edit'">{{ block.content }}</text>
          <text class="editor__code-copy" @click.stop="copyCodeBlock(bidx)">复制</text>
        </view>
      </view>

      <view v-if="noteData.images && noteData.images.length" class="editor__images">
        <view v-for="(img, idx) in noteData.images" :key="idx" class="editor__image-item">
          <image :src="img" mode="aspectFill" class="editor__image-thumb" @click="previewImage(idx)"></image>
          <view class="editor__image-delete" @click="removeImage(idx)">
            <text>✕</text>
          </view>
        </view>
      </view>

      <view class="editor__toolbar-wrap" :style="{ bottom: keyboardHeight + 'px' }">
        <EditorToolbar
          @insertImage="insertImage"
          @insertLink="insertLink"
          @insertBold="insertBold"
          @insertCodeBlock="insertCodeBlock"
        />
      </view>

      <view class="editor__spacer"></view>
    </view>

    <view v-if="pageType === 'todo'" class="editor__body" :style="{ paddingBottom: keyboardHeight + 'px' }">
      <view class="editor__meta-bar">
        <view class="editor__meta-row">
          <text class="editor__meta-label">时间</text>
          <text class="editor__meta-value">{{ formatDate(todoData.createdAt || Date.now(), 'full') }}</text>
          <text class="editor__meta-sep">·</text>
          <text class="editor__meta-value">{{ getTimePeriodFromTimestamp(todoData.createdAt || Date.now()) }}</text>
        </view>
        <view class="editor__meta-row">
          <text class="editor__meta-label">分类</text>
          <picker :range="todoCategoryNames" :value="todoCategoryIndex" @change="onTodoCategoryChange">
            <text class="editor__meta-value editor__meta-value--link">{{ currentTodoCategoryName }}</text>
          </picker>
        </view>
      </view>

      <view class="editor__title-wrap">
        <input
          class="editor__title"
          v-model="todoData.title"
          placeholder="待办标题"
          placeholder-style="color: var(--memo-text-tertiary);"
          :maxlength="100"
          :adjust-position="true"
          @blur="autoTitleFromChecklist"
        />
      </view>

      <scroll-view scroll-y class="editor__checklist-scroll">
        <view class="editor__section-label">待办清单</view>
        <view v-for="(item, idx) in todoData.checklist" :key="item.id" class="editor__check-item">
          <view class="editor__check-dot" :class="{ 'editor__check-dot--done': item.checked }" @click="toggleCheckItem(idx)">
            <text v-if="item.checked" class="editor__check-mark">✔</text>
          </view>
          <input
            class="editor__check-input"
            v-model="item.text"
            :placeholder="'待办项 ' + (idx + 1)"
            placeholder-style="color: var(--memo-text-tertiary);"
            :adjust-position="true"
            @blur="autoTitleFromChecklist"
          />
          <view class="editor__check-delete" @click="removeCheckItem(idx)">
            <text>✘</text>
          </view>
        </view>
        <view class="editor__add-check" @click="addCheckItem">
          <text class="editor__add-check-icon">+</text>
          <text class="editor__add-check-text">添加待办项</text>
        </view>
        <view class="editor__checklist-spacer"></view>
      </scroll-view>
    </view>

    <view v-if="!keyboardOpen && (isEditing || isNew)" class="editor__save-bar">
      <view class="editor__save-bar-inner" @click="saveNote">
        <text class="editor__save-btn">保存</text>
      </view>
    </view>
  </view>
</template>

<script>
import { noteState, noteActions } from '../../store/noteStore'
import { todoState, todoActions } from '../../store/todoStore'
import { themeActions } from '../../store/themeStore'
import { formatDate, getTimePeriodFromTimestamp, extractFirstSentence, uuid } from '../../utils/helpers'
import { parseMarkdown, extractCodeBlocks, extractTOC, estimateReadingTime } from '../../utils/markdownParser'
import EditorToolbar from '../../components/EditorToolbar.vue'
import NoteActionBar from '../../components/NoteActionBar.vue'

export default {
  components: { EditorToolbar, NoteActionBar },
  data() {
    return {
      pageType: 'note',
      editId: '',
      isNew: true,
      isEditing: false,
      editSubMode: 'edit',
      tocOpen: false,
      originalFavorite: false,
      statusBarHeight: 20,
      currentTheme: 'default',
      keyboardHeight: 0,
      keyboardOpen: false,
      noteData: {
        id: '',
        title: '',
        content: '',
        categoryId: 'cat-uncategorized',
        textStyle: { bold: false, italic: false, underline: false, align: 'left', fontSize: 28, color: '#1F2937' },
        images: [],
        audio: null,
        links: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      todoData: {
        id: '',
        title: '',
        content: '',
        categoryId: 'todo-uncategorized',
        checklist: [],
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    }
  },
  computed: {
    categoryNames() {
      return noteState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites').map(c => c.name)
    },
    categoryIndex() {
      const cats = noteState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites')
      return cats.findIndex(c => c.id === this.noteData.categoryId)
    },
    currentCategoryName() {
      const cat = noteActions.getCategoryById(this.noteData.categoryId)
      return (cat && cat.name) || '未分类'
    },
    todoCategoryNames() {
      return todoState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites').map(c => c.name)
    },
    todoCategoryIndex() {
      const cats = todoState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites')
      return cats.findIndex(c => c.id === this.todoData.categoryId)
    },
    currentTodoCategoryName() {
      const cat = todoActions.getCategoryById(this.todoData.categoryId)
      return (cat && cat.name) || '未分类'
    },
    contentStyle() {
      const s = this.noteData.textStyle
      return {
        fontWeight: s.bold ? 'bold' : 'normal',
        fontStyle: s.italic ? 'italic' : 'normal',
        textDecoration: s.underline ? 'underline' : 'none',
        textAlign: s.align || 'left',
        fontSize: (s.fontSize || 28) + 'rpx',
        color: s.color || 'var(--memo-text)'
      }
    },
    mdNodes() {
      return parseMarkdown(this.noteData.content)
    },
    codeBlocks() {
      return extractCodeBlocks(this.noteData.content)
    },
    toc() {
      return extractTOC(this.noteData.content)
    },
    readingTime() {
      return estimateReadingTime(this.noteData.content)
    },
    editBodyPadding() {
      return (this.keyboardHeight + 110) + 'px'
    }
  },
  onLoad(options) {
    try {
      const winInfo = uni.getWindowInfo()
      this.statusBarHeight = winInfo.statusBarHeight || 20
    } catch (e) {
      const sysInfo = uni.getSystemInfoSync()
      this.statusBarHeight = sysInfo.statusBarHeight || 20
    }

    uni.onKeyboardHeightChange((res) => {
      this.keyboardHeight = res.height
      this.keyboardOpen = res.height > 0
    })

    this.pageType = options.type || 'note'

    if (options.id) {
      this.editId = options.id
      this.isNew = false
      this.isEditing = false
      this.loadData()
    } else {
      this.isNew = true
      this.isEditing = true
      this.checkDraft()
    }
  },
  onUnload() {
    this.saveDraft()
  },
  onShow() {
    this.currentTheme = themeActions.getCurrent()
    this.setupShareMenu()
  },
  onShareAppMessage() {
    if (this.pageType === 'note') {
      return {
        title: this.noteData.title || 'Mementory 笔记',
        path: '/pages/editor/editor?type=note&id=' + this.editId,
        imageUrl: this.noteData.images && this.noteData.images[0] || ''
      }
    }
    return {
      title: 'Mementory - 记录你的想法',
      path: '/pages/index/index'
    }
  },
  onShareTimeline() {
    if (this.pageType === 'note') {
      return {
        title: this.noteData.title || 'Mementory 笔记',
        query: 'type=note&id=' + this.editId
      }
    }
    return {
      title: 'Mementory - 轻量级 Markdown 笔记',
      query: ''
    }
  },
  methods: {
    setupShareMenu() {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline']
      })
    },
    loadData() {
      if (this.pageType === 'note') {
        const note = noteState.notes.find(n => n.id === this.editId)
        if (note) {
          this.noteData = {
            id: note.id,
            title: note.title || '',
            content: note.content || '',
            categoryId: note.categoryId || 'cat-uncategorized',
            textStyle: note.textStyle ? { ...note.textStyle } : { bold: false, italic: false, underline: false, align: 'left', fontSize: 28, color: '#1F2937' },
            images: note.images || [],
            audio: note.audio || null,
            links: note.links || [],
            createdAt: note.createdAt,
            updatedAt: note.updatedAt
          }
          this.originalFavorite = note.isFavorite || false
        }
      } else {
        const todo = todoState.todos.find(t => t.id === this.editId)
        if (todo) {
          this.todoData = {
            id: todo.id,
            title: todo.title || '',
            content: todo.content || '',
            categoryId: todo.categoryId || 'todo-uncategorized',
            checklist: todo.checklist ? todo.checklist.map(c => ({ ...c })) : [],
            createdAt: todo.createdAt,
            updatedAt: todo.updatedAt
          }
        }
      }
    },

    saveNote() {
      if (this.pageType === 'note') {
        const { id, title, content, categoryId, textStyle, images, audio, links } = this.noteData
        if (!title && !content) {
          uni.showToast({ title: '请输入标题或内容', icon: 'none' })
          return
        }
        if (this.isNew) {
          const note = noteActions.create(title, content, categoryId)
          noteActions.update(note.id, { textStyle: { ...textStyle }, images: [...images], audio, links: [...links] })
        } else {
          noteActions.update(id, { title, content, categoryId, textStyle: { ...textStyle }, images: [...images], audio, links: [...links] })
        }
      } else {
        const { id, title, checklist, categoryId } = this.todoData
        const checklistText = checklist.map(c => (c.checked ? '[x]' : '[ ]') + ' ' + c.text).join('\n')
        if (!title && checklist.every(c => !c.text.trim())) {
          uni.showToast({ title: '请输入标题或待办项', icon: 'none' })
          return
        }
        if (this.isNew) {
          todoActions.create(title, checklistText, categoryId)
        } else {
          todoActions.update(id, { title, content: checklistText, categoryId, checklist: checklist.map(c => ({ ...c })) })
        }
      }
      uni.showToast({ title: '保存成功', icon: 'success' })
      this.clearDraft()
      if (this.isNew) {
        setTimeout(() => { uni.navigateBack() }, 400)
      } else {
        this.isEditing = false
        this.loadData()
      }
    },

    onContentBlur() {
      if (!this.noteData.title && this.noteData.content.trim()) {
        this.noteData.title = extractFirstSentence(this.noteData.content)
      }
    },

    autoTitleFromChecklist() {
      if (!this.todoData.title) {
        const firstItem = this.todoData.checklist.find(c => c.text.trim())
        if (firstItem) {
          this.todoData.title = firstItem.text.trim().substring(0, 30)
        }
      }
    },

    onCategoryChange(e) {
      const cats = noteState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites')
      this.noteData.categoryId = cats[e.detail.value] ? cats[e.detail.value].id : 'cat-uncategorized'
    },

    onTodoCategoryChange(e) {
      const cats = todoState.categories.filter(c => c.type !== 'folder' && c.special !== 'trash' && c.special !== 'favorites')
      this.todoData.categoryId = cats[e.detail.value] ? cats[e.detail.value].id : 'todo-uncategorized'
    },

    insertImage() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        success: (res) => {
          var tempPath = res.tempFilePaths[0]
          var fs = uni.getFileSystemManager()
          if (!this.noteData.images) this.noteData.images = []
          var ext = tempPath.split('.').pop() || 'jpg'
          var savedPath = wx.env.USER_DATA_PATH + '/img_' + Date.now() + '.' + ext
          var self = this
          fs.saveFile({
            tempFilePath: tempPath,
            filePath: savedPath,
            success: function(saveRes) {
              self.noteData.images.push(saveRes.savedFilePath)
              uni.showToast({ title: '图片已插入', icon: 'none' })
            },
            fail: function() {
              self.noteData.images.push(tempPath)
              uni.showToast({ title: '图片已插入', icon: 'none' })
            }
          })
        }
      })
    },

    removeImage(idx) {
      this.noteData.images.splice(idx, 1)
    },

    previewImage(idx) {
      uni.previewImage({
        urls: this.noteData.images,
        current: this.noteData.images[idx]
      })
    },

    insertLink() {
      uni.showModal({
        title: '插入链接',
        content: '请输入链接文字',
        editable: true,
        placeholderText: '链接文字',
        success: (res1) => {
          if (!res1.confirm) return
          const linkText = res1.content || '链接'
          uni.showModal({
            title: '插入链接',
            content: '请输入链接地址',
            editable: true,
            placeholderText: 'https://',
            success: (res2) => {
              if (res2.confirm) {
                const url = res2.content || 'https://'
                this.noteData.content += '\n[' + linkText + '](' + url + ')'
              }
            }
          })
        }
      })
    },

    insertBold() {
      this.noteData.content += '**粗体文字**'
    },

    insertCodeBlock() {
      this.noteData.content += '\n```\n代码内容\n```\n'
    },

    copyCodeBlock(idx) {
      var blocks = extractCodeBlocks(this.noteData.content)
      if (blocks[idx]) {
        var content = this.noteData.content.match(/```[\s\S]*?```/g)
        if (content && content[idx]) {
          var code = content[idx].replace(/^```\n?/, '').replace(/\n?```$/, '')
          uni.setClipboardData({ data: code, success: function() {
            uni.showToast({ title: '已复制', icon: 'none' })
          }})
        }
      }
    },

    insertAudio() {
      const recorder = uni.getRecorderManager()
      uni.showModal({
        title: '录音',
        content: '点击确定后开始录音，再次点击停止',
        success: (res) => {
          if (res.confirm) {
            recorder.start()
            uni.showToast({ title: '录音中...', icon: 'none', duration: 3000 })
            setTimeout(() => { recorder.stop() }, 10000)
          }
        }
      })
      recorder.onStop((res) => {
        this.noteData.audio = { url: res.tempFilePath, duration: Math.round(res.duration / 1000) }
        this.noteData.content += '\n[语音]'
        uni.showToast({ title: '语音已插入', icon: 'none' })
      })
    },

    applyStyle(payload) {
      if (payload.type === 'bold') this.noteData.textStyle.bold = !this.noteData.textStyle.bold
      if (payload.type === 'italic') this.noteData.textStyle.italic = !this.noteData.textStyle.italic
      if (payload.type === 'underline') this.noteData.textStyle.underline = !this.noteData.textStyle.underline
      if (payload.type === 'align') this.noteData.textStyle.align = payload.value
      if (payload.type === 'fontSize') this.noteData.textStyle.fontSize = payload.value
      if (payload.type === 'color') this.noteData.textStyle.color = payload.value
    },

    addCheckItem() {
      this.todoData.checklist.push({ id: uuid(), text: '', checked: false })
    },

    removeCheckItem(idx) {
      this.todoData.checklist.splice(idx, 1)
    },

    toggleCheckItem(idx) {
      this.todoData.checklist[idx].checked = !this.todoData.checklist[idx].checked
    },

    goBack() {
      var self = this
      if (this.isEditing || this.isNew) {
        if (this.noteData.title || this.noteData.content) {
          uni.showModal({
            title: '放弃编辑？',
            content: '当前有未保存的内容，确定要离开吗？',
            success: function(res) {
              if (res.confirm) {
                uni.navigateBack()
              }
            }
          })
          return
        }
      }
      uni.navigateBack()
    },

    getDraftKey() {
      return 'memento_draft_note'
    },

    saveDraft() {
      if (!this.isNew && !this.isEditing) return
      var d = this.noteData
      if (!d.title && !d.content) return
      uni.setStorageSync(this.getDraftKey(), JSON.stringify({
        title: d.title, content: d.content,
        categoryId: d.categoryId, images: d.images,
        timestamp: Date.now()
      }))
    },

    clearDraft() {
      uni.removeStorageSync(this.getDraftKey())
    },

    checkDraft() {
      var raw = uni.getStorageSync(this.getDraftKey())
      if (!raw) return
      try {
        var draft = JSON.parse(raw)
        var self = this
        uni.showModal({
          title: '恢复草稿',
          content: '上次编辑未保存，是否恢复？',
          success: function(res) {
            if (res.confirm) {
              self.noteData.title = draft.title || ''
              self.noteData.content = draft.content || ''
              self.noteData.categoryId = draft.categoryId || 'cat-uncategorized'
              self.noteData.images = draft.images || []
            }
            uni.removeStorageSync(self.getDraftKey())
          }
        })
      } catch (e) {
        uni.removeStorageSync(this.getDraftKey())
      }
    },

    enterEditMode() {
      this.isEditing = true
      this.editSubMode = 'edit'
    },

    onToggleFavorite() {
      noteActions.toggleFavorite(this.noteData.id)
      const note = noteState.notes.find(n => n.id === this.noteData.id)
      this.originalFavorite = note ? note.isFavorite : false
      uni.showToast({ title: this.originalFavorite ? '已收藏' : '已取消收藏', icon: 'none' })
    },

    onDeleteFromView() {
      uni.showModal({
        title: '删除笔记',
        content: '删除后将移至最近删除，可保留30天',
        success: (r) => {
          if (r.confirm) {
            noteActions.remove(this.noteData.id)
            uni.showToast({ title: '已移至最近删除', icon: 'none' })
            setTimeout(() => { uni.navigateBack() }, 400)
          }
        }
      })
    },

    onMoreActions() {
      var self = this
      uni.showActionSheet({
        itemList: ['导出 Markdown 文件'],
        success: function(res) {
          if (res.tapIndex === 0) {
            self.exportMarkdown()
          }
        }
      })
    },

    exportMarkdown() {
      var title = this.noteData.title || '无标题'
      var content = this.noteData.content || ''
      var mdText = '# ' + title + '\n\n' + content
      var fs = uni.getFileSystemManager()
      var filePath = wx.env.USER_DATA_PATH + '/' + title + '.md'
      var self = this
      fs.writeFile({
        filePath: filePath,
        data: mdText,
        encoding: 'utf8',
        success: function() {
          uni.shareFileMessage({
            filePath: filePath,
            fileName: title + '.md',
            success: function() {
              uni.showToast({ title: '已分享', icon: 'none' })
            },
            fail: function(err) {
              if (err.errMsg && err.errMsg.indexOf('cancel') > -1) return
              uni.showToast({ title: '分享失败', icon: 'none' })
            }
          })
        },
        fail: function() {
          uni.showToast({ title: '导出失败', icon: 'none' })
        }
      })
    },

    onShareNote(payload) {
    }
  },
  setup() {
    return { formatDate, getTimePeriodFromTimestamp }
  }
}
</script>

<style scoped>
.editor {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--memo-bg);
}

.editor__navbar {
  background: var(--memo-navbar-bg);
  border-bottom: 1rpx solid var(--memo-border);
  flex-shrink: 0;
}

.editor__navbar-inner {
  display: flex;
  align-items: center;
  padding: 0 24rpx;
  height: 100rpx;
}

.editor__nav-left {
  display: flex;
  align-items: center;
  width: 80rpx;
}

.editor__back-icon {
  font-size: 52rpx;
  color: var(--memo-primary);
  line-height: 1;
  font-weight: 300;
}

.editor__nav-title {
  flex: 1;
  text-align: center;
  font-size: 32rpx;
  font-weight: 600;
  color: var(--memo-text);
}

.editor__nav-right {
  display: flex;
  justify-content: flex-end;
}

.editor__nav-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.editor__mode-toggle {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
  padding: 6rpx 14rpx;
  border-radius: 8rpx;
  transition: all 0.15s;
}

.editor__mode-toggle--active {
  color: var(--memo-primary);
  background: var(--memo-primary-light);
  font-weight: 600;
}

.editor__save-top {
  font-size: 32rpx;
  color: var(--memo-primary);
  font-weight: 600;
  padding: 8rpx 16rpx;
  margin-top: 12rpx;
}

.editor__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  transition: padding-bottom 0.2s;
}

.editor__meta-bar {
  padding: 16rpx 28rpx;
  display: flex;
  gap: 32rpx;
  border-bottom: 1rpx solid var(--memo-border);
}

.editor__meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
}

.editor__meta-left {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.editor__meta-right {
  display: flex;
  align-items: center;
  gap: 4rpx;
  margin-left: 32rpx;
}

.meta-mode-btn {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  transition: all 0.15s;
}

.meta-mode-btn--active {
  color: var(--memo-primary);
  font-weight: 700;
  background: var(--memo-primary-light);
}

.editor__meta-label {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
}

.editor__meta-value {
  font-size: 24rpx;
  color: var(--memo-text-secondary);
}

.editor__meta-value--link {
  color: var(--memo-primary);
}

.editor__meta-sep {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  margin: 0 4rpx;
}

.editor__title-wrap {
  padding: 16rpx 28rpx;
  border-bottom: 1rpx solid var(--memo-border);
}

.editor__title {
  font-size: 36rpx;
  font-weight: 700;
  color: var(--memo-text);
  line-height: 1.4;
}

.editor__content-wrap {
  padding: 20rpx 36rpx;
}

.editor__content {
  font-size: 30rpx;
  color: var(--memo-text);
  line-height: 1.8;
  min-height: 200rpx;
  width: 100%;
}

.editor__images {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  padding: 8rpx 28rpx 16rpx;
}

.editor__image-item {
  position: relative;
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.editor__image-thumb {
  width: 100%;
  height: 100%;
}

.editor__image-delete {
  position: absolute;
  top: 4rpx;
  right: 4rpx;
  width: 36rpx;
  height: 36rpx;
  background: rgba(0, 0, 0, 0.55);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.editor__image-delete text {
  color: #fff;
  font-size: 20rpx;
  font-weight: 700;
}

.editor__toolbar-wrap {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  border-top: 1rpx solid var(--memo-border);
  background: var(--memo-bg-secondary);
  padding-bottom: env(safe-area-inset-bottom);
}

.editor__spacer {
  height: 40rpx;
  flex-shrink: 0;
}

.editor__save-bar {
  flex-shrink: 0;
  padding: 12rpx 28rpx;
  padding-bottom: calc(12rpx + env(safe-area-inset-bottom));
  background: var(--memo-bg-secondary);
  border-top: 1rpx solid var(--memo-border);
}

.editor__save-bar-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--memo-primary);
  border-radius: 14rpx;
  padding: 22rpx 0;
}

.editor__save-bar-inner:active {
  opacity: 0.85;
  transform: scale(0.98);
}

.editor__save-btn {
  font-size: 30rpx;
  font-weight: 600;
  color: #FFFFFF;
  letter-spacing: 4rpx;
}

.editor__section-label {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
  padding: 16rpx 28rpx 8rpx;
}

.editor__checklist-scroll {
  flex: 1;
  padding: 0 28rpx;
}

.editor__check-item {
  display: flex;
  align-items: center;
  padding: 14rpx 0;
  border-bottom: 1rpx solid var(--memo-divider);
}

.editor__check-dot {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 2rpx solid var(--memo-border);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-right: 16rpx;
}

.editor__check-dot--done {
  background: var(--memo-primary);
  border-color: var(--memo-primary);
}

.editor__check-mark {
  font-size: 24rpx;
  color: #FFFFFF;
  font-weight: 700;
}

.editor__check-input {
  flex: 1;
  font-size: 28rpx;
  color: var(--memo-text);
}

.editor__check-delete {
  padding: 8rpx;
  margin-left: 8rpx;
}

.editor__check-delete text {
  font-size: 28rpx;
  color: var(--memo-text-tertiary);
}

.editor__add-check {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  gap: 12rpx;
}

.editor__add-check-icon {
  font-size: 32rpx;
  color: var(--memo-primary);
  font-weight: 700;
}

.editor__add-check-text {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
}

.editor__checklist-spacer {
  height: 60rpx;
}

.editor__readonly-title {
  padding: 24rpx 28rpx 16rpx;
}

.editor__readonly-title text {
  font-size: 38rpx;
  font-weight: 700;
  color: var(--memo-text);
  line-height: 1.4;
  word-break: break-all;
}

.editor__readonly-content {
  padding: 12rpx 28rpx 24rpx;
}

.editor__readonly-text {
  font-size: 30rpx;
  color: var(--memo-text);
  line-height: 1.9;
  white-space: pre-wrap;
  word-break: break-all;
}

.editor__content--md {
  background: var(--memo-md-edit-bg) !important;
  color: var(--memo-md-edit-text) !important;
  font-family: 'Courier New', Consolas, monospace !important;
  font-size: 28rpx !important;
  line-height: 1.8 !important;
  border-radius: 12rpx;
  border: 1rpx solid var(--memo-border);
  padding: 24rpx !important;
  min-height: 400rpx !important;
  width: auto !important;
}

.editor__md-preview {
  font-size: 30rpx;
  color: var(--memo-text);
  line-height: 1.9;
  word-break: break-all;
  padding: 20rpx 0;
}

.editor__toc {
  margin: 0 36rpx 8rpx;
  background: var(--memo-card-bg);
  border-radius: 12rpx;
  border: 1rpx solid var(--memo-border);
  overflow: hidden;
}

.editor__toc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 20rpx;
}

.editor__toc-title {
  font-size: 26rpx;
  font-weight: 600;
  color: var(--memo-text);
}

.editor__toc-arrow {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
}

.editor__toc-list {
  padding: 0 20rpx 16rpx;
}

.editor__toc-item {
  display: block;
  font-size: 24rpx;
  color: var(--memo-text-secondary);
  line-height: 2;
}

.editor__code-actions {
  margin: 0 36rpx 12rpx;
}

.editor__code-label {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  margin-bottom: 8rpx;
  display: block;
}

.editor__code-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--memo-md-edit-bg, #EEF2FF);
  border-radius: 8rpx;
  padding: 12rpx 16rpx;
  margin-bottom: 6rpx;
}

.editor__code-preview {
  flex: 1;
  font-size: 22rpx;
  font-family: monospace;
  color: var(--memo-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 16rpx;
}

.editor__code-copy {
  font-size: 22rpx;
  color: var(--memo-primary);
  font-weight: 600;
  padding: 4rpx 16rpx;
  border: 1rpx solid var(--memo-primary);
  border-radius: 6rpx;
  flex-shrink: 0;
}

.editor__code-copy:active {
  background: var(--memo-primary-light);
}
</style>

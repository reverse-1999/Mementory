import { reactive } from 'vue'
import { load, save, KEYS } from '../utils/storage'
import { uuid } from '../utils/helpers'

const DEFAULT_CATEGORIES = [
  {
    id: 'cat-my-notes',
    name: '我的笔记',
    type: 'folder',
    icon: '▤',
    color: '#6366F1',
    sortOrder: 0,
    children: [
      { id: 'cat-travel', name: '旅游', icon: '✈', color: '#F59E0B', sortOrder: 0 },
      { id: 'cat-personal', name: '个人', icon: '◉', color: '#10B981', sortOrder: 1 },
      { id: 'cat-life', name: '生活', icon: '⌂', color: '#EC4899', sortOrder: 2 },
      { id: 'cat-work', name: '工作', icon: '◻', color: '#3B82F6', sortOrder: 3 }
    ]
  },
  {
    id: 'cat-uncategorized',
    name: '未分类',
    icon: '◻',
    color: '#9CA3AF',
    sortOrder: 1
  },
  {
    id: 'cat-favorites',
    name: '我的收藏',
    icon: '☆',
    color: '#F59E0B',
    sortOrder: 2,
    special: 'favorites'
  },
  {
    id: 'cat-trash',
    name: '最近删除',
    icon: '⌫',
    color: '#EF4444',
    sortOrder: 3,
    special: 'trash'
  }
]

function getFlatCategories(categories) {
  const result = []
  categories.forEach(cat => {
    result.push(cat)
    if (cat.children) {
      cat.children.forEach(child => result.push(child))
    }
  })
  return result
}

function getSpecialCategoryId(categories, special) {
  const flat = getFlatCategories(categories)
  const found = flat.find(c => c.special === special)
  return found ? found.id : null
}

function saveNotes(state) {
  save(KEYS.NOTES, state.notes)
}

function saveCategories(state) {
  save(KEYS.CATEGORIES, state.categories)
}

function loadCategories() {
  const saved = load(KEYS.CATEGORIES)
  if (saved && saved.length > 0) return saved
  save(KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  return JSON.parse(JSON.stringify(DEFAULT_CATEGORIES))
}

function loadNotes() {
  return load(KEYS.NOTES) || []
}

export const noteState = reactive({
  notes: loadNotes(),
  categories: loadCategories(),
  currentCategoryId: 'all',
  viewMode: 'list',
  sortBy: 'updatedAt',
  searchKeyword: '',
  isBatchMode: false,
  selectedIds: []
})

export const noteActions = {
  create(title, content, categoryId) {
    const now = Date.now()
    const note = {
      id: uuid(),
      title: title || '',
      content: content || '',
      categoryId: categoryId || 'cat-uncategorized',
      isFavorite: false,
      isDeleted: false,
      deletedAt: null,
      images: [],
      audio: null,
      links: [],
      textStyle: {
        bold: false,
        italic: false,
        underline: false,
        align: 'left',
        fontSize: 28,
        color: '#1F2937'
      },
      createdAt: now,
      updatedAt: now
    }
    noteState.notes.unshift(note)
    saveNotes(noteState)
    return note
  },

  update(id, updates) {
    const idx = noteState.notes.findIndex(n => n.id === id)
    if (idx === -1) return null
    noteState.notes[idx] = {
      ...noteState.notes[idx],
      ...updates,
      updatedAt: Date.now()
    }
    saveNotes(noteState)
    return noteState.notes[idx]
  },

  remove(id) {
    const note = noteState.notes.find(n => n.id === id)
    if (!note) return
    note.isDeleted = true
    note.deletedAt = Date.now()
    saveNotes(noteState)
  },

  restore(id) {
    const note = noteState.notes.find(n => n.id === id)
    if (!note) return
    note.isDeleted = false
    note.deletedAt = null
    saveNotes(noteState)
  },

  permanentDelete(id) {
    noteState.notes = noteState.notes.filter(n => n.id !== id)
    saveNotes(noteState)
  },

  toggleFavorite(id) {
    const note = noteState.notes.find(n => n.id === id)
    if (!note) return
    note.isFavorite = !note.isFavorite
    note.updatedAt = Date.now()
    saveNotes(noteState)
  },

  batchDelete(ids) {
    var trashId = getSpecialCategoryId(noteState.categories, 'trash')
    if (noteState.currentCategoryId === trashId) {
      ids.forEach(id => this.permanentDelete(id))
    } else {
      ids.forEach(id => this.remove(id))
    }
    noteState.isBatchMode = false
    noteState.selectedIds = []
  },

  batchMoveCategory(ids, categoryId) {
    ids.forEach(id => this.update(id, { categoryId }))
    noteState.isBatchMode = false
    noteState.selectedIds = []
  },

  toggleBatchSelect(id) {
    const idx = noteState.selectedIds.indexOf(id)
    if (idx > -1) {
      noteState.selectedIds.splice(idx, 1)
    } else {
      noteState.selectedIds.push(id)
    }
  },

  setViewMode(mode) {
    noteState.viewMode = mode
  },

  setSortBy(sortBy) {
    noteState.sortBy = sortBy
  },

  setCurrentCategory(id) {
    noteState.currentCategoryId = id
  },

  setSearchKeyword(keyword) {
    noteState.searchKeyword = keyword
  },

  addCategory(parentId, name, icon, color) {
    const newCat = {
      id: uuid(),
      name,
      icon: icon || '◻',
      color: color || '#6366F1',
      sortOrder: noteState.categories.length
    }
    if (parentId) {
      const parent = noteState.categories.find(c => c.id === parentId)
      if (parent && parent.children) {
        parent.children.push(newCat)
      }
    } else {
      noteState.categories.push(newCat)
    }
    saveCategories(noteState)
    return newCat
  },

  removeCategory(id) {
    const parent = noteState.categories.find(c => c.children && c.children.some(ch => ch.id === id))
    if (parent) {
      parent.children = parent.children.filter(ch => ch.id !== id)
    } else {
      noteState.categories = noteState.categories.filter(c => c.id !== id)
    }
    if (noteState.currentCategoryId === id) {
      noteState.currentCategoryId = 'all'
    }
    noteState.notes.forEach(n => {
      if (n.categoryId === id) n.categoryId = 'cat-uncategorized'
    })
    saveCategories(noteState)
    saveNotes(noteState)
  },

  renameCategory(id, name) {
    const flat = getFlatCategories(noteState.categories)
    const cat = flat.find(c => c.id === id)
    if (cat) {
      cat.name = name
      saveCategories(noteState)
    }
  },

  getFilteredNotes() {
    const { notes, currentCategoryId, searchKeyword, sortBy } = noteState
    const favoritesId = getSpecialCategoryId(noteState.categories, 'favorites')
    const trashId = getSpecialCategoryId(noteState.categories, 'trash')

    let filtered = [...notes]

    if (currentCategoryId === trashId) {
      filtered = filtered.filter(n => n.isDeleted)
    } else {
      filtered = filtered.filter(n => !n.isDeleted)
    }

    if (currentCategoryId === favoritesId) {
      filtered = filtered.filter(n => n.isFavorite)
    } else if (currentCategoryId !== 'all' && currentCategoryId !== trashId) {
      filtered = filtered.filter(n => n.categoryId === currentCategoryId)
    }

    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase()
      filtered = filtered.filter(n => {
        const titleMatch = (n.title || '').toLowerCase().includes(kw)
        const contentMatch = (n.content || '').toLowerCase().includes(kw)
        return titleMatch || contentMatch
      })
      filtered.sort((a, b) => {
        const aTitle = (a.title || '').toLowerCase().includes(kw) ? 0 : 1
        const bTitle = (b.title || '').toLowerCase().includes(kw) ? 0 : 1
        if (aTitle !== bTitle) return aTitle - bTitle
        return b[sortBy] - a[sortBy]
      })
      return filtered
    }

    filtered.sort((a, b) => b[sortBy] - a[sortBy])
    return filtered
  },

  getCategoryById(id) {
    const flat = getFlatCategories(noteState.categories)
    return flat.find(c => c.id === id) || { id: 'cat-uncategorized', name: '未分类', icon: '◻', color: '#9CA3AF' }
  },

  getCurrentCategoryName() {
    if (noteState.currentCategoryId === 'all') return '全部笔记'
    const cat = this.getCategoryById(noteState.currentCategoryId)
    return cat.name || '全部笔记'
  },

  getNoteCount() {
    return this.getFilteredNotes().length
  },

  cleanupTrash() {
    const thirtyDays = 30 * 24 * 60 * 60 * 1000
    const now = Date.now()
    noteState.notes = noteState.notes.filter(n => {
      if (n.isDeleted && n.deletedAt && (now - n.deletedAt > thirtyDays)) {
        return false
      }
      return true
    })
    saveNotes(noteState)
  }
}

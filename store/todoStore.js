import { reactive } from 'vue'
import { load, save, KEYS } from '../utils/storage'
import { uuid } from '../utils/helpers'

const DEFAULT_TODO_CATEGORIES = [
  {
    id: 'todo-folder-main',
    name: '我的待办',
    type: 'folder',
    icon: '●',
    color: '#6366F1',
    sortOrder: 0,
    children: [
      { id: 'todo-travel', name: '出行', icon: '✈', color: '#F59E0B', sortOrder: 0 },
      { id: 'todo-personal', name: '个人', icon: '◉', color: '#10B981', sortOrder: 1 },
      { id: 'todo-life', name: '生活', icon: '⌂', color: '#EC4899', sortOrder: 2 },
      { id: 'todo-work', name: '工作', icon: '◻', color: '#3B82F6', sortOrder: 3 }
    ]
  },
  {
    id: 'todo-uncategorized',
    name: '未分类',
    icon: '☰',
    color: '#9CA3AF',
    sortOrder: 1
  },
  {
    id: 'todo-favorites',
    name: '我的收藏',
    icon: '☆',
    color: '#F59E0B',
    sortOrder: 2,
    special: 'favorites'
  },
  {
    id: 'todo-trash',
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

function saveTodos(state) {
  save(KEYS.TODOS, state.todos)
}

function saveCategories(state) {
  save(KEYS.TODO_CATEGORIES, state.categories)
}

function loadCategories() {
  const saved = load(KEYS.TODO_CATEGORIES)
  if (saved && saved.length > 0) return saved
  save(KEYS.TODO_CATEGORIES, DEFAULT_TODO_CATEGORIES)
  return JSON.parse(JSON.stringify(DEFAULT_TODO_CATEGORIES))
}

function loadTodos() {
  return load(KEYS.TODOS) || []
}

export const todoState = reactive({
  todos: loadTodos(),
  categories: loadCategories(),
  currentCategoryId: 'all',
  viewMode: 'list',
  sortBy: 'createdAt',
  searchKeyword: '',
  isBatchMode: false,
  selectedIds: []
})

export const todoActions = {
  create(title, content, categoryId) {
    const now = Date.now()
    const checklist = content
      ? content.split('\n').filter(l => l.trim()).map(line => ({
        id: uuid(),
        text: line.replace(/^[-*]\s*/, '').trim(),
        checked: false
      }))
      : []

    const todo = {
      id: uuid(),
      title: title || '',
      content: content || '',
      categoryId: categoryId || 'todo-uncategorized',
      isFavorite: false,
      isDeleted: false,
      deletedAt: null,
      checklist,
      doneAt: null,
      reminder: null,
      createdAt: now,
      updatedAt: now
    }
    todoState.todos.unshift(todo)
    saveTodos(todoState)
    return todo
  },

  update(id, updates) {
    const idx = todoState.todos.findIndex(t => t.id === id)
    if (idx === -1) return null
    todoState.todos[idx] = {
      ...todoState.todos[idx],
      ...updates,
      updatedAt: Date.now()
    }
    const todo = todoState.todos[idx]
    if (todo.checklist && todo.checklist.length > 0 && todo.checklist.every(item => item.checked)) {
      todo.doneAt = Date.now()
    } else {
      todo.doneAt = null
    }
    saveTodos(todoState)
    return todoState.todos[idx]
  },

  remove(id) {
    const todo = todoState.todos.find(t => t.id === id)
    if (!todo) return
    todo.isDeleted = true
    todo.deletedAt = Date.now()
    saveTodos(todoState)
  },

  restore(id) {
    const todo = todoState.todos.find(t => t.id === id)
    if (!todo) return
    todo.isDeleted = false
    todo.deletedAt = null
    saveTodos(todoState)
  },

  permanentDelete(id) {
    todoState.todos = todoState.todos.filter(t => t.id !== id)
    saveTodos(todoState)
  },

  toggleFavorite(id) {
    const todo = todoState.todos.find(t => t.id === id)
    if (!todo) return
    todo.isFavorite = !todo.isFavorite
    todo.updatedAt = Date.now()
    saveTodos(todoState)
  },

  toggleCheckItem(todoId, itemId) {
    const todo = todoState.todos.find(t => t.id === todoId)
    if (!todo) return
    const item = todo.checklist.find(c => c.id === itemId)
    if (!item) return
    item.checked = !item.checked
    if (todo.checklist.every(c => c.checked)) {
      todo.doneAt = Date.now()
    } else {
      todo.doneAt = null
    }
    todo.updatedAt = Date.now()
    saveTodos(todoState)
  },

  addCheckItem(todoId, text) {
    const todo = todoState.todos.find(t => t.id === todoId)
    if (!todo) return
    todo.checklist.push({ id: uuid(), text, checked: false })
    todo.updatedAt = Date.now()
    saveTodos(todoState)
  },

  removeCheckItem(todoId, itemId) {
    const todo = todoState.todos.find(t => t.id === todoId)
    if (!todo) return
    todo.checklist = todo.checklist.filter(c => c.id !== itemId)
    todo.updatedAt = Date.now()
    saveTodos(todoState)
  },

  batchDelete(ids) {
    var trashId = getSpecialCategoryId(todoState.categories, 'trash')
    if (todoState.currentCategoryId === trashId) {
      ids.forEach(id => this.permanentDelete(id))
    } else {
      ids.forEach(id => this.remove(id))
    }
    todoState.isBatchMode = false
    todoState.selectedIds = []
  },

  batchMoveCategory(ids, categoryId) {
    ids.forEach(id => this.update(id, { categoryId }))
    todoState.isBatchMode = false
    todoState.selectedIds = []
  },

  toggleBatchSelect(id) {
    const idx = todoState.selectedIds.indexOf(id)
    if (idx > -1) {
      todoState.selectedIds.splice(idx, 1)
    } else {
      todoState.selectedIds.push(id)
    }
  },

  setViewMode(mode) {
    todoState.viewMode = mode
  },

  setSortBy(sortBy) {
    todoState.sortBy = sortBy
  },

  setCurrentCategory(id) {
    todoState.currentCategoryId = id
  },

  setSearchKeyword(keyword) {
    todoState.searchKeyword = keyword
  },

  addCategory(parentId, name, icon, color) {
    const newCat = {
      id: uuid(),
      name,
      icon: icon || '☰',
      color: color || '#6366F1',
      sortOrder: todoState.categories.length
    }
    if (parentId) {
      const parent = todoState.categories.find(c => c.id === parentId)
      if (parent && parent.children) {
        parent.children.push(newCat)
      }
    } else {
      todoState.categories.push(newCat)
    }
    saveCategories(todoState)
    return newCat
  },

  removeCategory(id) {
    const parent = todoState.categories.find(c => c.children && c.children.some(ch => ch.id === id))
    if (parent) {
      parent.children = parent.children.filter(ch => ch.id !== id)
    } else {
      todoState.categories = todoState.categories.filter(c => c.id !== id)
    }
    if (todoState.currentCategoryId === id) {
      todoState.currentCategoryId = 'all'
    }
    todoState.todos.forEach(t => {
      if (t.categoryId === id) t.categoryId = 'todo-uncategorized'
    })
    saveCategories(todoState)
    saveTodos(todoState)
  },

  renameCategory(id, name) {
    const flat = getFlatCategories(todoState.categories)
    const cat = flat.find(c => c.id === id)
    if (cat) {
      cat.name = name
      saveCategories(todoState)
    }
  },

  getFilteredTodos() {
    const { todos, currentCategoryId, searchKeyword, sortBy } = todoState
    const favoritesId = getSpecialCategoryId(todoState.categories, 'favorites')
    const trashId = getSpecialCategoryId(todoState.categories, 'trash')

    let filtered = [...todos]

    if (currentCategoryId === trashId) {
      filtered = filtered.filter(t => t.isDeleted)
    } else {
      filtered = filtered.filter(t => !t.isDeleted)
    }

    if (currentCategoryId === favoritesId) {
      filtered = filtered.filter(t => t.isFavorite)
    } else if (currentCategoryId !== 'all' && currentCategoryId !== trashId) {
      filtered = filtered.filter(t => t.categoryId === currentCategoryId)
    }

    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase()
      filtered = filtered.filter(t => {
        const titleMatch = (t.title || '').toLowerCase().includes(kw)
        const contentMatch = (t.content || '').toLowerCase().includes(kw)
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
    const flat = getFlatCategories(todoState.categories)
    return flat.find(c => c.id === id) || { id: 'todo-uncategorized', name: '未分类', icon: '☰', color: '#9CA3AF' }
  },

  getCurrentCategoryName() {
    if (todoState.currentCategoryId === 'all') return '全部待办'
    const cat = this.getCategoryById(todoState.currentCategoryId)
    return cat.name || '全部待办'
  },

  getTodoCount() {
    return this.getFilteredTodos().length
  },

  getProgress(todoId) {
    const todo = todoState.todos.find(t => t.id === todoId)
    if (!todo || !todo.checklist || todo.checklist.length === 0) return null
    const done = todo.checklist.filter(c => c.checked).length
    return { done, total: todo.checklist.length }
  },

  cleanupTrash() {
    const thirtyDays = 30 * 24 * 60 * 60 * 1000
    const now = Date.now()
    todoState.todos = todoState.todos.filter(t => {
      if (t.isDeleted && t.deletedAt && (now - t.deletedAt > thirtyDays)) {
        return false
      }
      return true
    })
    saveTodos(todoState)
  }
}

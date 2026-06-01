const KEYS = {
  NOTES: 'memento_notes',
  TODOS: 'memento_todos',
  CATEGORIES: 'memento_categories',
  TODO_CATEGORIES: 'memento_todo_categories',
  THEME: 'memento_theme',
  SETTINGS: 'memento_settings',
  TRASH: 'memento_trash',
  TODO_TRASH: 'memento_todo_trash'
}

export function load(key) {
  try {
    const raw = uni.getStorageSync(key)
    if (!raw) return null
    return JSON.parse(raw)
  } catch (e) {
    console.error(`[Storage] load failed for ${key}:`, e)
    return null
  }
}

export function save(key, data) {
  try {
    uni.setStorageSync(key, JSON.stringify(data))
    return true
  } catch (e) {
    console.error(`[Storage] save failed for ${key}:`, e)
    return false
  }
}

export function remove(key) {
  try {
    uni.removeStorageSync(key)
    return true
  } catch (e) {
    return false
  }
}

export { KEYS }

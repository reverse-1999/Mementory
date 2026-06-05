var STORAGE_VERSION = 1

var KEYS = {
  NOTES: 'memento_notes',
  TODOS: 'memento_todos',
  CATEGORIES: 'memento_categories',
  TODO_CATEGORIES: 'memento_todo_categories',
  THEME: 'memento_theme',
  SETTINGS: 'memento_settings',
  TRASH: 'memento_trash',
  TODO_TRASH: 'memento_todo_trash',
  VERSION: 'memento_storage_version'
}

export function load(key) {
  try {
    var raw = uni.getStorageSync(key)
    if (!raw) return null
    var data = JSON.parse(raw)
    if (data === null || data === undefined) return null
    return data
  } catch (e) {
    return null
  }
}

export function save(key, data) {
  if (data === null || data === undefined) {
    return false
  }
  try {
    uni.setStorageSync(key, JSON.stringify(data))
    return true
  } catch (e) {
    uni.showToast({ title: '存储空间不足，请清理数据', icon: 'none', duration: 2000 })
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

export function getStorageInfo() {
  try {
    var info = uni.getStorageInfoSync()
    return {
      currentSize: info.currentSize,
      limitSize: info.limitSize
    }
  } catch (e) {
    return { currentSize: 0, limitSize: 10240 }
  }
}

export { KEYS, STORAGE_VERSION }

import { reactive } from 'vue'
import { load, save, KEYS } from '../utils/storage'

export const THEMES = [
  { id: 'default', name: '素雅白', icon: '○', preview: '#F8F9FB', tabBg: '#FFFFFF', tabColor: '#9CA3AF', tabActive: '#6366F1' },
  { id: 'ink', name: '水墨风', icon: '◉', preview: '#F5F0EB', tabBg: '#F5F0EB', tabColor: '#A0988E', tabActive: '#4A4A4A' },
  { id: 'vintage', name: '复古风', icon: '▤', preview: '#FDF6E3', tabBg: '#FDF6E3', tabColor: '#B8A088', tabActive: '#B87333' },
  { id: 'healing', name: '治愈风', icon: '✦', preview: '#F0F9F4', tabBg: '#F0F9F4', tabColor: '#6EE7B7', tabActive: '#10B981' },
  { id: 'lavender', name: '薰衣草', icon: '◇', preview: '#F5F3FF', tabBg: '#F5F3FF', tabColor: '#A094C4', tabActive: '#A78BFA' },
  { id: 'sunset', name: '日落', icon: '◐', preview: '#FFF7ED', tabBg: '#FFF7ED', tabColor: '#FDBA74', tabActive: '#FB923C' }
]

function loadTheme() {
  return load(KEYS.THEME) || 'default'
}

export const themeState = reactive({
  current: loadTheme()
})

export const themeActions = {
  setTheme(themeId) {
    themeState.current = themeId
    save(KEYS.THEME, themeId)
    uni.$emit('themeChanged')
  },

  getCurrent() {
    return themeState.current
  },

  getCurrentThemeInfo() {
    return THEMES.find(t => t.id === themeState.current) || THEMES[0]
  }
}

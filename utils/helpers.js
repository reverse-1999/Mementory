export function uuid() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let id = ''
  for (let i = 0; i < 16; i++) {
    id += chars[Math.floor(Math.random() * chars.length)]
  }
  return `${Date.now().toString(36)}-${id}`
}

export function formatDate(timestamp, mode = 'full') {
  if (!timestamp) return ''
  const d = new Date(timestamp)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterday = today - 86400000
  const targetDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

  const H = String(d.getHours()).padStart(2, '0')
  const M = String(d.getMinutes()).padStart(2, '0')
  const Y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')

  let dayLabel
  if (targetDay === today) dayLabel = '今天'
  else if (targetDay === yesterday) dayLabel = '昨天'
  else dayLabel = `${Y}/${m}/${day}`

  if (mode === 'short') return dayLabel
  return `${dayLabel} ${H}:${M}`
}

export function getTimePeriod(hour) {
  if (hour >= 0 && hour < 5) return '凌晨'
  if (hour >= 5 && hour < 8) return '早上'
  if (hour >= 8 && hour < 11) return '上午'
  if (hour >= 11 && hour < 13) return '中午'
  if (hour >= 13 && hour < 17) return '下午'
  if (hour >= 17 && hour < 19) return '晚上'
  return '午夜'
}

export function getTimePeriodFromTimestamp(ts) {
  const d = new Date(ts)
  return getTimePeriod(d.getHours())
}

export function extractFirstSentence(text) {
  if (!text || !text.trim()) return ''
  const cleaned = text.replace(/^[\s\n\r]+/, '')
  const match = cleaned.match(/^(.+?)[。！？\n.!?]/)
  if (match) return match[1].trim()
  if (cleaned.length > 30) return cleaned.substring(0, 30) + '...'
  return cleaned.trim()
}

export function highlightText(text, keyword) {
  if (!keyword || !text) return [{ text: text || '', highlight: false }]
  const regex = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  const parts = text.split(regex)
  return parts.map(part => ({
    text: part,
    highlight: regex.test(part) || (keyword && part.toLowerCase() === keyword.toLowerCase())
  }))
}

export function getContentPreview(content, maxLen = 50) {
  if (!content) return ''
  const cleaned = content
    .replace(/\[图片\]|\[语音\]|\[链接\]\s*\S*/g, '')
    .replace(/[*_#\[\]\(\)~`>\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (cleaned.length <= maxLen) return cleaned
  return cleaned.substring(0, maxLen) + '...'
}

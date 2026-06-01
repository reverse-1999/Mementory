var STYLES = {
  strong: 'font-weight:bold;',
  em: 'font-style:italic;',
  del: 'text-decoration:line-through;color:var(--memo-text-tertiary,#9CA3AF);',
  code: 'font-family:monospace;background:var(--memo-divider,#F3F4F6);color:var(--memo-primary,#6366F1);padding:2rpx 8rpx;border-radius:6rpx;font-size:0.9em;',
  a: 'color:var(--memo-primary,#6366F1);text-decoration:underline;',
  img: 'max-width:100%;border-radius:8rpx;margin:8rpx 0;',
  pre: 'background:var(--memo-md-edit-bg,#EEF2FF);color:var(--memo-md-edit-text,#1F2937);border-radius:12rpx;padding:20rpx;margin:12rpx 0;overflow-x:auto;font-family:monospace;line-height:1.6;',
  bq: 'border-left:6rpx solid var(--memo-primary,#6366F1);padding:12rpx 24rpx;margin:8rpx 0;background:var(--memo-primary-light,#EEF2FF);border-radius:0 12rpx 12rpx 0;color:var(--memo-text-secondary,#6B7280);',
  p: 'line-height:1.9;margin:4rpx 0;',
  h1: 'font-size:40rpx;font-weight:bold;line-height:1.4;margin:16rpx 0 8rpx;',
  h2: 'font-size:36rpx;font-weight:bold;line-height:1.4;margin:14rpx 0 6rpx;',
  h3: 'font-size:32rpx;font-weight:bold;line-height:1.4;margin:12rpx 0 6rpx;',
  h4: 'font-size:30rpx;font-weight:bold;line-height:1.4;margin:10rpx 0 4rpx;',
  h5: 'font-size:28rpx;font-weight:bold;line-height:1.4;margin:8rpx 0 4rpx;',
  h6: 'font-size:26rpx;font-weight:bold;line-height:1.4;margin:6rpx 0 4rpx;color:var(--memo-text-secondary,#6B7280);',
  ul: 'list-style-type:disc;padding-left:32rpx;margin:4rpx 0;',
  ol: 'list-style-type:decimal;padding-left:32rpx;margin:4rpx 0;',
  li: 'line-height:1.8;margin:2rpx 0;',
  hr: 'height:0;border:none;border-top:1rpx solid var(--memo-border,#E5E7EB);margin:16rpx 0;'
}

function el(name, children, extraStyle) {
  var style = (STYLES[name] || '') + (extraStyle || '')
  if (name === 'img') {
    return { name: 'img', attrs: { src: extraStyle || '', style: STYLES.img } }
  }
  return { name: name, attrs: { style: style }, children: children }
}

function imgNode(src) {
  return { name: 'img', attrs: { src: src, style: STYLES.img } }
}

function aNode(href, text) {
  return { name: 'a', attrs: { href: href, style: STYLES.a }, children: [txt(text)] }
}

function txt(t) {
  return { type: 'text', text: String(t) }
}

export function parseMarkdown(md) {
  if (!md || !String(md).trim()) return [el('p', [txt('')])]
  var lines = String(md).split('\n')
  var nodes = []
  var i = 0

  while (i < lines.length) {
    var line = lines[i]

    if (!line) { i++; continue }

    if (/^```/.test(line)) {
      var codeLines = []
      i++
      while (i < lines.length && !/^```/.test(lines[i])) {
        codeLines.push(lines[i])
        i++
      }
      i++
      nodes.push(el('pre', [el('code', [txt(codeLines.join('\n'))])]))
      continue
    }

    if (/^>\s?/.test(line)) {
      var quoteLines = []
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''))
        i++
      }
      nodes.push(el('blockquote', parseMarkdown(quoteLines.join('\n')), STYLES.bq))
      continue
    }

    if (/^[\-\*\+]\s+/.test(line)) {
      var items = []
      while (i < lines.length && /^[\-\*\+]\s+/.test(lines[i])) {
        items.push(el('li', parseInline(lines[i].replace(/^[\-\*\+]\s+/, ''))))
        i++
      }
      nodes.push(el('ul', items))
      continue
    }

    if (/^\d+\.\s+/.test(line)) {
      var olItems = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        olItems.push(el('li', parseInline(lines[i].replace(/^\d+\.\s+/, ''))))
        i++
      }
      nodes.push(el('ol', olItems))
      continue
    }

    var hm = line.match(/^(#{1,6})\s+(.+)$/)
    if (hm) {
      nodes.push(el('h' + hm[1].length, parseInline(hm[2])))
      i++
      continue
    }

    if (/^[\-\*_]{3,}$/.test(line.trim())) {
      nodes.push({ name: 'hr', attrs: { style: STYLES.hr } })
      i++
      continue
    }

    var paraLines = []
    while (i < lines.length && lines[i].trim() &&
           !/^(#{1,6}\s|```|[\-\*\+]\s|\d+\.\s|>\s?|[\-\*_]{3,}$)/.test(lines[i])) {
      paraLines.push(lines[i])
      i++
    }
    if (paraLines.length > 0) {
      nodes.push(el('p', parseInline(paraLines.join('\n'))))
    }
  }

  return nodes.length > 0 ? nodes : [el('p', [txt('')])]
}

function parseInline(text) {
  if (!text) return [txt('')]
  var children = []
  var lastIndex = 0
  var regex = /!\[([^\]]*)\]\(([^)]+)\)|\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*(.+?)\*\*|~~(.+?)~~|\*([^*\n]+)\*/g
  var match
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      children.push(txt(text.slice(lastIndex, match.index)))
    }
    if (match[1] !== undefined) {
      children.push(imgNode(match[2]))
    } else if (match[3] !== undefined) {
      children.push(aNode(match[4], match[3]))
    } else if (match[5] !== undefined) {
      children.push(el('code', [txt(match[5])]))
    } else if (match[6] !== undefined) {
      children.push(el('strong', parseInline(match[6])))
    } else if (match[7] !== undefined) {
      children.push(el('del', parseInline(match[7])))
    } else if (match[8] !== undefined) {
      children.push(el('em', parseInline(match[8])))
    }
    lastIndex = regex.lastIndex
  }
  if (lastIndex < text.length) {
    children.push(txt(text.slice(lastIndex)))
  }
  return children.length > 0 ? children : [txt('')]
}

export function stripMarkdown(md) {
  if (!md) return ''
  return String(md)
    .replace(/```[\s\S]*?```/g, '')
    .replace(/#{1,6}\s+/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[\-\*\+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[\-\*_]{3,}$/gm, '')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

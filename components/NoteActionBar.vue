<template>
  <view class="action-bar" @click.stop>
    <view class="action-bar__icons">
      <view class="action-bar__icon" @click="toggleShare">
        <text class="action-bar__icon-symbol">◈</text>
        <text class="action-bar__icon-label">分享</text>
      </view>
      <view class="action-bar__icon" @click="onFavorite">
        <text class="action-bar__icon-symbol" :class="{ 'action-bar__icon-symbol--active': isFav }">{{ isFav ? '★' : '☆' }}</text>
        <text class="action-bar__icon-label">{{ isFav ? '已收藏' : '收藏' }}</text>
      </view>
      <view class="action-bar__icon" @click="onDelete">
        <text class="action-bar__icon-symbol action-bar__icon-symbol--danger">🗑</text>
        <text class="action-bar__icon-label">删除</text>
      </view>
      <view class="action-bar__icon" @click="onMore">
        <text class="action-bar__icon-symbol">⋯</text>
        <text class="action-bar__icon-label">更多</text>
      </view>
    </view>

    <view v-if="showShare" class="action-bar__share-overlay" @click="showShare = false">
      <view class="action-bar__share-panel" @click.stop>
        <view class="action-bar__share-header">
          <text class="action-bar__share-title">分享笔记</text>
          <text class="action-bar__share-close" @click="showShare = false">✕</text>
        </view>

        <view class="action-bar__share-tabs">
          <view
            class="action-bar__share-tab"
            :class="{ 'action-bar__share-tab--active': shareType === 'image' }"
            @click="shareType = 'image'"
          >
            <text>图片形式</text>
          </view>
          <view
            class="action-bar__share-tab"
            :class="{ 'action-bar__share-tab--active': shareType === 'text' }"
            @click="shareType = 'text'"
          >
            <text>文本形式</text>
          </view>
          <view
            class="action-bar__share-tab"
            :class="{ 'action-bar__share-tab--active': shareType === 'card' }"
            @click="shareType = 'card'"
          >
            <text>笔记形式</text>
          </view>
          <view
            class="action-bar__share-tab"
            :class="{ 'action-bar__share-tab--active': shareType === 'wechat' }"
            @click="shareType = 'wechat'"
          >
            <text>微信分享</text>
          </view>
        </view>

        <view class="action-bar__share-preview">
          <view v-if="shareType === 'image'" class="action-bar__share-card-image">
            <canvas canvas-id="shareCanvas" class="action-bar__share-canvas"></canvas>
            <image v-if="shareImagePath" :src="shareImagePath" mode="aspectFit" class="action-bar__share-result"></image>
            <view v-if="!shareImagePath" class="action-bar__share-card-bg">
              <text class="action-bar__share-card-watermark">Mementory</text>
              <text class="action-bar__share-card-title">{{ note.title || '无标题' }}</text>
              <text class="action-bar__share-card-content">{{ contentPreview }}</text>
              <text class="action-bar__share-card-date">{{ formatDate(note.createdAt, 'full') }}</text>
            </view>
          </view>

          <view v-if="shareType === 'text'" class="action-bar__share-text-preview">
            <text class="action-bar__share-text-title">{{ note.title || '无标题' }}</text>
            <text class="action-bar__share-text-body">{{ note.content || '暂无内容' }}</text>
          </view>

          <view v-if="shareType === 'card'" class="action-bar__share-card-preview">
            <view class="action-bar__share-mini-card">
              <text class="action-bar__share-mini-title">{{ note.title || '无标题' }}</text>
              <view class="action-bar__share-mini-meta">
                <text>{{ formatDate(note.createdAt, 'short') }}</text>
                <text> · </text>
                <text>{{ getTimePeriodFromTimestamp(note.createdAt) }}</text>
              </view>
              <text class="action-bar__share-mini-content">{{ contentPreview }}</text>
            </view>
          </view>

          <view v-if="shareType === 'wechat'" class="action-bar__share-wechat-preview">
            <text class="action-bar__share-wechat-icon">💬</text>
            <text class="action-bar__share-wechat-title">发送给微信好友</text>
            <text class="action-bar__share-wechat-desc">好友将看到笔记标题和内容预览</text>
          </view>
        </view>

        <view class="action-bar__share-actions">
          <button v-if="shareType === 'wechat'" class="action-bar__share-btn action-bar__share-btn--primary" open-type="share">
            发送给朋友
          </button>
          <view v-else class="action-bar__share-btn" @click="doShare">确认分享</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { formatDate, getTimePeriodFromTimestamp, getContentPreview } from '../utils/helpers'
import { stripMarkdown } from '../utils/markdownParser'

export default {
  name: 'NoteActionBar',
  props: {
    note: { type: Object, required: true },
    isFavorite: { type: Boolean, default: false }
  },
  emits: ['favorite', 'delete', 'more', 'share'],
  setup() {
    return { formatDate, getTimePeriodFromTimestamp }
  },
  data() {
    return {
      showShare: false,
      shareType: 'image',
      shareImagePath: '',
      isFav: false
    }
  },
  computed: {
    contentPreview() {
      return getContentPreview(stripMarkdown(this.note.content), 80)
    }
  },
  watch: {
    isFavorite: {
      immediate: true,
      handler(val) { this.isFav = val }
    }
  },
  methods: {
    toggleShare() {
      this.showShare = !this.showShare
      this.shareType = 'image'
      this.shareImagePath = ''
    },
    onFavorite() {
      this.$emit('favorite')
    },
    onDelete() {
      this.$emit('delete')
    },
    onMore() {
      this.$emit('more')
    },
    doShare() {
      var shareData = {
        title: this.note.title || '无标题',
        content: this.note.content || '',
        type: this.shareType
      }
      var self = this
      if (this.shareType === 'text') {
        uni.setClipboardData({
          data: shareData.title + '\n\n' + stripMarkdown(shareData.content),
          success: function() {
            uni.showToast({ title: '已复制到剪贴板', icon: 'none' })
          }
        })
        self.showShare = false
      } else {
        self.drawShareCard(self.shareType, function(imagePath) {
          if (imagePath) {
            self.shareImagePath = imagePath
            self.$emit('share', shareData)
            uni.saveImageToPhotosAlbum({
              filePath: imagePath,
              success: function() {
                uni.showToast({ title: '已保存到相册', icon: 'success' })
                self.showShare = false
                self.shareImagePath = ''
              },
              fail: function() {
                uni.showToast({ title: '已生成图片', icon: 'none' })
                self.showShare = false
                self.shareImagePath = ''
              }
            })
          } else {
            uni.showToast({ title: '生成失败', icon: 'none' })
          }
        })
      }
    },
    drawShareCard(type, callback) {
      var self = this
      var ctx = uni.createCanvasContext('shareCanvas', this)
      var w = 280
      var h = type === 'card' ? 200 : 340
      var title = self.note.title || '无标题'
      var preview = getContentPreview(stripMarkdown(self.note.content), 100)
      var dateStr = formatDate(self.note.createdAt, 'full')

      ctx.setFillStyle('#6366F1')
      ctx.fillRect(0, 0, w, h)

      var gradient = ctx.createLinearGradient(0, 0, 0, h)
      gradient.addColorStop(0, '#6366F1')
      gradient.addColorStop(1, '#EC4899')
      ctx.setFillStyle(gradient)
      ctx.fillRect(0, 0, w, h)

      ctx.setFillStyle('rgba(255,255,255,0.6)')
      ctx.setFontSize(10)
      ctx.setTextAlign('center')
      ctx.fillText('M E M E N T O R Y', w / 2, 30)

      ctx.setFillStyle('#FFFFFF')
      ctx.setFontSize(type === 'card' ? 16 : 20)
      ctx.setTextAlign('center')
      var lines = self.wrapText(ctx, title, w - 32)
      var y = type === 'card' ? 60 : 70
      lines.forEach(function(line) {
        ctx.fillText(line, w / 2, y)
        y += 22
      })

      ctx.setFillStyle('rgba(255,255,255,0.85)')
      ctx.setFontSize(12)
      ctx.setTextAlign('center')
      var pLines = self.wrapText(ctx, preview, w - 40)
      y += 10
      pLines.forEach(function(line) {
        if (y < h - 30) {
          ctx.fillText(line, w / 2, y)
          y += 16
        }
      })

      ctx.setFillStyle('rgba(255,255,255,0.5)')
      ctx.setFontSize(10)
      ctx.setTextAlign('center')
      ctx.fillText(dateStr, w / 2, h - 16)

      ctx.draw(false, function() {
        setTimeout(function() {
          uni.canvasToTempFilePath({
            canvasId: 'shareCanvas',
            width: w,
            height: h,
            destWidth: w * 2,
            destHeight: h * 2,
            success: function(res) {
              callback(res.tempFilePath)
            },
            fail: function() {
              callback(null)
            }
          }, self)
        }, 300)
      })
    },
    wrapText(ctx, text, maxWidth) {
      var lines = []
      var currentLine = ''
      for (var i = 0; i < text.length; i++) {
        var testLine = currentLine + text[i]
        var metrics = ctx.measureText(testLine)
        if (metrics.width > maxWidth && currentLine) {
          lines.push(currentLine)
          currentLine = text[i]
        } else {
          currentLine = testLine
        }
      }
      if (currentLine) lines.push(currentLine)
      return lines
    }
  }
}
</script>

<style scoped>
.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--memo-bg-secondary);
  border-top: 1rpx solid var(--memo-border);
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 100;
}

.action-bar__icons {
  display: flex;
  justify-content: space-around;
  padding: 16rpx 0;
}

.action-bar__icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
  padding: 12rpx 28rpx;
  border-radius: 12rpx;
  transition: background 0.15s;
}

.action-bar__icon:active {
  background: var(--memo-search-bg);
}

.action-bar__icon-symbol {
  font-size: 36rpx;
  width: 48rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
  color: var(--memo-text);
}

.action-bar__icon-symbol--active {
  color: var(--memo-accent);
}

.action-bar__icon-symbol--danger {
  color: var(--memo-text);
}

.action-bar__icon-label {
  font-size: 20rpx;
  color: var(--memo-text-tertiary);
}

.action-bar__share-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.45);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.action-bar__share-panel {
  width: 100%;
  max-height: 80vh;
  background: var(--memo-bg-secondary);
  border-radius: 32rpx 32rpx 0 0;
  padding: 28rpx 28rpx 40rpx;
  display: flex;
  flex-direction: column;
}

.action-bar__share-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.action-bar__share-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--memo-text);
}

.action-bar__share-close {
  font-size: 32rpx;
  color: var(--memo-text-tertiary);
  padding: 8rpx;
}

.action-bar__share-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.action-bar__share-tab {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  border-radius: 12rpx;
  background: var(--memo-search-bg);
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
  transition: all 0.2s;
}

.action-bar__share-tab--active {
  background: var(--memo-primary-light);
  color: var(--memo-primary);
  font-weight: 600;
}

.action-bar__share-preview {
  margin-bottom: 24rpx;
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 320rpx;
}

.action-bar__share-card-image {
  width: 100%;
}

.action-bar__share-canvas {
  width: 0;
  height: 0;
  overflow: hidden;
}

.action-bar__share-result {
  width: 100%;
  max-height: 400rpx;
  border-radius: 24rpx;
}

.action-bar__share-card-bg {
  background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%);
  border-radius: 24rpx;
  padding: 40rpx 32rpx;
  min-height: 300rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.action-bar__share-card-watermark {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.6);
  letter-spacing: 4rpx;
  margin-bottom: 24rpx;
}

.action-bar__share-card-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
  text-align: center;
  margin-bottom: 16rpx;
}

.action-bar__share-card-content {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
  text-align: center;
  line-height: 1.6;
  margin-bottom: 20rpx;
}

.action-bar__share-card-date {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.5);
}

.action-bar__share-text-preview {
  background: var(--memo-bg);
  border-radius: 16rpx;
  padding: 28rpx;
  width: 100%;
  min-height: 300rpx;
}

.action-bar__share-text-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--memo-text);
  display: block;
  margin-bottom: 16rpx;
}

.action-bar__share-text-body {
  font-size: 28rpx;
  color: var(--memo-text-secondary);
  line-height: 1.8;
  display: block;
  white-space: pre-wrap;
}

.action-bar__share-card-preview {
  width: 100%;
}

.action-bar__share-mini-card {
  background: var(--memo-card-bg);
  border-radius: 16rpx;
  box-shadow: var(--memo-card-shadow);
  padding: 32rpx;
  width: 100%;
}

.action-bar__share-mini-title {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--memo-text);
  display: block;
  margin-bottom: 10rpx;
}

.action-bar__share-mini-meta {
  font-size: 22rpx;
  color: var(--memo-text-tertiary);
  display: flex;
  margin-bottom: 14rpx;
}

.action-bar__share-mini-content {
  font-size: 26rpx;
  color: var(--memo-text-secondary);
  line-height: 1.6;
  display: block;
}

.action-bar__share-actions {
  padding-top: 8rpx;
}

.action-bar__share-btn {
  background: var(--memo-primary);
  border-radius: 14rpx;
  padding: 24rpx 0;
  text-align: center;
  font-size: 28rpx;
  font-weight: 600;
  color: #FFFFFF;
}

.action-bar__share-btn--primary {
  background: #07C160;
}

.action-bar__share-btn:active {
  opacity: 0.85;
}

.action-bar__share-wechat-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300rpx;
  background: #F0FFF4;
  border-radius: 16rpx;
  padding: 40rpx;
}

.action-bar__share-wechat-icon {
  font-size: 64rpx;
  margin-bottom: 16rpx;
}

.action-bar__share-wechat-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #07C160;
  margin-bottom: 8rpx;
}

.action-bar__share-wechat-desc {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
}
</style>

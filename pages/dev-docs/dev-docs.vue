<template>
  <view class="dev-docs" :class="'theme-' + currentTheme">
    <view class="dev-docs__content">
      <text class="dev-docs__title">Mementory 开发文档</text>
      <text class="dev-docs__version">版本 1.0.0</text>

      <text class="dev-docs__h2">功能模块</text>

      <text class="dev-docs__h3">1. 笔记管理</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">创建/编辑：</text>pages/editor/editor.vue，通过 type=note 区分，复用同一编辑器。新建时自动生成 UUID，标题自动取正文首句 (extractFirstSentence)。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">删除：</text>软删除机制，移至"最近删除"分类保留 30 天，到期自动清理 (cleanupTrash 在 onShow 中调用)。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">收藏：</text>toggleFavorite 切换 isFavorite 字段，收藏分类 (cat-favorites) 为特殊分类过滤。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">图片：</text>插入时通过 getFileSystemManager().readFileSync 转 base64 存入 images 数组，编辑器显示 160rpx 缩略图网格。列表卡片显示前 3 张缩略图，点击全屏预览。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">文字样式：</text>noteData.textStyle 包含 bold/italic/underline/align/fontSize/color，EditorToolbar 组件操作，Textarea 通过 :style 动态绑定。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">链接/语音：</text>链接弹窗输入 URL 存入 links 数组；录音通过 RecorderManager 10 秒录音存入 audio 对象。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">视图模式：</text>store 中 viewMode 控制 grid/list，列表单列卡片 vs 宫格双列卡片。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">批量操作：</text>长按 → 批量模式 (isBatchMode)，勾选条目后批量删除或移动分类。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">排序：</text>sortBy 支持 updatedAt (编辑时间) 和 createdAt (创建时间)。</text>

      <text class="dev-docs__h3">2. 待办清单</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">创建/编辑：</text>editor.vue type=todo 分支，包含 checklist 数组 (id/text/checked)，绑定 v-model 实时编辑。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">勾选：</text>toggleCheckItem 切换单项 checked，全部完成后自动设置 doneAt 时间戳。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">进度：</text>todoActions.getProgress(todoId) 返回 { done, total }，TodoCard 渲染进度条。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">数据格式：</text>checklist JSON 直接存储，编辑时浅拷贝避免直接修改响应式数据。</text>

      <text class="dev-docs__h3">3. 分类系统</text>
      <text class="dev-docs__li">分类支持两级：文件夹 (type: 'folder') 包含 children 数组，子分类无 children。笔记和待办各有独立的分类树。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">特殊分类：</text>favorites (收藏)、trash (最近删除) 由 special 字段标记，过滤逻辑在 getFilteredNotes/getFilteredTodos 中处理。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">默认分类：</text>我的笔记/我的待办 (文件夹)、未分类、我的收藏、最近删除。分类数据持久化在 CATEGORIES/TODO_CATEGORIES key 中。</text>

      <text class="dev-docs__h3">4. 主题换肤</text>
      <text class="dev-docs__li">6 套主题：素雅白(default)、水墨风(ink)、复古风(vintage)、治愈风(healing)、薰衣草(lavender)、日落(sunset)。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">机制：</text>App.vue page 定义 CSS 变量默认值 (--memo-bg, --memo-text, --memo-primary 等 20+ 变量)。各页面根 view 动态添加 class theme-xxx，通过 themeStore.js 管理当前主题 ID。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">扩展新主题：</text>App.vue 加一组 .theme-new { } 变量覆盖 + themeStore.js THEMES 数组加一条配置即可。</text>

      <text class="dev-docs__h3">5. 搜索</text>
      <text class="dev-docs__li">pages/search/search.vue，通过 query source=notes|todos 区分来源，复用同一页面。</text>
      <text class="dev-docs__li">输入时实时过滤，优先匹配标题 (标题匹配的条目排前面)。关键词高亮通过 helpers.js 的 highlightText 函数拆分为文本片段。</text>

      <text class="dev-docs__h3">6. 设置</text>
      <text class="dev-docs__li">pages/settings/settings.vue：主题切换、笔记分类管理、待办分类管理、添加分类、开发文档入口。</text>

      <text class="dev-docs__h3">7. 自定义底栏</text>
      <text class="dev-docs__li">微信原生 TabBar 字体不可控，改为固定底栏：index.vue 和 todos.vue 各嵌入 .memo-tabbar 组件，通过 uni.hideTabBar() 隐藏原生栏，uni.switchTab 正常跳转。</text>
      <text class="dev-docs__li">选中态：36rpx / 800 字重 / --memo-primary 色；未选中：32rpx / 500 / --memo-text-tertiary。</text>

      <text class="dev-docs__h2">数据存储</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">存储方式：</text>uni.setStorageSync / getStorageSync，storage.js 封装 load/save 函数，所有 key 通过 KEYS 常量统一管理。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">存储 Keys：</text>NOTES (笔记), CATEGORIES (笔记分类), TODOS (待办), TODO_CATEGORIES (待办分类), THEME (当前主题)。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">响应式：</text>store 模块使用 Vue 3 reactive() 包裹数据，页面通过 computed 消费过滤结果，actions 修改后同步 save。</text>
      <text class="dev-docs__li"><text class="dev-docs__strong">注意事项：</text>base64 图片会增大存储体积，微信 Storage 单条上限 1MB，建议控制图片数量和尺寸。</text>

      <text class="dev-docs__h2">关键文件索引</text>
      <text class="dev-docs__code">store/noteStore.js     — 笔记 CRUD、过滤、排序、批量操作
store/todoStore.js     — 待办 CRUD、checklist 操作、进度
store/themeStore.js     — 主题切换、THEMES 配置

utils/helpers.js        — uuid, formatDate, getTimePeriod,
                          extractFirstSentence, highlightText,
                          getContentPreview (自动过滤占位符)

utils/storage.js        — load/save 封装 + KEYS 常量

components/NoteCard     — 笔记卡片 (支持 grid/list/批量/图片缩略图)
components/TodoCard     — 待办卡片 (checklist 勾选 + 进度条)
components/CategoryDropdown — 分类下拉选择器
components/EditorToolbar — 富文本工具栏 (图片/链接/语音/样式)
components/TopMenu      — 右上角操作菜单 (视图/排序/批量/设置)
components/StylePanel   — 文字样式面板 (字号/颜色/对齐)
components/FloatingButton — 右下角悬浮新建按钮</text>

      <view class="dev-docs__footer">
        <text class="dev-docs__footer-text">Mementory © 2026</text>
      </view>
    </view>
  </view>
</template>

<script>
import { themeActions } from '../../store/themeStore'

export default {
  data() {
    return {
      currentTheme: 'default'
    }
  },
  onShow() {
    this.currentTheme = themeActions.getCurrent()
  }
}
</script>

<style scoped>
.dev-docs {
  min-height: 100vh;
  background: var(--memo-bg);
}

.dev-docs__content {
  padding: 32rpx 28rpx 80rpx;
}

.dev-docs__title {
  font-size: 40rpx;
  font-weight: 800;
  color: var(--memo-text);
  display: block;
  margin-bottom: 8rpx;
}

.dev-docs__version {
  font-size: 26rpx;
  color: var(--memo-text-tertiary);
  display: block;
  margin-bottom: 40rpx;
}

.dev-docs__h2 {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--memo-text);
  display: block;
  margin-top: 36rpx;
  margin-bottom: 16rpx;
  padding-bottom: 12rpx;
  border-bottom: 2rpx solid var(--memo-primary);
}

.dev-docs__h3 {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--memo-text-secondary);
  display: block;
  margin-top: 20rpx;
  margin-bottom: 10rpx;
}

.dev-docs__li {
  font-size: 26rpx;
  color: var(--memo-text-secondary);
  line-height: 1.8;
  display: block;
  padding-left: 16rpx;
  margin-bottom: 6rpx;
}

.dev-docs__li::before {
  content: '• ';
  color: var(--memo-primary);
}

.dev-docs__strong {
  font-weight: 600;
  color: var(--memo-text);
}

.dev-docs__code {
  font-size: 22rpx;
  color: var(--memo-text-secondary);
  font-family: 'Menlo', 'Monaco', 'Courier New', monospace;
  line-height: 1.7;
  display: block;
  background: var(--memo-search-bg);
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  margin: 8rpx 0 16rpx;
  white-space: pre-wrap;
  word-break: break-all;
}

.dev-docs__footer {
  margin-top: 60rpx;
  text-align: center;
}

.dev-docs__footer-text {
  font-size: 24rpx;
  color: var(--memo-text-tertiary);
}
</style>

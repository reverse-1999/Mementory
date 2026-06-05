# Mementory — Project Proposal

## 1. 项目概述

**Mementory** 是一款基于 uni-app (Vue 3) 构建的微信小程序笔记应用，致力于提供优雅的 Markdown 写作与阅读体验，配合多主题视觉、笔记管理、分享导出等功能，打造个人知识记录工具。

- 项目名: Mementory
- 技术栈: uni-app (Vue 3 Composition API) → mp-weixin
- 数据层: reactive() 响应式存储 + localStorage 持久化
- 版本: 1.0.0
- 目标: 为用户提供一个美观、结构化、可预览的移动端 Markdown 笔记工具

## 2. 项目架构

```
Memento/
├── App.vue                  # 全局样式 (6 套主题 CSS 变量)
├── main.js                  # 入口
├── pages.json               # 路由配置 + tabBar
├── manifest.json             # 应用配置
│
├── pages/                   # 页面模块
│   ├── index/               # 首页笔记列表 (宫格 / 列表双视图)
│   ├── editor/              # 笔记编辑器 (阅读态 + 编辑态 + Markdown 预览)
│   ├── todos/               # 待办事项
│   ├── search/              # 全文搜索 (关键词高亮)
│   ├── settings/            # 主题切换
│   └── dev-docs/            # 开发文档
│
├── components/              # 可复用组件
│   ├── NoteCard.vue         # 笔记卡片 (列表 / 宫格双模式)
│   ├── NoteActionBar.vue    # 阅读态底栏 (分享 / 收藏 / 删除 / 更多)
│   ├── EditorToolbar.vue    # 编辑态底栏 (图片 / 链接 / 加粗 / 代码块)
│   ├── StylePanel.vue       # 文字样式面板 (B/I/U/对齐/字号/颜色)
│   ├── TodoCard.vue         # 待办卡片
│   ├── CategoryDropdown.vue # 分类下拉
│   ├── FloatingButton.vue   # 悬浮新建按钮
│   └── TopMenu.vue          # 顶部菜单
│
├── store/                   # 状态管理
│   ├── noteStore.js         # 笔记 CRUD、分类、收藏、回收站 (30 天清理)
│   ├── todoStore.js         # 待办事项管理
│   └── themeStore.js        # 6 套主题切换
│
├── utils/                   # 工具函数
│   ├── markdownParser.js    # 轻量 Markdown → rich-text nodes 解析器
│   ├── helpers.js           # 日期格式化 / UUID / 文本截取 / 高亮
│   └── storage.js           # localStorage 封装
│
└── custom-tab-bar/          # 自定义底部 TabBar
```

## 3. 核心功能

### 3.1 笔记管理
- **分类体系**: 文件夹式分类（我的笔记 > 旅游/个人/生活/工作）+ 未分类 + 收藏箱 + 回收站
- **双视图**: 列表视图 / 宫格视图（每行两列等宽等高）
- **批量操作**: 长按进入多选模式，支持批量删除、移动分类
- **回收站**: 30 天自动清理
- **搜索**: 全文搜索 + 关键词高亮

### 3.2 Markdown 编辑器
- **编辑 / 预览双模式**: 顶部 meta-bar 切换，当前模式加粗高亮
- **编辑模式**: 主题色浅底 + 等宽字体 textarea，输入 Markdown 源码
- **预览模式**: 轻量解析器将 MD 转换为 `<rich-text>` nodes 渲染
- **结构化语法支持**:

| 语法 | 写法 | 预览效果 |
|------|------|----------|
| 标题 h1-h6 | `# ~ ######` | 6 级大小 + 粗体 |
| 粗体 | `**text**` | font-weight: bold |
| 斜体 | `*text*` | font-style: italic |
| 删除线 | `~~text~~` | text-decoration: line-through |
| 行内代码 | `` `code` `` | 灰底 + 主题色等宽字 |
| 代码块 | ` ``` ` ... ` ``` ` | 圆角卡片底色 |
| 引用 | `> text` | 紫色左边框 |
| 无序/有序列表 | `- / 1.` | 原生列表样式 |
| 表格 | `| col | col |` | 完整 table/th/td 渲染 |
| 任务列表 | `- [ ] / - [x]` | ☐ / ☑ 符号 |
| 链接 / 图片 | `[text](url)` / `![alt](url)` | 可点击链接 / 圆角图片 |
| 分割线 | `---` | 细线 |
| Markdown 嵌套 | 引用内含粗体等 | 递归解析 |

### 3.3 底部工具栏 (EditorToolbar)
- 🖼 图片: 系统相册选择 → base64 存储
- 🔗 链接: 双弹窗输入 (文字 + 地址) → `[文字](url)` 插入
- B 加粗: `**粗体文字**` 插入
- { } 代码块: ` ``` ` 块插入

### 3.4 阅读态交互 (NoteActionBar)
- **分享**: 三模式面板 — 图片形式 (Canvas 渐变卡片 → 保存相册) / 文本形式 (strip Markdown → 复制剪贴板) / 笔记卡片形式
- **收藏**: 切换收藏状态
- **删除**: 移到回收站，30 天可恢复
- **更多**: 导出 Markdown 文件 (writeFile → shareFileMessage 发送给微信好友)

### 3.5 辅助功能
- **阅读时间估算**: 编辑态 meta-bar 显示 "约 X 分钟"
- **TOC 目录**: 预览模式自动提取 h1-h3 标题，可折叠展开
- **代码块一键复制**: 预览模式代码块旁出现 "复制" 按钮，调起剪贴板
- **草稿自动保存**: 编辑中退出应用时自动存储草稿，下次新建笔记时弹窗询问恢复
- **Markdown 文件导出**: 写入临时目录 → 微信分享面板发送 .md 文件

### 3.6 多主题系统
6 套主题通过 CSS 自定义属性驱动，全局切换即时生效：

| ID | 名称 | 主色调 |
|----|------|--------|
| default | 素雅白 | #6366F1 紫罗兰 |
| ink | 水墨风 | #4A4A4A 墨灰 |
| vintage | 复古风 | #B87333 古铜 |
| healing | 治愈风 | #10B981 薄荷绿 |
| lavender | 薰衣草 | #A78BFA 淡紫 |
| sunset | 日落 | #FB923C 暖橙 |

## 4. 数据流

```
用户操作 → Vue 组件
    ↓
reactive store (内存) → localStorage (持久化)
    ↓
onShow 生命周期 → load() 恢复
```

无需 Vuex/Pinia，使用 Vue 3 `reactive()` 实现轻量状态管理。数据模型：

```javascript
// 笔记
{
  id, title, content, categoryId,
  textStyle: { bold, italic, underline, align, fontSize, color },
  images: [], audio: null, links: [],
  isFavorite: false, isDeleted: false, deletedAt: null,
  createdAt, updatedAt
}

// 待办
{
  id, title, content, categoryId,
  checklist: [{ id, text, checked }],
  createdAt, updatedAt
}
```

## 5. 交互流程

```
首页列表 (列表/宫格)
  ├─ 点击笔记 → 阅读态 (MD 渲染 + NoteActionBar 底栏)
  │   ├─ 点击屏幕 → 编辑态 (预览模式，MD 渲染)
  │   │   ├─ 点击文本 / 切换 "编辑模式" → textarea 编辑
  │   │   │   └─ 底部工具栏 (图片/链接/加粗/代码块)
  │   │   └─ 点 "保存" → 存储 → 回到阅读态
  │   └─ 底栏操作: 分享 / 收藏 / 删除 / ⋯导出 MD
  ├─ 点击 + → 新建笔记 → 编辑态 (编辑模式)
  └─ 长按 → 批量多选模式

搜索 → 全文搜索 → 关键词高亮 → 点击跳转编辑器
设置 → 主题切换 → 全局 CSS 变量即时更新
```

## 6. 技术亮点

| 方面 | 方案 |
|------|------|
| 框架 | uni-app Vue 3 → 编译为微信小程序原生代码 |
| Markdown 渲染 | 自研轻量解析器，输出 `<rich-text>` nodes（所有节点显式带 style 确保小程序兼容） |
| 状态管理 | 零依赖 `reactive()` 响应式存储 |
| 主题系统 | CSS 自定义属性，6 套主题含暗色编辑区适配 |
| 宫格视图 | 两两配组按行渲染（绕过 scroll-view flex-wrap 不兼容） |
| 分享图片 | Canvas API 绘制渐变卡片 → canvasToTempFilePath → saveImageToPhotosAlbum |
| 文件导出 | FileSystemManager.writeFile → shareFileMessage 微信原生分享 |
| 代码零依赖 | 不引入 highlight.js / marked / pdf-lib 等第三方库 |

## 7. 框架限制与取舍

| 功能 | 可行性 | 原因 |
|------|:--:|------|
| Markdown 渲染预览 | ✅ | 自研 parser + `<rich-text>` |
| 代码语法高亮 | ⚠️ | 需手写分词器 (小程序无 DOM) |
| 编辑时实时语法高亮 | ❌ | `<textarea>` 不支持富文本 |
| WYSIWYG 所见即所得 | ❌ | 小程序无 contenteditable |
| Mermaid / LaTeX | ❌ | 需 SVG/DOM 渲染引擎 |
| 实时协作编辑 | ❌ | 需 CRDT + 稳定 WebSocket (环境不支持) |
| 分享 .md 文件 | ✅ | writeFile + shareFileMessage |
| 导出 PDF | ⚠️ | 需服务端生成后下载 |

## 8. 愿景

Mementory 从轻量 Markdown 编辑器起步，目标是成为微信生态内最优雅的个人知识记录工具。未来可探索的方向包括：

- 代码语法高亮（轻量分词器）
- 笔记标签 + AI 自动分类
- 数据云同步
- 模板笔记（日记/周报/会议记录）

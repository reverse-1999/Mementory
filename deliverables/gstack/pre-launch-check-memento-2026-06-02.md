# Memento 小程序上线前全检报告

**日期**：2026-06-02
**场景**：上线前检查（代码审查 + 安全审计 + QA测试）
**参与成员**：产品官 + 安全官 + 质量门神

---

## 📌 TL;DR（执行摘要）

- 整体结论：🔴 **No-Go** — 存在 6 项阻断级问题，上线后必出数据丢失/审核被拒事故
- 阻断项数量：6（图片存储溢出、TabBar冲突、回收站删除逻辑、合规性缺失×3）
- 高危项数量：11
- 下一步：**先修 6 项阻断级问题（预计 2-3 天），再修高危项后提审**

---

## 🎯 核心结论卡片

| 项目 | 内容 |
|------|------|
| Go / No-Go | 🔴 No-Go |
| 严重度分布 | 🔴 阻断 6 / 🟠 高危 11 / 🟡 中危 16 / 🟢 建议 9 |
| 关键行动项 | 6 条 P0 + 7 条 P1 |
| 建议负责人 | 项目开发者（独立修复） |
| 预计修复周期 | P0 阻断项 2-3 天，P1 高危项 再 3-5 天 |

---

## 1. 各成员核心结论

### 🔍 产品官（代码审查）
- 核心判断：代码结构清晰、功能完整，但存在架构层面的系统性缺陷——base64 图片存储策略必爆、noteStore/todoStore 350 行重复代码、TabBar 三套体系互相冲突、Vue 2/3 API 混用增加维护成本
- 关键建议：优先修复图片存储方案和 TabBar 统一，抽取 store 工厂函数消除重复代码，统一 API 风格

### 🛡️ 安全官（OWASP + STRIDE 审计）
- 核心判断：整体评级 **B-**，纯本地架构天然规避了大部分网络安全风险，但 Markdown 解析器存在注入漏洞、Android 权限过度声明扩大攻击面、生产代码残留调试信息泄露内部架构
- 关键建议：立即修复 Markdown 链接/图片注入（添加协议白名单）、清理 Android 权限、移除 dev-docs 页面和调试日志

### ✅ 质量门神（QA 测试与发布）
- 核心判断：🔴 No-Go，6 项阻断级问题未修复不可上线。最严重的是图片 base64 存储导致数据丢失、回收站批量删除逻辑无效、合规性（描述为空/无隐私政策/权限过度）必被审核拒绝
- 关键建议：修复 6 项阻断级问题后灰度内测 3 天，再提交审核；上线前必须开启 urlCheck、添加隐私政策、填写应用描述

---

## 2. 综合审查发现（去重合并后按严重度排序）

> 三份报告共发现约 50+ 项问题，去重合并后为 42 项

### 🔴 阻断级（P0 — 必须修复才能上线）

| # | 问题 | 位置 | 来源 |
|---|------|------|------|
| 1 | **图片 base64 存储导致 Storage 溢出 + 数据丢失**：一张照片 base64 可超 1MB 单条上限，多张图填满 10MB 总配额后所有写入静默失败，用户数据丢失且无提示 | `editor.vue` L440-461, `storage.js` | 产品官 + 安全官 + 质量门神 |
| 2 | **原生/自定义/内嵌 TabBar 三套体系冲突**：页面加载闪烁原生栏、custom-tab-bar setInterval 轮询性能浪费、内嵌 tabbar 重复代码 40 行×2 | `pages.json`, `custom-tab-bar/`, `index.vue`, `todos.vue` | 产品官 + 质量门神 |
| 3 | **回收站批量删除逻辑无效**：`batchDelete()` 调用 `remove()` 仅设置 `isDeleted=true`，回收站中数据已经是 `isDeleted=true`，再次执行等于什么都没做 | `noteStore.js` L163-167, `todoStore.js` L200-204 | 质量门神 |
| 4 | **合规性：应用描述为空 + 无隐私政策 + urlCheck 关闭**：微信审核三项必拒 | `manifest.json` L3-4, L55 | 安全官 + 质量门神 |
| 5 | **Android 权限过度声明**：CAMERA/READ_PHONE_STATE/READ_LOGS 等敏感权限与备忘录无关，审核必拒或用户不信任 | `manifest.json` L25-41 | 安全官 + 质量门神 + 产品官 |
| 6 | **Markdown 解析器链接/图片注入漏洞**：`aNode()`/`imgNode()` 未校验 URL 协议，可注入 `javascript:` URI | `markdownParser.js` L34-40 | 安全官 |

### 🟠 高危级（P1 — 强烈建议上线前修复）

| # | 问题 | 位置 | 来源 |
|---|------|------|------|
| 7 | **noteStore/todoStore 350 行重复代码**：修 bug 必须改两处，极易遗漏 | `store/noteStore.js` vs `todoStore.js` | 产品官 |
| 8 | **custom-tab-bar setInterval 400ms 轮询**：每秒 2.5 次读 Storage + getCurrentPages，后台持续运行 | `custom-tab-bar/index.vue` L58-62 | 产品官 + 安全官 |
| 9 | **onLoadMore 方法未定义（运行时报错）** | `index.vue` L41 | 产品官 + 质量门神 |
| 10 | **custom-tab-bar 读取主题方式错误**：未 JSON.parse 导致主题匹配永远失败 | `custom-tab-bar/index.vue` L69 | 质量门神 |
| 11 | **搜索无防抖，每次按键触发全量遍历** | `search.vue` L115-147 | 产品官 + 质量门神 |
| 12 | **开发文档页面暴露内部架构** | `dev-docs.vue`, `settings.vue` L57-63 | 安全官 + 质量门神 + 产品官 |
| 13 | **生产代码残留调试信息**：console.log 泄露分享数据，console.error 泄露存储 key | `editor.vue` L643, `storage.js` L18/28 | 安全官 |
| 14 | **Storage 数据无校验**：损坏数据导致 `undefined.xxx` 白屏崩溃 | `storage.js` L12-20 | 产品官 + 质量门神 |
| 15 | **全量同步 Storage 无增量更新**：一次 toggleFavorite 触发整个数组序列化 | `noteStore.js` L62-64 | 产品官 |
| 16 | **数据存储无加密**：用户笔记明文存入 localStorage | `storage.js` 全文 | 安全官 |
| 17 | **模板直接修改 Store 状态，破坏单向数据流** | `index.vue` L31, `todos.vue` L31 | 产品官 |

### 🟡 中危级（P2 — 建议近期修复）

| # | 问题 | 位置 | 来源 |
|---|------|------|------|
| 18 | 大数据量无分页/虚拟列表，1000+ 条笔记渲染卡顿 | `noteStore.js`, `todoStore.js` | 产品官 + 质量门神 |
| 19 | 分类移动功能排除子分类，用户无法将笔记移入子分类 | `index.vue` L226-242 | 质量门神 |
| 20 | 清空数据后分类未重置 | `settings.vue` L179-195 | 质量门神 |
| 21 | 删除分类后 currentCategoryId 可能指向已删分类 | `noteStore.js` L220-232 | 质量门神 |
| 22 | 分类名无长度和重名校验 | `settings.vue` L126-136 | 安全官 + 质量门神 |
| 23 | 搜索高亮颜色硬编码，不随主题变化 | `search.vue` L299 | 质量门神 |
| 24 | 治愈风主题文本对比度严重不足（WCAG AA 不合规） | `App.vue` L94 | 质量门神 |
| 25 | highlightText 函数 lastIndex bug，高亮判断错误 | `helpers.js` L57-65 | 产品官 + 质量门神 |
| 26 | Vue 2/3 API 混用，增加维护心智负担 | 多个组件 | 产品官 + 质量门神 |
| 27 | StylePanel 组件已实现但未集成到编辑器 | `StylePanel.vue` | 产品官 + 质量门神 |
| 28 | Canvas 分享功能使用已废弃 API | `NoteActionBar.vue` L181-245 | 产品官 + 质量门神 |
| 29 | 编辑器退出无未保存提示 | `editor.vue` L338-340 | 质量门神 |
| 30 | TODO 编辑无草稿恢复机制 | `editor.vue` L569-605 | 质量门神 |
| 31 | 收藏状态同步竞态风险 | `NoteActionBar.vue` L119-132 | 产品官 |
| 32 | 应用名不一致：Memento / Mementory | `manifest.json`, `pages.json` | 质量门神 |
| 33 | 分享 Canvas 硬编码颜色不跟随主题 | `NoteActionBar.vue` L188-195 | 产品官 |

### 🟢 建议级（P3 — Backlog）

| # | 问题 | 位置 | 来源 |
|---|------|------|------|
| 34 | UUID 使用 Math.random()，未来云同步需替换 | `helpers.js` L1-8 | 安全官 + 质量门神 + 产品官 |
| 35 | 存储数据无 HMAC 完整性校验 | `storage.js` | 安全官 |
| 36 | 暗色模式缺失 | `App.vue` | 质量门神 |
| 37 | 缺少 loading / error 态 | 全局 | 产品官 |
| 38 | onRefresh 是假刷新 | `index.vue` L296-300 | 产品官 |
| 39 | CSS 变量与 SCSS 变量双系统并存 | `App.vue` vs `uni.scss` | 产品官 |
| 40 | project.private.config.json 应加入 .gitignore | 项目根目录 | 安全官 |
| 41 | 缺少 TypeScript 类型检查 | 全局 | 产品官 |
| 42 | 录音功能半成品且入口未暴露 | `editor.vue` L520-537 | 产品官 + 质量门神 |

---

## 3. 发布检查清单（Go / No-Go 决策）

| 检查项 | 状态 | 说明 |
|--------|------|------|
| manifest.json appid 已配置 | ⚠️ | 顶级 appid 为空，mp-weixin.appid 有值 |
| 应用描述非空 | ❌ | description 为空，审核必拒 |
| 版本号正确 | ✅ | 1.0.0 / 100 |
| 隐私政策配置 | ❌ | 未配置，审核必拒 |
| urlCheck 开启 | ❌ | 当前 false，必须改为 true |
| Android 权限合理 | ❌ | 过度声明，审核风险 |
| dev-docs 页面移除 | ❌ | 生产环境暴露内部信息 |
| 无硬编码调试代码 | ❌ | console.log 残留 |
| 图片存储安全 | ❌ | base64 可超限导致数据丢失 |
| 核心流程完整 | ⚠️ | 回收站删除逻辑无效，分类移动排除子分类 |
| 暗色模式兼容 | ❌ | 无暗色主题 |
| Canvas API 版本 | ⚠️ | 使用已废弃旧版 API |

**Go/No-Go 判定：🔴 No-Go**

### 阻塞项清单

1. 图片 base64 存储溢出 → 用户数据丢失
2. 回收站批量删除无效 → 用户以为删了但数据还在
3. 应用描述为空 → 审核必拒
4. 无隐私政策 → 审核必拒
5. urlCheck=false → 审核必拒
6. Android 权限过度 → 审核风险 / 用户不信任

### 回滚预案

1. 保留当前代码快照为 v1.0.0-rc1，修复后发布 v1.0.0
2. 上线前添加数据导出功能（JSON 格式），便于用户恢复
3. 首次上线使用体验版邀请 10-20 名用户内测 3 天
4. 上线后立即启用 uniStatistics 错误上报

---

## ✅ 行动清单

| # | 行动 | 负责方 | 紧急度 | 预计工时 |
|---|------|--------|--------|---------|
| 1 | 替换图片存储策略：改用 uni.saveFile 存文件路径，添加 Storage 容量检测 + 写入失败用户提示 | 开发者 | P0 | 4h |
| 2 | 统一 TabBar 方案：删除页面内嵌 tabbar + 原生 tabBar 配置，保留 custom-tab-bar 并改为事件驱动，修复主题 JSON.parse | 开发者 | P0 | 3h |
| 3 | 修复回收站批量删除：改为调用 permanentDelete() | 开发者 | P0 | 0.5h |
| 4 | 合规性修复：填写应用描述、添加隐私政策、urlCheck 改 true、移除 dev-docs 入口 | 开发者 | P0 | 2h |
| 5 | 清理 Android 权限：仅保留 ACCESS_NETWORK_STATE + ACCESS_WIFI_STATE | 开发者 | P0 | 0.5h |
| 6 | 修复 Markdown 注入：aNode/imgNode 添加 URL 协议白名单（仅允许 http/https/mailto） | 开发者 | P0 | 1h |
| 7 | 抽取 createItemStore(config) 工厂函数消除重复代码 | 开发者 | P1 | 4h |
| 8 | 搜索添加 300ms 防抖 | 开发者 | P1 | 0.5h |
| 9 | 添加 Storage 数据校验 + 版本号 + 写入失败提示 | 开发者 | P1 | 2h |
| 10 | 移除所有 console.log/console.error 或用条件编译包裹 | 开发者 | P1 | 0.5h |
| 11 | 修复 highlightText lastIndex bug | 开发者 | P1 | 0.5h |
| 12 | 修复分类移动：改用 getFlatCategories() 包含子分类 | 开发者 | P1 | 1h |
| 13 | 清空数据后重置分类 + 删除分类后重置 currentCategoryId | 开发者 | P1 | 1h |

**P0 总工时：约 11 小时（1.5 天）**
**P1 总工时：约 9.5 小时（1.5 天）**

---

## ⚠️ 待完善 / 已知局限

- 本次审计基于代码静态分析，无法在真实小程序环境中运行测试，部分运行时问题可能遗漏
- 性能测试依赖真实设备和大数据量场景，当前仅基于代码推理
- 存储加密（AES）列为 P2，纯本地场景下优先级较低，但若接入云同步则需立即升级为 P0
- 暗色模式缺失在当前版本为 P3，但如目标用户群体暗色模式使用率高应提前

---

## 📚 成员产出索引

- gstack-product-reviewer（产品官）原始产出：代码审查 35 项发现，6 项致命 + 13 项严重 + 10 项中等 + 6 项建议
- gstack-security-officer（安全官）原始产出：安全审计 14 项发现，2 项 High + 5 项 Medium + 4 项 Low + 3 项 Info，STRIDE 威胁建模 + OWASP Top 10 检查表，整体评级 B-
- gstack-qa-lead（质量门神）原始产出：QA 测试 37 项发现，6 项阻断 + 11 项高危 + 16 项中危 + 4 项信息，Go/No-Go 判定 No-Go

---

> 本报告由软件工坊 AI 协作生成，关键决策请由工程负责人复核。

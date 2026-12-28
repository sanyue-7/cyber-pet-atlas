# Design

## Context

`cyber-pet-atlas` 是一个面向中文 ACG/AI 拟人萌宠角色的开源资源索引站，现有 8 个角色、33 条资源索引和 2 个语音工具链，部署于 GitHub Pages（`https://sanyue-7.github.io/cyber-pet-atlas/`）。

约束条件：
- 仓库必须保持纯静态托管，数据唯一来源为 `characters/*/*/assets.json`、`characters/*/*/preview/` 与 `voices/toolchains.json`。
- 本机 Python 为 `3.8.10`，`scripts/*.py` 须保持标准库兼容；Node 为 `v22.23.1`。
- 用户已选定 **方案 A（苹果质感定制）**：复用 `React + Vite + Tailwind CSS v4 + wavesurfer.js` + **Radix UI 无障碍原语**（摒弃默认中后台灰框皮肤），结合 **`motion` + `cmdk` + `vaul` + `sonner`** 打造苹果现代 Web 质感（参考 Apple Music / Finder / Raycast 的克制层次、毛玻璃浮岛与物理弹簧微动效）。
- 此前已预先写入 `site/package.json`、`site/vite.config.ts`、`site/tsconfig*.json`、`site/components.json` 与 `site/index.html` 脚手架配置，但尚未安装依赖或编写源码；实施时需同步向 `site/package.json` 补充 `motion`、`cmdk`、`vaul`。

## Goals / Non-Goals

**Goals:**
- 将 `site/` 升级为轻盈、有呼吸感的苹果质感 React 单页目录应用，切换筛选/角色/主题时悬浮毛玻璃底部波形播放器不断流。
- 直接复用 Radix UI 行为原语与成熟消费级交互轮子（`motion`、`cmdk`、`vaul`、`sonner`、`wavesurfer.js`、`lucide-react`），避免手搓无障碍逻辑、弹窗抽屉与波形引擎。
- 提供 `⌘K` / `Ctrl+K` / `/` Spotlight 风格别名秒搜命令面板，以及移动端 `vaul` 原生感底部抽屉筛选器。
- 保持 `validate.py` 与 `build_site.py` 的单一数据源契约，确保 GitHub Pages 子路径 `/cyber-pet-atlas/` 下资源与 `catalog.json` 正常加载。

**Non-Goals:**
- 不沿用默认 `shadcn/ui` 中后台灰框皮肤（避免冷灰细边框笼子、小圆角紧凑表格感）。
- 不引入 HeroUI 等较重组件库或 Astro 多页静态站框架。
- 不引入 SSR、后端 API、云存储或外部搜索服务。
- 不改动任何角色元数据 Schema 或新增非 SFW 内容。

## Decisions

### 1. 前端应用放置于 `site/` 而非根目录或新建 `web/`
- **选择**：将 Vite + React 项目直接放在 `site/`，生成产物输出到 `site/dist/`，由 `scripts/build_site.py` 写入 `site/public/catalog.json` 与 `site/public/media/`。
- **理由**：直接替换原有 `site/`，保持仓库根目录聚焦于数据索引（`characters/`、`voices/`、`schema/`、`scripts/`），且 GitHub Pages workflow 路径变更最小。

### 2. 行为层复用 Radix UI，视觉层采用定制 Apple HIG 令牌
- **选择**：保留 `@radix-ui/react-*` 负责焦点锁定、键盘操作、ARIA 与动画状态机，但**放弃默认 `new-york` / `slate` 后台灰框样式**，全面采用 Apple HIG 语义令牌：
  - **Light 模式**：柔和浅灰画布 `#F5F5F7`、纯白抬升卡片 `#FFFFFF`（无重四面边框，仅极轻高光描边 `rgba(0,0,0,0.05)` + 柔影 `0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.04)`）、主文字 `#1D1D1F`、次文字 `#6E6E73`、强调色 `#0071E3`。
  - **Dark 模式**：Apple 三层炭黑递进 `#000000` 画布 / `#1C1C1E` 卡片 / `#2C2C2E` 交互浮层、极细高光边 `rgba(255,255,255,0.08)`、主文字 `#F5F5F7`、次文字 `#98989D`、强调色 `#0A84FF`。
  - **毛玻璃浮岛（Vibrancy）**：吸顶顶栏、灯箱工具条、`⌘K` 命令面板与悬浮底部播放器使用 `backdrop-blur-2xl backdrop-saturate-150` + 半透明背景 + 极细内高光边。底部播放器左右留距悬浮于视口底部（`bottom-4` 圆角胶囊浮岛，移动端自适应紧凑边距）。
  - **光学圆角与排版**：容器 `rounded-2xl` / `rounded-3xl`，胶囊控件 `rounded-full`；字体走原生苹果系统栈 `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`，紧字距标题（`tracking-tight`）与 `tabular-nums` 数字对齐。

### 3. 引入 `motion` + `cmdk` + `vaul` + `sonner` 提升苹果交互质感
- **`motion`（原 Framer Motion）**：全局包裹 `<MotionConfig reducedMotion="user">`，在角色切换选中态、网格/列表分段控制器上使用 `layoutId` 弹簧滑动胶囊；在底部浮岛播放器和卡片悬浮态使用克制的低阻尼 spring（不加浮夸入场动画堆砌，严格遵循 `prefers-reduced-motion`）。
- **`cmdk`**：提供 macOS Spotlight / Raycast 风格全局命令面板，支持 `⌘K` / `Ctrl+K` / `/` 呼出，可秒搜角色、社区别名（`菲八`、`大肥鱼`、`咕咕嘎嘎`）、资源标题、语音工具链，并支持一键跳转角色、试听音频或切换亮/暗主题。保留顶栏轻量搜索框/触发胶囊，点击同样可聚焦或唤起面板。
- **`vaul`**：在移动端（`<lg`）提供原生 iOS 弹性底部抽屉承载角色切换与分类/预览筛选，避免小屏工具栏拥挤；桌面端保持清爽左侧角色导航栏。
- **`sonner`**：提供 macOS/iOS 风格克制悬浮 Toast（复制链接、导入本地文件、错误提醒）。

### 4. `wavesurfer.js` 使用 `MediaElement` 后端与悬浮圆角波形
- **选择**：初始化 `WaveSurfer.create({ backend: 'MediaElement', barWidth: 2.5, barGap: 2, barRadius: 999, cursorWidth: 2, ... })`，颜色随亮/暗主题动态更新（`setOptions`）；针对本地 `blob:` 与同源 `./media/*` 渲染真实交互波形；若远端外链因 CORS 无法解码或播放失败，捕获 `error` 事件并在浮岛内展示清晰提示，不崩溃页面。

### 5. 构建配置使用相对路径 `base: './'` 与数据分离
- `vite.config.ts` 设置 `base: './'`，运行时 `fetch('./catalog.json')`，同时兼容 GitHub Pages 子路径 `/cyber-pet-atlas/` 与本地 `vite preview`。
- `scripts/build_site.py` 输出 `site/public/catalog.json` 和 `site/public/media/`（`.gitignore` 忽略 `site/public/media/`、`site/node_modules/`、`site/dist/`）；CI 每次部署前强制重新运行 `validate.py` 与 `build_site.py`。

## Risks / Trade-offs

- **毛玻璃（`backdrop-filter`）渲染性能**：大量卡片同时开启大半径模糊可能造成低端显卡掉帧 → **缓解**：仅在顶栏、悬浮底部播放器、灯箱、`⌘K` 面板与拖拽遮罩等少数浮层使用 `backdrop-blur-2xl`，列表卡片使用纯色/实心柔影分层。
- **远端外链音频 CORS 限制**：外部站点禁止跨域时，`wavesurfer.js` 可能无法生成真实波形峰值或无法播放 → **缓解**：使用 `MediaElement` 后端、显示明确错误提示、引导下载后拖入本地沙盒试听。
- **新增交互依赖（`motion`、`cmdk`、`vaul`）体积**：相比纯 CSS 动画略有增加 → **缓解**：按需引入 `motion/react`、`cmdk`、`vaul`，保持 Vite tree-shaking 良好；并避免同时引入多余的 UI 全家桶。
- **本地 `ObjectURL` 内存泄漏**：重复导入大音视频文件占用内存 → **缓解**：单条移除、清空列表与组件卸载时统一调用 `URL.revokeObjectURL`。
- **`site/components.json` 定位**：保留仅作为路径别名与 Tailwind 工具参考，不再机械套用默认 shadcn 后台卡片样式。

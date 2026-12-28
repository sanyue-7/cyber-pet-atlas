# Proposal

## Why

当前线上站点（`site/`）采用纯原生 HTML/CSS/JS 三件套实现，维护扩展性较差，且音频波形采用自绘 Canvas，缺少成熟交互原语在无障碍、键盘导航、响应式布局和音频波形控制方面的能力。同时，默认皮肤的 `shadcn/ui` 更偏中后台/SaaS 工具风格，难以呈现面向消费级现代 Web 应用的苹果质感（毛玻璃浮岛、柔影分层、原生系统排版与物理弹簧过渡）。

本次变更引入 OpenSpec 管理项目规范，并将 `site/` 升级为 **方案 A（苹果质感定制）**：基于 `React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + Radix UI 无障碍原语 + motion + cmdk + vaul + sonner + wavesurfer.js`，在不改变既有数据层的前提下全面提升试听、预览、检索和部署体验。

## What Changes

- **引入 OpenSpec 规范管理**：在仓库根目录维护 `openspec/config.yaml`、`openspec/specs/` 与 `openspec/changes/`（已通过 `openspec init` 初始化）。
- **替换 `site/` 前端实现为 Apple HIG 质感现代 Web 技术栈**：
  - 使用 `React 19 + Vite 6 + TypeScript + Tailwind CSS v4` 替代原生 `site/app.js`、`site/styles.css`、`site/catalog-data.js`。
  - 复用 **Radix UI 无障碍原语**（`@radix-ui/react-dialog`、`select`、`switch`、`slider`、`tooltip`、`separator`、`slot`），**不沿用 shadcn 默认中后台灰框皮肤**，改为自定义 Apple HIG 语义令牌（`#F5F5F7` / `#000000`–`#1C1C1E`–`#2C2C2E` 层级、磨砂玻璃 vibrancy、克制弥散阴影、圆润光学比例、系统 SF/苹方字体栈）。
  - 引入 **`motion`**（弹簧微动效与 `layoutId` 滑动高亮胶囊）、**`cmdk`**（macOS Spotlight / `⌘K` 全局角色与别名秒搜命令面板）、**`vaul`**（移动端原生 iOS 弹性底部抽屉）、**`lucide-react`** 图标与 **`sonner`** 悬浮通知。
  - 复用 **`wavesurfer.js` v7** 实现底部悬浮毛玻璃波形音频播放器，替换手绘 Canvas 波形条。
- **升级构建管线与 GitHub Pages 部署**：
  - 更新 `scripts/build_site.py`（保持 Python 3.8.10 标准库兼容），将生成的 `catalog.json` 和 `media/` 输出到 `site/public/`。
  - 更新 `.github/workflows/pages.yml`，按 `validate.py` → `build_site.py` → `npm --prefix site ci && npm --prefix site run build` 流程构建并部署 `site/dist`。
  - 更新 `.gitignore` 以忽略 `site/node_modules/`、`site/dist/` 与 `site/public/media/`。
- **REMOVED 旧文件**：移除原手写静态文件 `site/app.js`、`site/styles.css`、`site/catalog-data.js` 与旧根目录 `site/catalog.json`。

### Out of Scope（不在本次变更范围内）

- 不修改 `characters/*/*/assets.json`、`characters/*/*/preview/`、`voices/toolchains.json` 与 `schema/asset.schema.json` 的数据结构或内容。
- 不修改 `scripts/validate.py`、`scripts/check_links.py` 的校验逻辑。
- 不删除未跟踪的 `assets/icon.svg`（T3 Code 项目图标）。
- 不引入任何服务端、数据库或云端文件上传功能（本地试听沙盒保持纯离线浏览器端）。
- 不迁入 Astro 等多页静态站框架，也不引入 HeroUI 等较重的开箱组件库。

## Capabilities

### New Capabilities
- `catalog-browser`: 基于单一数据源 `catalog.json` 的角色目录浏览、别名检索与 `⌘K` Spotlight 命令面板、分类筛选、预览筛选、网格/列表滑动胶囊切换、移动端 iOS 风格抽屉、亮/暗双层主题、图片/视频毛玻璃灯箱、链接复制与语音工具链展示。
- `audio-player`: 基于 `wavesurfer.js` 的跨视图悬浮毛玻璃底部波形播放器，支持播放/暂停、上一首/下一首、拖拽定位、0.75x–1.5x 倍速、单曲循环、音量/静音、空格键控制与错误降级。
- `local-sandbox`: 纯本地离线文件试听与预览沙盒，支持点击导入或全屏拖拽 `.mp3/.wav/.ogg/.flac/.mp4/.webm/.gif/.png/.webp`，通过 `URL.createObjectURL` 零上传运行并支持资源回收。
- `media-build`: Python 3.8.10 标准库兼容的数据聚合与预览媒体发布管线，以及 GitHub Pages CI 构建部署契约。

### Modified Capabilities
<!-- 仓库首次引入 OpenSpec，无既有规格。 -->

## Impact

- **受影响文件**：
  - `site/`（替换原静态三件套为 Vite + React + TypeScript + Tailwind + Radix UI/motion/cmdk/vaul/wavesurfer.js 项目；此前已预置 `package.json`、`vite.config.ts`、`tsconfig*.json`、`components.json`、`index.html`，实施阶段需在 `site/package.json` 补齐 `motion`、`cmdk`、`vaul` 依赖）
  - `scripts/build_site.py`（输出目标从 `site/` 调整为 `site/public/`）
  - `.github/workflows/pages.yml`（增加 Node 22 + `npm ci` + `npm run build`，上传 `site/dist`）
  - `.gitignore`（追加 `site/node_modules/`、`site/dist/`、`site/public/media/`）
  - `README.md`（同步本地开发与构建命令说明）
- **新增依赖（仅限 `site/`）**：`react`、`react-dom`、`lucide-react`、`wavesurfer.js`、`@radix-ui/react-*`、`motion`、`cmdk`、`vaul`、`class-variance-authority`、`clsx`、`tailwind-merge`、`sonner`、`vite`、`@vitejs/plugin-react`、`tailwindcss`、`@tailwindcss/vite`、`typescript`。
- **数据兼容**：100% 保持 `characters/*/*/assets.json`、`voices/toolchains.json` 与 `schema/asset.schema.json` 不变。

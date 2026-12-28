# Tasks

## 1. 数据构建与部署管线迁移

- [x] 1.1 更新 `scripts/build_site.py`（保持 Python 3.8.10 标准库兼容），输出 `site/public/catalog.json` 与 `site/public/media/`，并确认不再生成旧版 `site/catalog-data.js` 与 `site/catalog.json`。
- [x] 1.2 更新 `.gitignore` 增加 `site/node_modules/`、`site/dist/`、`site/public/media/`。
- [x] 1.3 更新 `.github/workflows/pages.yml` 为 Python 校验构建 + Node 22 `npm --prefix site ci && npm --prefix site run build` + 上传 `./site/dist`。
- [x] 1.4 清理旧原生静态文件 `site/app.js`、`site/styles.css`、`site/catalog-data.js`、`site/catalog.json`（保留 `assets/icon.svg`）。

## 2. 前端工程与 Apple HIG 基础层

- [x] 2.1 在预置的 `site/package.json` 中补充 `motion`、`cmdk`、`vaul` 依赖，确认 `vite.config.ts`（`base: './'`）、`tsconfig*.json`、`index.html`，执行 `npm --prefix site install` 生成 `package-lock.json`。
- [x] 2.2 编写 `site/src/index.css`（Tailwind CSS v4 + Apple HIG 亮/暗分层语义令牌、毛玻璃工具类、原生 SF/苹方字体栈、`tabular-nums`、`prefers-reduced-motion`）与 `site/src/lib/utils.ts`。
- [x] 2.3 基于 Radix UI 封装轻盈定制原语（`dialog`、`select`、`switch`、`slider`、`tooltip`、`separator`），摒弃默认中后台灰框皮肤，统一圆润光学比例与柔影层级。
- [x] 2.4 定义 `site/src/types/catalog.ts` 与 `site/src/lib/catalog.ts`（分类标签、存储标签、角色配色徽记、文件类型判断、字节/时长格式化）。

## 3. 核心业务与苹果交互组件实现

- [x] 3.1 实现主题切换 hook（`localStorage` 持久化 + 系统偏好回退）与 `site/src/components/TopBar.tsx`（毛玻璃吸顶单行顶栏、全局搜索与 `⌘K` 触发胶囊、本地导入按钮、亮/暗切换）。
- [x] 3.2 实现 `site/src/components/CommandPalette.tsx`（基于 `cmdk` 的 Spotlight 全局命令面板，支持 `⌘K` / `Ctrl+K` / `/` 呼出，实时搜索角色、社区别名、资源与语音工具链，含快速切换主题与筛选操作）。
- [x] 3.3 实现 `site/src/components/CharacterNav.tsx`（桌面端清爽左侧角色导航栏 + 移动端 `vaul` 原生感弹性底部筛选抽屉与横向快捷标签，含 `motion` `layoutId` 选中态高亮与计数）。
- [x] 3.4 实现 `site/src/components/LocalSandbox.tsx` 与全屏毛玻璃拖拽遮罩（`URL.createObjectURL` 离线导入、缩略图预览、移除/清空并正确 `revokeObjectURL`）。
- [x] 3.5 实现 `site/src/components/WaveformDock.tsx`（基于 `wavesurfer.js` v7 `MediaElement` 后端的悬浮毛玻璃浮岛播放器，圆角细柱波形、播放/暂停、上一首/下一首、拖拽定位、0.75x–1.5x 倍速、单曲循环、音量/静音、空格键控制、主题色同步与 CORS 错误提示）。
- [x] 3.6 实现 `site/src/components/MediaLightbox.tsx`（Radix `Dialog` 毛玻璃图片/GIF/视频灯箱、与底部音频互斥播放、复制链接与查看来源）。
- [x] 3.7 实现 `site/src/components/AssetCatalog.tsx`（筛选工具栏 + `motion` `layoutId` 网格/列表滑动胶囊、内置 `preview/` 素材区、无重边框柔影卡片/列表行、`sonner` 复制链接通知、语音工具链区、页脚与空/错误状态）并在 `site/src/App.tsx`（含 `<MotionConfig reducedMotion="user">` 与 `<Toaster />`）集成。

## 4. 文档更新与端到端验证

- [x] 4.1 更新 `README.md` 中的本地开发、构建与 `preview/` 说明。
- [x] 4.2 运行 `python scripts/validate.py` 与 `python scripts/build_site.py`，确认 8 角色 / 33 条资源 / 2 个工具链校验通过且输出至 `site/public/`。
- [x] 4.3 运行 `npm --prefix site run build` 确认 TypeScript 检查与 Vite 生产打包无错误。
- [ ] 4.4 本地启动预览验证核心交互与视觉质感：亮/暗双模式层次、毛玻璃浮岛播放器、别名搜索与 `⌘K` 命令面板（`菲八`、`大肥鱼`、`咕咕嘎嘎`）、分类/预览筛选与移动端抽屉、网格/列表滑动胶囊、本地拖入音频波形试听/倍速/循环/空格键控制、图片/视频灯箱与复制链接。
- [x] 4.5 确认 `assets/icon.svg` 完好且 `git status` 无误提交产物。

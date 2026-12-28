# Spec Delta

## Purpose
提供基于单一数据源 `catalog.json` 的角色资源目录浏览能力，支持按角色、分类、别名及是否含试听预览进行实时检索，并支持视图与主题切换、媒体灯箱预览、链接复制与语音工具链展示。

## ADDED Requirements

### Requirement: Load catalog from single source of truth
应用 SHALL 从相对路径 `./catalog.json` 读取角色、资源、内置预览媒体与语音工具链数据，且不维护独立的硬编码资源副本。

#### Scenario: Successful catalog loading
- **WHEN** 用户在 GitHub Pages 子路径或本地静态服务器打开站点且 `./catalog.json` 可用
- **THEN** 页面正常渲染全部角色列表、资源条目（含 `nsfw: false` 过滤假设）、内置预览素材与语音工具链

#### Scenario: Missing or failed catalog loading
- **WHEN** `./catalog.json` 请求失败或返回非法 JSON
- **THEN** 页面展示清晰的错误空状态并提示执行 `python scripts/build_site.py` 后重试

### Requirement: Character navigation and alias-aware search
系统 SHALL 支持按角色切换（全部角色及各单角色，含条目计数）、按分类筛选、以及基于角色名、别名（如「菲八」→ 菲比、「大肥鱼」→ DeepSeek 鲸鱼娘、「咕咕嘎嘎」→ 高松灯）、标题、作者、备注和格式的实时搜索。

#### Scenario: Search by community alias
- **WHEN** 用户在搜索框输入 `菲八`、`大肥鱼` 或 `咕咕嘎嘎`
- **THEN** 结果列表准确匹配并展示对应角色（菲比、DeepSeek 鲸鱼娘、高松灯）的资源条目

#### Scenario: Keyboard shortcut to focus search or open Spotlight palette
- **WHEN** 用户在非输入元素焦点下按下 `/` 或 `⌘K` / `Ctrl+K` 键
- **THEN** 呼出 Spotlight 风格命令面板（基于 `cmdk`），支持检索角色、社区别名、资源和工具链，并在选中后快速筛选、跳转或切换主题

#### Scenario: Filter by category and preview availability
- **WHEN** 用户在桌面端工具栏或移动端底部抽屉（基于 `vaul`）选择特定分类或开启「仅看含试听/预览」开关
- **THEN** 资源列表仅保留同时满足角色、搜索词、分类和预览条件的条目，并在无匹配时提供「重置筛选」操作

### Requirement: View mode, theme toggle, and persistent preferences
系统 SHALL 提供带滑动高亮胶囊（基于 `motion` `layoutId`）的「网格 / 列表」布局切换与「亮 / 暗」Apple HIG 语义主题切换，并将用户选择的主题持久化到 `localStorage`。

#### Scenario: Switch light and dark themes
- **WHEN** 用户点击主题切换按钮
- **THEN** 页面立即在亮色（`#F5F5F7` / 纯白柔影）与暗色（`#000000` / `#1C1C1E` / `#2C2C2E`）令牌间切换，悬浮毛玻璃波形播放器配色同步更新，刷新页面后保持所选主题

#### Scenario: Switch grid and list views
- **WHEN** 用户在网格与列表之间切换布局
- **THEN** 分段胶囊高亮以平滑弹簧动画滑向目标选项（遵循 `prefers-reduced-motion`），资源列表切换为对应布局且保留当前筛选条件与音频播放状态

### Requirement: Lightbox preview, link copy, and voice toolchains
系统 SHALL 为图片、GIF 和视频资源提供基于 Radix `Dialog` 的毛玻璃灯箱预览，为每条资源提供一键复制来源链接（含 `sonner` 悬浮通知反馈）与外链跳转，并展示语音工具链入口。

#### Scenario: Open and dismiss media lightbox
- **WHEN** 用户点击图片/GIF/视频预览项或「预览」按钮，随后点击关闭按钮或按下 `Escape`
- **THEN** 灯箱展示对应高清预览（视频自带控制条并自动暂停底部音频播放器），关闭后释放媒体播放

#### Scenario: Copy upstream link
- **WHEN** 用户点击资源的「复制链接」按钮
- **THEN** `source_url` 被写入剪贴板，用户获得明确的复制成功反馈

#### Scenario: Display voice toolchains section
- **WHEN** 页面渲染 `catalog.json` 中的 `toolchains` 数组
- **THEN** 语音工具链区域以卡片形式展示 RVC WebUI、GPT-SoVITS 等条目及其外链入口

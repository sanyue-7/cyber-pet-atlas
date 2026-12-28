# Spec Delta

## Purpose
提供纯浏览器端离线文件试听与预览沙盒，允许用户直接导入或拖入音视频和图片文件，无需上传服务器即可快速验证音色与视觉素材。

## ADDED Requirements

### Requirement: Local file import and window-wide drag-and-drop
应用 SHALL 支持通过文件选择器或拖拽到窗口任意位置导入 `.mp3`、`.wav`、`.ogg`、`.flac`、`.m4a`、`.opus`、`.mp4`、`.webm`、`.mov`、`.gif`、`.png`、`.jpg`、`.jpeg`、`.webp`、`.svg` 文件，并仅通过 `URL.createObjectURL` 在本地打开。

#### Scenario: Drag and drop audio onto window
- **WHEN** 用户将 `.mp3`、`.wav`、`.ogg` 或 `.flac` 文件拖入浏览器窗口
- **THEN** 窗口先显示全屏拖放提示遮罩，松开后文件加入本地沙盒列表与播放队列；若一次仅拖入单个音频文件则自动开始波形试听

#### Scenario: Drag and drop image or video
- **WHEN** 用户导入 `.mp4`、`.webm`、`.gif`、`.png` 或 `.webp` 文件
- **THEN** 文件出现在本地沙盒列表中并展示缩略预览，点击「预览」可在灯箱中查看

#### Scenario: Zero network upload guarantee
- **WHEN** 用户导入任何本地文件
- **THEN** 应用不发起任何上传网络请求，所有预览均通过本地 `blob:` URL 完成

### Requirement: Safe object URL cleanup
应用 SHALL 在移除单条本地文件、清空列表或卸载页面时调用 `URL.revokeObjectURL` 释放内存，若移除项正在播放则同步停止并清理播放器状态。

#### Scenario: Remove active playing local track
- **WHEN** 用户移除当前正在播放的本地音频或点击「清空列表」
- **THEN** 播放器停止播放并隐藏，对应的 `blob:` URL 被撤销，列表与播放队列同步更新

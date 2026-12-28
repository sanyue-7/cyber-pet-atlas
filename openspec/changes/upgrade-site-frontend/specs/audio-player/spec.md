# Spec Delta

## Purpose
提供基于 `wavesurfer.js` 的跨筛选底部常驻波形音频播放器，保障用户在切换角色、搜索和浏览资源时持续稳定试听并完成精确播放控制。

## ADDED Requirements

### Requirement: Persistent waveform dock across navigation
底部播放器 SHALL 基于 `wavesurfer.js` v7（`MediaElement` 后端）构建为悬浮毛玻璃浮岛样式，并在切换角色、搜索词、分类或网格/列表视图时保持播放不断流。

#### Scenario: Keep audio playing while filtering
- **WHEN** 用户正在播放某条音频并切换角色或修改搜索词
- **THEN** 底部播放器保持当前音轨播放进度与状态，不发生中断或重载

### Requirement: Full playback transport and speed controls
播放器 SHALL 支持播放/暂停、上一首/下一首、波形点击或拖拽定位、0.75x–1.5x 倍速切换（0.75x / 1x / 1.25x / 1.5x）、单曲循环、音量调节与静音切换，并显示 `tabular-nums` 当前时间与总时长。

#### Scenario: Toggle single-track loop
- **WHEN** 用户开启单曲循环按钮并等待音频播放结束
- **THEN** 当前音轨自动从头重新播放；未开启循环且队列存在多首音轨时自动切换至下一首

#### Scenario: Change playback rate and seek
- **WHEN** 用户选择 `1.25x` 或点击/拖拽波形进度条
- **THEN** 播放速率立即更新且播放位置跳转到对应时间戳

#### Scenario: Spacebar play/pause shortcut
- **WHEN** 底部播放器已打开、灯箱关闭且焦点不在输入控件上时，用户按下空格键
- **THEN** 阻止页面滚动并切换播放/暂停状态

### Requirement: Graceful error handling and video exclusivity
播放器 SHALL 在音频无法播放或远端跨域受限时给出清晰错误提示而不导致页面崩溃，并在视频开始播放时自动暂停音频。

#### Scenario: Remote audio fails to play
- **WHEN** 远端音频链接返回错误或被浏览器阻止播放
- **THEN** 播放器保留界面并显示可读的错误提示信息

#### Scenario: Mutual exclusion with video playback
- **WHEN** 灯箱或内置预览视频开始播放
- **THEN** 正在播放的底部音频自动暂停；反之底部音频开始播放时暂停正在播放的视频

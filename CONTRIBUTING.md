# 贡献指南

1. 用 Issue 表单提交角色或素材，或从最新 main 创建分支并发起 PR。仅收录适合公开场合的 SFW 内容，包括链接、预览和音频。
2. 新角色复制 [模板](characters/_template/) 到 characters/分类/英文短名/，按模板调整相对路径。同步角色页、首页导航与条目数。
3. 按 [Schema](schema/asset.schema.json) 填写。id 使用角色前缀和小写连字符，全库唯一。跨角色可以共享来源，必须分配不同 id。别名只用于检索。
4. title 用项目名，author 填来源署名，初始索引采用发布账号。format 为单个字符串。source_url 指向公开来源，download_url 仅用于获准直链。许可不明填 see-source。verified_at 填实际核查日 YYYY-MM-DD，nsfw 必须为 false。
5. popularity_tag 是编辑标签。初始条目统一用 classic 作为基础收录标记，不代表热度统计。使用 hot 或 rising 时在 notes 说明依据。language 可注明语种。
6. storage_type 依实际位置填 indexed（仅链接）、hf（Hub 托管）、release（发布附件）或 local（仓库小文件，notes 标明路径）。大文件用 Hub、Releases 或 DVC。不要提交私密地址、令牌或未经授权的录音。

可选字段 `preview_url` 填获准使用的 HTTP(S) 媒体直链或仓库相对路径（如 `characters/<group>/<slug>/preview/clip.mp3`）。使用带媒体扩展名的地址，禁止路径跳转。运行 `python scripts/build_site.py` 同步目录。

## 本地检查

在仓库根目录使用 Python 3.8+，无需安装依赖。

```sh
python scripts/validate.py
python scripts/check_links.py --timeout 10
python scripts/check_links.py --only-file characters/acg-memes/doro/assets.json --strict
```

全量检查按 URL 去重。404、410 会失败，403、429、超时等警告请人工复核。严格模式下警告也会导致非零退出。

## 版权与下架

仅提交可公开索引的来源。上传预览前确认再分发许可，语音用途另需相应授权。权利人可使用 Broken link or takedown 表单提供条目 ID、权利说明、公开依据与期望处理方式。请勿公开身份证件或私人联系方式。维护者核实后更正或移除相关链接和仓库内文件。上游文件由其发布者管理。

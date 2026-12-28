# Spec Delta

## Purpose
规范资源索引聚合与静态站点构建部署管线，确保单一数据源、Python 3.8.10 标准库兼容性及 GitHub Pages 自动化构建部署的稳定性。

## ADDED Requirements

### Requirement: Python 3.8 stdlib catalog build targeting Vite public directory
`scripts/build_site.py` SHALL 仅使用 Python 3.8.10 标准库，将聚合索引写入 `site/public/catalog.json`，并将获准公开的 `characters/*/*/preview/` 媒体文件复制到 `site/public/media/`。

#### Scenario: Build catalog and preview media locally
- **WHEN** 在仓库根目录执行 `python scripts/build_site.py`
- **THEN** 生成结构与既有契约一致的 `site/public/catalog.json`，并同步复制 `preview/` 下所有支持的音视频与图片文件到 `site/public/media/`

#### Scenario: Preserve repository data and unrelated assets
- **WHEN** 执行校验与构建脚本
- **THEN** `characters/*/*/assets.json`、`voices/toolchains.json`、`schema/asset.schema.json` 与未跟踪的 `assets/icon.svg` 均不被修改或删除

### Requirement: Automated GitHub Pages build and deploy workflow
`.github/workflows/pages.yml` SHALL 在部署前依次执行数据校验、索引生成和 Vite 生产构建，并将 `site/dist` 作为 Pages artifact 发布。

#### Scenario: Push to main triggers Pages deploy
- **WHEN** 代码推送至 `main` 分支或手动触发 workflow
- **THEN** Workflow 依次执行 `python scripts/validate.py`、`python scripts/build_site.py`、`npm --prefix site ci`、`npm --prefix site run build`，并将 `./site/dist` 部署至 GitHub Pages

### Requirement: Gitignore hygiene for frontend build artifacts
`.gitignore` SHALL 忽略前端依赖与构建产物（`site/node_modules/`、`site/dist/`、`site/public/media/`），避免无关大文件误提交至仓库。

#### Scenario: After local install and build
- **WHEN** 执行 `npm --prefix site install`、`python scripts/build_site.py` 与 `npm --prefix site run build`
- **THEN** `git status` 中不出现 `site/node_modules/`、`site/dist/` 或 `site/public/media/`

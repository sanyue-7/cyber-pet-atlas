# Cyber Pet Atlas · 赛博萌宠图鉴

**[在线预览 / Live Site](https://sanyue-7.github.io/cyber-pet-atlas/)** · [语音指南 / Voices](voices/) · [相关项目 / Related repos](related-repos/) · [贡献 / Contributing](CONTRIBUTING.md) · [变更 / Changelog](CHANGELOG.md)

按角色查找桌宠、表情、视觉设定与语音模型。点进角色页查看来源，程序可直接读取各目录的 `assets.json`。

Browse desktop pets, memes, artwork and voice models by character. Each page links to upstream projects and includes a machine-readable catalog.

| 角色 / Character | 别名 / Alias | 条目 / Entries |
| --- | --- | ---: |
| [DeepSeek 鲸鱼娘](characters/ai-gijinka/deepseek-whale/) | 蓝色大肥鱼 | 36 |
| [GPT 娘](characters/ai-gijinka/gpt-chan/) | ChatGPT娘 | 10 |
| [Gemini 娘](characters/ai-gijinka/gemini-chan/) | GEMMI-Chan | 12 |
| [菲比](characters/acg-memes/phoebe/) | Phoebe | 9 |
| [菲比啾比 / 菲八](characters/acg-memes/phoebe-chupi/) | Phoebe Chupi | 16 |
| [弗洛洛 / 糯糯](characters/acg-memes/phrolova-nuonuo/) | Phrolova | 10 |
| [高松灯 / 凑企鹅 / 咕咕嘎嘎](characters/acg-memes/tomori-penguin/) | Tomori Takamatsu | 10 |
| [Doro](characters/acg-memes/doro/) | Dorothy meme | 6 |
| [东海帝王](characters/acg-memes/tokai-teio/) | Tokai Teio | 6 |

## [网页预览 / Web Preview](https://sanyue-7.github.io/cyber-pet-atlas/)

在线访问：**[https://sanyue-7.github.io/cyber-pet-atlas/](https://sanyue-7.github.io/cyber-pet-atlas/)**（支持 `⌘K` 别名秒搜、亮/暗主题、本地音视频拖入与 `wavesurfer.js` 波形试听）。

前端位于 [`site/`](site/)，基于 `React 19 + Vite 6 + Tailwind CSS v4 + Radix UI + motion + cmdk + vaul + sonner + wavesurfer.js` 构建。

本地开发与构建：

```bash
python scripts/validate.py
python scripts/build_site.py
cd site && npm install && npm run dev
```

生产构建输出到 `site/dist/`（`npm run build`），GitHub Actions 会自动执行校验、生成索引并部署至 GitHub Pages。  
将获准公开的音频、视频或图片放入 `characters/<group>/<slug>/preview/` 后重新运行 `python scripts/build_site.py` 即可在网页中预览；拖入网页的本地文件只在当前浏览器打开，不会上传。

## 存储与工具 / Storage and tools

| 类型 / Type | 用途 / Use |
| --- | --- |
| indexed | 仅记录上游链接 / Upstream link only |
| hf | Hugging Face Hub 上的模型或数据集 / Hosted models or datasets |
| release | 有版本的发布附件 / Versioned release attachments |
| local | 本仓库内获授权的小文件 / Small licensed files in this repo |

建议用 TagStudio 在本地整理标签，用 Hugging Face Hub 托管授权模型，用 DVC 跟踪大型文件版本，用 OpenList 浏览存储。Git 主要保存索引和脚本。

Use TagStudio for local tagging, Hugging Face Hub for authorized model hosting, DVC for large file versioning and OpenList for storage browsing. Keep bulk assets outside Git.

## 权利与内容 / Rights and content

仅限 SFW。[MIT](LICENSE) 适用于本仓库原创元数据与脚本。第三方作品保留原作者的许可，收录不代表授权。使用前请查看来源条款。

SFW only. MIT covers original catalog metadata and scripts. Linked works retain their authors’ licenses. Inclusion grants no rights to reuse, redistribute or imitate a voice. Check upstream terms first.

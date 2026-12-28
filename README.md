# Cyber Pet Atlas · 赛博萌宠图鉴

**[在线预览 / Live Site](https://sanyue-7.github.io/cyber-pet-atlas/)** · [语音指南 / Voices](voices/) · [相关项目 / Related repos](related-repos/) · [贡献 / Contributing](CONTRIBUTING.md) · [变更 / Changelog](CHANGELOG.md)

按角色查找桌宠、表情、视觉设定与语音模型。点进角色页查看来源，程序可直接读取各目录的 `assets.json`。

Browse desktop pets, memes, artwork and voice models by character. Each page links to upstream projects and includes a machine-readable catalog.

| 角色 / Character | 别名 / Alias | 条目 / Entries |
| --- | --- | ---: |
| [DeepSeek 鲸鱼娘](characters/ai-gijinka/deepseek-whale/) | 蓝色大肥鱼 | 12 |
| [GPT 娘](characters/ai-gijinka/gpt-chan/) | ChatGPT娘 | 2 |
| [Gemini 娘](characters/ai-gijinka/gemini-chan/) | GEMMI-Chan | 2 |
| [菲比](characters/acg-memes/phoebe/) | Phoebe | 4 |
| [弗洛洛 / 糯糯](characters/acg-memes/phrolova-nuonuo/) | Phrolova | 1 |
| [高松灯 / 凑企鹅 / 咕咕嘎嘎](characters/acg-memes/tomori-penguin/) | Tomori Takamatsu | 4 |
| [Doro](characters/acg-memes/doro/) | Dorothy meme | 4 |
| [东海帝王](characters/acg-memes/tokai-teio/) | Tokai Teio | 4 |

## [网页预览 / Web Preview](https://sanyue-7.github.io/cyber-pet-atlas/)

在线访问：**[https://sanyue-7.github.io/cyber-pet-atlas/](https://sanyue-7.github.io/cyber-pet-atlas/)**（支持别名搜索、明暗切换、本地音频/视频/图片拖入试听）。

本地运行：`python scripts/build_site.py`，打开 `site/index.html`，或运行 `python -m http.server 8000 -d site` 后访问 [localhost:8000](http://localhost:8000/)。  
将获准公开的音频、视频或图片放入 `characters/<group>/<slug>/preview/` 后重新构建即可预览。拖入网页的文件只在本机打开。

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

"""Generate the offline catalog and Pages media tree."""
from datetime import datetime, timezone
import json
from pathlib import Path
import shutil
from urllib.parse import quote, urlsplit

from validate import ROOT, preview_path, read

SITE = ROOT / "site"
MEDIA = SITE / "media"
KINDS = {
    "audio": {".mp3", ".wav", ".ogg", ".m4a", ".flac", ".opus"},
    "video": {".mp4", ".webm", ".mov"},
    "image": {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"},
}


def kind(path):
    return next((key for key, extensions in KINDS.items()
                 if path.suffix.lower() in extensions), "none")


def publish(value):
    if value.startswith("characters/"):
        path = preview_path(value)
        relative = path.relative_to(ROOT / "characters")
        if "preview" in relative.parts[2:3]:
            relative = Path(*relative.parts[:2], *relative.parts[3:])
        else:
            relative = Path("_linked") / relative
        target = MEDIA / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            shutil.copyfile(path, target)
        value = quote(target.relative_to(SITE).as_posix())
    media_kind = kind(Path(urlsplit(value).path))
    return dict(media_kind=media_kind, media_src=value if media_kind != "none" else "")


def main():
    if MEDIA.exists():
        shutil.rmtree(MEDIA)
    SITE.mkdir(exist_ok=True)
    characters, assets, local = [], [], []
    for path in sorted(ROOT.glob("characters/*/*/assets.json")):
        data = read(path)
        rows = data.pop("assets")
        data.pop("$schema")
        group, slug = path.parent.parts[-2:]
        identity = dict(group=group, slug=slug, character=data["character"],
                        aliases=data["aliases"], tags=data["tags"])
        characters.append(dict(data, group=group, slug=slug, count=len(rows)))
        for row in rows:
            url = row.get("preview_url") or row.get("download_url", "")
            assets.append({**identity, **row, **publish(url)})
        folder = path.parent / "preview"
        for file in sorted(folder.rglob("*")):
            if any(part.startswith(".") for part in file.relative_to(folder).parts):
                continue
            if file.is_file() and kind(file) != "none":
                local.append(dict(identity, title=file.name, format=file.suffix[1:],
                                  storage_type="local", size=file.stat().st_size,
                                  **publish(file.relative_to(ROOT).as_posix())))
    tools = read(ROOT / "voices/toolchains.json")
    stats = dict(characters=len(characters), assets=len(assets),
                 toolchains=len(tools), local_media=len(local))
    catalog = dict(generated_at=datetime.now(timezone.utc).isoformat(),
                   characters=characters, assets=assets, toolchains=tools,
                   local_media=local, stats=stats)
    payload = json.dumps(catalog, ensure_ascii=False, indent=2)
    (SITE / "catalog.json").write_text(payload + "\n", encoding="utf-8")
    (SITE / "catalog-data.js").write_text(
        "window.CPA_CATALOG = " + payload + ";\n", encoding="utf-8")
    print("Built: {characters} characters, {assets} assets, {toolchains} toolchains, "
          "{local_media} preview files".format(**stats))


if __name__ == "__main__":
    main()

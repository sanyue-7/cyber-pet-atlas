"""Validate the Draft-07 subset used by this repository."""
from datetime import date
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
TYPES = {"array": list, "object": dict, "string": str, "boolean": bool}


def preview_path(value):
    path = ROOT / value
    if ".." in Path(value).parts or ROOT not in path.resolve().parents:
        raise ValueError("preview_url outside repository")
    return path


def check(value, rule, path):
    if not isinstance(value, TYPES[rule["type"]]):
        raise ValueError("{} expected {}".format(path, rule["type"]))
    if isinstance(value, dict):
        fields = rule["properties"]
        for key in rule["required"]:
            if key not in value:
                raise ValueError("{} missing {}".format(path, key))
        for key, item in value.items():
            if key not in fields and not rule["additionalProperties"]:
                raise ValueError("{} unknown field {}".format(path, key))
            check(item, fields[key], path + "." + key)
            if key == "preview_url" and item.startswith("characters/"):
                preview_path(item)
    elif isinstance(value, list):
        for index, item in enumerate(value):
            check(item, rule["items"], "{}[{}]".format(path, index))
    elif "const" in rule and value is not rule["const"]:
        raise ValueError(path + " must be false")
    elif "enum" in rule and value not in rule["enum"]:
        raise ValueError("{} expected one of {}".format(path, rule["enum"]))
    elif "pattern" in rule and not re.search(rule["pattern"], value):
        raise ValueError("{} invalid string {!r}".format(path, value))
    if isinstance(value, str) and rule.get("format") == "date":
        try:
            date.fromisoformat(value)
        except ValueError:
            raise ValueError("{} invalid date {}".format(path, value))


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def main():
    schema_path = ROOT / "schema/asset.schema.json"
    try:
        schema = read(schema_path)
    except (OSError, ValueError) as error:
        print(schema_path, error, file=sys.stderr)
        return 1
    asset = schema["properties"]["assets"]["items"]["properties"]
    fields = {key: asset[key] for key in ("id", "source_url", "verified_at")}
    for key in ("name", "category", "description"):
        fields[key] = asset["title"]
    tools = {"type": "array", "items": {
        "type": "object", "properties": fields,
        "required": list(fields), "additionalProperties": False}}
    characters = sorted(ROOT.glob("characters/*/*/assets.json"))
    template = ROOT / "characters/_template/assets.json"
    voices = ROOT / "voices/toolchains.json"
    assets, tool_ids = {}, {}
    failed = False
    for path in characters + [template, voices]:
        try:
            data = read(path)
            check(data, tools if path == voices else schema, "$")
            seen = tool_ids if path == voices else assets
            for row in data if path == voices else data["assets"]:
                key = row["id"]
                if key in seen:
                    raise ValueError("duplicate id {} (first in {})".format(key, seen[key]))
                seen[key] = path.relative_to(ROOT)
        except (ValueError, OSError) as error:
            print("{}: {}".format(path.relative_to(ROOT), error), file=sys.stderr)
            failed = True
    if not failed:
        print("OK: {} characters, {} assets, {} toolchains, template valid".format(
            len(characters), len(assets), len(tool_ids)))
    return int(failed)


if __name__ == "__main__":
    sys.exit(main())

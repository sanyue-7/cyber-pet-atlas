"""Check indexed sources without downloading model files."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
import json
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


def probe(url, timeout):
    for method in ("HEAD", "GET"):
        try:
            request = Request(url, method=method, headers={
                "User-Agent": "Mozilla/5.0 (compatible; CyberPetAtlas/0.1; link checker)"
            })
            with urlopen(request, timeout=timeout) as response:
                return "ok", response.status
        except HTTPError as error:
            error.close()
            if method == "HEAD" and error.code in (405, 403, 501):
                continue
            return ("warn" if error.code in (401, 403, 408, 429) or error.code >= 500
                    else "fail"), error.code
        except (URLError, OSError) as error:
            return "warn", str(error)
        except ValueError as error:
            return "fail", str(error)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--timeout", type=float, default=10)
    parser.add_argument("--only-file", type=Path)
    parser.add_argument("--strict", action="store_true")
    args = parser.parse_args()
    if args.timeout <= 0:
        parser.error("timeout must be positive")
    files = [args.only_file] if args.only_file else [
        *ROOT.glob("characters/*/*/assets.json"), ROOT / "voices/toolchains.json"]
    urls = set()
    for path in files:
        data = json.loads(path.read_text(encoding="utf-8"))
        for row in data if isinstance(data, list) else data["assets"]:
            urls.update(row[key] for key in ("source_url", "download_url") if key in row)
    counts = Counter()
    with ThreadPoolExecutor(max_workers=6) as pool:
        jobs = {url: pool.submit(probe, url, args.timeout) for url in sorted(urls)}
        for url, job in jobs.items():
            status, detail = job.result()
            counts[status] += 1
            print(status, detail, url)
    print("ok={ok} warn={warn} fail={fail}".format(**{
        key: counts[key] for key in ("ok", "warn", "fail")}))
    return int(bool(counts["fail"] or (args.strict and counts["warn"])))


if __name__ == "__main__":
    raise SystemExit(main())

"""Change the site's base URL everywhere it is written.

site.json holds the one true base URL. Static HTML can't read it at runtime
(crawlers need canonical/og tags in the HTML), so this script rewrites every
copy of it in one go.

Usage:
    python tools/set_base_url.py https://www.example.com/

It replaces:
  * the full base URL (canonical, og:url, og:image, twitter:image, sitemap.xml, robots.txt, README)
  * the base path, e.g. "/HishamPortfolio/", which 404.html uses for its absolute links
and then saves the new URL in site.json.
"""
import json
import sys
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "site.json"
TARGETS = ["*.html", "work/*.html", "sitemap.xml", "robots.txt", "README.md"]


def normalise(url: str) -> str:
    url = url.strip()
    if not url.startswith(("http://", "https://")):
        sys.exit("The base URL must start with http:// or https://")
    return url if url.endswith("/") else url + "/"


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)

    old_url = json.loads(CONFIG.read_text(encoding="utf-8"))["baseUrl"]
    new_url = normalise(sys.argv[1])
    if old_url == new_url:
        print("Base URL is already", new_url)
        return

    old_path = urlparse(old_url).path or "/"
    new_path = urlparse(new_url).path or "/"

    changed = []
    for pattern in TARGETS:
        for f in sorted(ROOT.glob(pattern)):
            text = f.read_text(encoding="utf-8")
            updated = text.replace(old_url, new_url)
            if f.name == "404.html" and old_path != new_path:
                # Absolute attribute values like href="/HishamPortfolio/css/...".
                updated = updated.replace('"' + old_path, '"' + new_path)
                updated = updated.replace("base path: " + old_path, "base path: " + new_path)
            if updated != text:
                f.write_text(updated, encoding="utf-8", newline="")
                changed.append(f.relative_to(ROOT).as_posix())

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    config["baseUrl"] = new_url
    CONFIG.write_text(json.dumps(config, indent=2) + "\n", encoding="utf-8")
    print(f"{old_url} -> {new_url}")
    for name in changed:
        print("  updated", name)


if __name__ == "__main__":
    main()

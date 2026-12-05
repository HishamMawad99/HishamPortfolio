"""Serve screenshots, the portrait and the RPA video from jsDelivr instead of GitHub Pages.

Why: from some networks (e.g. in Egypt) GitHub Pages downloads at a few KB/s,
while jsDelivr serves the very same files from this repository many times faster.

jsDelivr URLs are pinned to a commit, so browsers cache them for a year.
That also means: after you upload NEW or CHANGED images, point the site at the
commit that contains them.

Usage:
    python tools/set_asset_cdn.py <commit-sha>   # use jsDelivr at that commit
    python tools/set_asset_cdn.py local          # go back to plain relative paths

Find the commit SHA on GitHub: open the repository, click the commit count
("N commits") and copy the full SHA of the latest commit.

The og:image, favicon, apple-touch-icon and the CV stay on GitHub Pages.
The chosen setting is saved in site.json as "assetCdn".
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = ROOT / "site.json"
REPO = "HishamMawad99/HishamPortfolio"
PAGES = ["index.html", "work/*.html"]
KEEP_LOCAL = {"og-image.jpg", "apple-touch-icon.png"}

# A reference to assets/img/... or assets/video/..., with whatever prefix it has now:
# "../" (case pages), a jsDelivr prefix from an earlier run, or nothing.
REF = re.compile(
    r'(?P<prefix>\.\./|https://cdn\.jsdelivr\.net/gh/[^/"\s]+/[^@/"\s]+@[0-9a-f]+/)?'
    r'(?P<path>assets/(?:img|video)/(?P<name>[A-Za-z0-9._-]+))'
)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    arg = sys.argv[1].strip()
    if arg == "local":
        cdn = None
    elif re.fullmatch(r"[0-9a-f]{7,40}", arg):
        cdn = f"https://cdn.jsdelivr.net/gh/{REPO}@{arg}/"
    else:
        sys.exit("Give a commit SHA (hex) or 'local'.")

    for pattern in PAGES:
        for f in sorted(ROOT.glob(pattern)):
            local_prefix = "../" if f.parent.name == "work" else ""
            text = f.read_text(encoding="utf-8")

            def swap(m: re.Match) -> str:
                # Leave absolute GitHub Pages URLs (og:image) and small/head assets alone.
                start = m.start()
                if text[max(0, start - 20):start].endswith("HishamPortfolio/"):
                    return m.group(0)
                if m.group("name") in KEEP_LOCAL:
                    return m.group(0)
                return (cdn or local_prefix) + m.group("path")

            updated = REF.sub(swap, text)
            if updated != text:
                f.write_text(updated, encoding="utf-8", newline="")
            print(f"{f.relative_to(ROOT).as_posix()}: {updated.count('cdn.jsdelivr.net/gh/')} jsDelivr references")

    config = json.loads(CONFIG.read_text(encoding="utf-8"))
    config["assetCdn"] = cdn or "local"
    CONFIG.write_text(json.dumps(config, indent=2) + "\n", encoding="utf-8")
    print("assetCdn =", config["assetCdn"])


if __name__ == "__main__":
    main()

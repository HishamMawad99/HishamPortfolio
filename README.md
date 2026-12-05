# Hisham Mawad · portfolio

Static portfolio site: plain HTML, CSS and vanilla JavaScript. No framework, no build step and no npm. GitHub Pages serves the repo as it is.

Live: https://hishammawad99.github.io/HishamPortfolio/

## Folder structure

```
index.html                  Home page
404.html                    Not-found page (uses absolute /HishamPortfolio/ paths, see below)
work/
  nirvana-people.html       Case study 01
  suppliers-platform.html   Case study 02
  operation-requests.html   Case study 03
css/styles.css              The one shared stylesheet (design tokens at the top, in :root)
js/
  site.js                   Mobile nav, ARIA tabs, smooth scrolling to anchors
  demo-core.js              Small render/state helper shared by the three demos
  demo-hr.js                "HR leave" demo
  demo-suppliers.js         "Add a supplier" demo
  demo-ops.js               "Log a request" demo
assets/
  favicon.svg               "HM" icon
  img/                      Screenshots, portrait, Power BI pages, og-image.jpg, apple-touch-icon.png
  video/                    rpa-bot.mp4 + rpa-poster.jpg
  cv/Hisham-Mawad-CV.pdf
site.json                   The base URL and the image CDN setting, kept in one place
tools/set_base_url.py       Rewrites the base URL everywhere (see below)
tools/set_asset_cdn.py      Points images and the video at jsDelivr (see below)
sitemap.xml, robots.txt, .nojekyll
```

`design/` and `HANDOFF.md` are reference files that stay on your machine. They are in `.gitignore`, so they never reach GitHub.

## Preview locally

From the repo folder:

```bash
python3 -m http.server 8000
```

On Windows use `py -m http.server 8000`. Then open http://localhost:8000.

Use a server rather than opening the files directly: the demos are ES modules, and browsers block those on `file://`.

`404.html` uses absolute `/HishamPortfolio/...` paths, so it only looks right on GitHub Pages, or locally if you serve the **parent** folder and open http://localhost:8000/HishamPortfolio/404.html with the repo folder named `HishamPortfolio`.

## Deploy

1. Push to `main`.
2. On GitHub: Settings → Pages → Deploy from a branch → `main` / `/ (root)`.

There are no analytics, cookies or third-party scripts beyond Google Fonts. Screenshots, the portrait and the RPA video are served by jsDelivr, a free public CDN, from this same repository (see below). It serves files only; it runs no scripts and sets no cookies.

## Images load from jsDelivr

From some networks (Egypt included) GitHub Pages downloads at only a few KB/s, while jsDelivr serves the same files from this repository 20–50× faster. So every screenshot, the portrait and the video point to:

```
https://cdn.jsdelivr.net/gh/HishamMawad99/HishamPortfolio@<commit-sha>/assets/...
```

The URL is pinned to a commit, so browsers and the CDN cache each file for a year. The current commit is saved in `site.json` as `assetCdn`. The og:image, favicons and the CV stay on GitHub Pages.

**When you add or replace an image or the video:**

1. Upload the new files to `main` first.
2. Copy the full SHA of that commit (on GitHub, click "N commits" and use the copy button).
3. Run `python3 tools/set_asset_cdn.py <that-sha>`, then upload the changed HTML pages.

To go back to plain relative paths, run `python3 tools/set_asset_cdn.py local`. Locally the pages still work either way, but with the CDN on, they show the images from the pinned commit, not the files on your disk.

## Base URL / moving to a custom domain

The base URL lives in `site.json`. Static HTML can't read it at runtime (canonical and Open Graph tags must be in the HTML for crawlers), so it is also written into each page's `<head>`, `sitemap.xml`, `robots.txt`, and as a path (`/HishamPortfolio/`) in `404.html`. To change all of them at once:

```bash
python3 tools/set_base_url.py https://www.your-domain.com/
```

All other links use relative paths, so they need no changes. Images that load from jsDelivr don't depend on the base URL either.

Note: search engines only read `robots.txt` at the root of a domain, so on a project site (`/HishamPortfolio/`) it is ignored until you move to your own domain. The sitemap can still be submitted directly in Google Search Console.

## Updating content

- **Copy:** edit the text straight in the HTML file. All copy on a page lives in that page's HTML, except the demos (in `js/demo-*.js`).
- **Images:** put optimised files in `assets/img/` and keep the `width` and `height` attributes in step with the image's real pixel size (they prevent layout shift). Images below the fold keep `loading="lazy" decoding="async"`.
- **Screenshots come in three sizes:** the full image (`name.jpg`, 1600–1800px) plus `name-1080.jpg` and `name-640.jpg`. Each `<img>` lists all three in `srcset`, so phones download the 640px copy (about 25KB instead of 100–165KB). When you replace a screenshot, replace all three files, then update the jsDelivr commit (see "Images load from jsDelivr").
- **Colours, radii, type sizes:** change the tokens at the top of `css/styles.css`.
- **CV:** replace `assets/cv/Hisham-Mawad-CV.pdf` and keep the same file name.
- **Social preview:** `assets/img/og-image.jpg` (1200×630).

## Adding a new case study

1. Copy `work/operation-requests.html` to `work/<new-slug>.html`.
2. Change the `<title>` (`<Project name> · Case study · Hisham Mawad`), the meta description, and the canonical, `og:url`, `og:title`, `og:description` and `twitter:*` tags.
3. Replace the content sections. The building blocks are all in `styles.css`:
   `case-hero` / `case-meta` / `case-did` / `shot-frame` (top), `problem` + `info-card` (the problem), `feature` (+ `reverse` for text-first rows) with a `feature-media tint-*` (screenshots), `result-list`, `tools-list` and `next-case`.
4. If it has a demo, add a `<div data-demo="...">` and a `<script type="module">` for its demo file; otherwise delete the "Try it" section and its nav link.
5. Update the "Next case study" links so the chain still loops through every case.
6. Add a card for it on `index.html` in the `#work` section.
7. Add its URL to `sitemap.xml`.

## Demos

The three demos are simplified ports of the real apps' logic. They keep everything in memory: no `localStorage`, no network calls, and they reset on reload. On the home page each demo sits in its own tab panel and is hidden, not re-created, when you switch tabs, so its state is kept.

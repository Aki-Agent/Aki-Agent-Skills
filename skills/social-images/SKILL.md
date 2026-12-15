---
name: social-images
description: Generates finished social media images (PNG or JPG) from fourteen premade, professionally designed templates with configurable primary, secondary and tertiary colors, background or product photo, logo and texts, and exports them in the sizes each network needs (Instagram, Facebook, LinkedIn, X, TikTok, WhatsApp, YouTube) with Playwright in the agent sandbox or a local Edge/Chrome, including automatic text fitting and a QA report (overflow, overlap, story safe zone, pixel-measured contrast). Use when a user wants a post, story, carousel cover, promo, giveaway, job post, podcast episode, announcement, quote card, event poster, statistic, comparison, tips list, testimonial or product card that matches their brand.
---

# Social Images

Pick one premade template, fill a JSON config (colors, texts, images) and export it as PNG or JPG in the sizes each network needs. Every template shares one engine: same config keys, same formats, same QA.

## Use this skill when

- The user wants a post, story, carousel cover or banner image for social media.
- The image must use their brand colors, logo or a photo they provide.
- They need the same piece in several sizes (feed, portrait, story, link preview) or for several networks.

Do not use it for photo editing, illustrations generated from scratch, animated posts or video. The templates are layouts: they do not create photos.

## Requirements

| Task | Needs |
|---|---|
| `export.py` (agent sandbox, any OS) | Python 3.9+, Node 18+ (builds the HTML), Playwright for Python: bootstrapped on every run |
| `render.js` (local machine) | Node 22+ (native `WebSocket` and `fetch`), Edge or Chrome installed |
| Preview a template by hand | Any current Chromium browser (`color-mix()`, `:has()`, `text-wrap: balance`) |

No npm packages. Fonts ship with the skill (`fonts/`, SIL OFL): Poppins 400–700 and DM Serif Display regular and italic. Both exporters produce the same pixels from the same HTML and run the same QA.

## Templates

| Template | Look | Best for | Images | Default primary / secondary / tertiary |
|---|---|---|---|---|
| `gradient-launch` | Dark canvas, aurora blobs in the three colors, gradient headline, glass badge | Launches, new features, tech and SaaS | `background` optional (blended), `logo` | `#6d5dfc` / `#22d3ee` / `#f472b6` |
| `photo-overlay` | Full-bleed photo, tinted scrim, serif headline, colored tag; painted landscape without photo | Travel, food, real estate, articles | `background` recommended, `logo` | `#1e3a5f` / `#f97316` / `#fde68a` |
| `editorial-quote` | Warm paper, thin frame, oversized quote mark, serif quote, author portrait or initials | Quotes, opinions, founder notes, excerpts | `photo` optional (portrait), `logo` | `#1f3a2e` / `#b5441b` / `#e9dcc6` |
| `bold-promo` | Saturated field, rotated discount sticker, heavy uppercase, struck price, ticker strip | Sales, discounts, coupons, e-commerce | `background` optional (duotone), `logo` | `#e11d48` / `#fde047` / `#14111a` |
| `event-poster` | Swiss poster: paper, column rules, geometric composition, huge date, icons | Events, webinars, workshops, openings | `background` optional (duotone in the circle), `logo` | `#ef4123` / `#1d3fbb` / `#f3efe6` |
| `stat-highlight` | Data card: dot grid, giant gradient number, rising bar chart, source line | Statistics, survey results, milestones | `logo` | `#2563eb` / `#06b6d4` / `#e0f2fe` |
| `tips-list` | Light card, colored glow, numbered badges, save button | Tips, steps, checklists, carousel covers | `logo` | `#4f46e5` / `#f59e0b` / `#ede9fe` |
| `testimonial` | Brand-color field, floating white card, star rating, serif quote | Reviews, testimonials, social proof | `photo` optional (portrait), `logo` | `#0f766e` / `#f59e0b` / `#ccfbf1` |
| `split-feature` | Half photo, half solid panel, rotated badge on the seam, button | Products, menu items, services, episodes | `photo` recommended, `logo` | `#1e293b` / `#f97316` / `#fde68a` |
| `bold-type` | Solid color poster, giant uppercase statement, block-highlighted words, index number, arrow | Hot takes, manifestos, myths vs facts, carousel covers | `logo` | `#e8461f` / `#16120f` / `#fff1e0` |
| `before-after` | Muted "before" card with crosses, brand "after" card with checks, arrow badge; stacked in story | Before/after, old vs new way, without vs with, comparisons | `logo` | `#4338ca` / `#f59e0b` / `#e0e7ff` |
| `giveaway` | Festive field with confetti, huge headline, prize in ringed circle (gift icon without photo), entry steps, deadline | Giveaways, contests, raffles, celebrations | `photo` optional (prize), `logo` | `#6d28d9` / `#facc15` / `#fb7185` |
| `hiring` | Light card with outlined rings, live hiring chip, large role title, perk chips, location and contract icons | Job openings, internships, volunteer calls, LinkedIn | `logo` | `#2563eb` / `#10b981` / `#e0ecff` |
| `podcast-episode` | Night background, guest portrait in double rings (initials without photo), episode chip, serif title, waveform | Podcast episodes, interviews, webinars, live sessions | `photo` recommended (guest), `logo` | `#312e81` / `#f97316` / `#fde68a` |

`node scripts/render.js --list` prints every template with its fields, image slots, color roles and default colors (text plus JSON); it works on Node 18+. Choose by content first (a sale is `bold-promo`, a review is `testimonial`, a vacancy is `hiring`), then by tone, and tell the user in one line which template you chose and why. Without a photo, `photo-overlay` and `split-feature` show a designed fallback, but they are meant for one.

### Fields per template

| Template | Text fields (`texts`) | Lists |
|---|---|---|
| `gradient-launch` | `brand` `badge` `eyebrow` `title` `subtitle` `cta` `handle` | – |
| `photo-overlay` | `brand` `handle` `eyebrow` `title` `subtitle` `cta` | – |
| `editorial-quote` | `brand` `eyebrow` `title` (the quote) `author` `role` `handle` | – |
| `bold-promo` | `brand` `handle` `eyebrow` `stat` `stat_label` `title` `body` `price` `old_price` `cta` `ticker` | – |
| `event-poster` | `eyebrow` `day` `month` `title` `subtitle` `time` `location` `cta` `brand` `handle` | – |
| `stat-highlight` | `brand` `eyebrow` `stat` `stat_label` `title` `body` `source` `handle` | – |
| `tips-list` | `eyebrow` `title` `brand` `handle` `cta` | `items`: 3–5, strings or `{ "title", "text" }` |
| `testimonial` | `brand` `handle` `eyebrow` `rating` (0–5, halves allowed) `title` (the quote) `author` `role` | – |
| `split-feature` | `brand` `handle` `badge` `eyebrow` `title` `body` `price` `cta` | – |
| `bold-type` | `brand` `handle` `badge` (big index number, decorative) `eyebrow` `title` `body` | – |
| `before-after` | `eyebrow` `title` `before_label` `after_label` `brand` `handle` | `before`: 2–4 strings, `after`: 2–4 strings |
| `giveaway` | `brand` `handle` `eyebrow` `title` `subtitle` (the prize) `deadline` | `items`: 2–4 entry steps |
| `hiring` | `brand` `handle` `eyebrow` `title` (the role) `subtitle` `location` `employment` `cta` | `items`: 2–6 short perks (chips) |
| `podcast-episode` | `brand` (show) `badge` (episode) `eyebrow` `title` `author` (guest) `role` `time` `subtitle` (platforms) `handle` | – |

### Color roles

| Template | Background comes from | Keep this color |
|---|---|---|
| `gradient-launch`, `photo-overlay`, `podcast-episode` | Dark tint of primary | Any |
| `editorial-quote` | Tertiary tint (paper) | Primary dark (it is the text ink) |
| `bold-promo`, `testimonial`, `split-feature`, `bold-type`, `giveaway` | Primary | Tertiary dark in `bold-promo`; tertiary light in `testimonial`; secondary in contrast with primary in `bold-type` and `giveaway` |
| `event-poster` | Tertiary (paper) | Any: text switches to white on a dark tertiary |
| `stat-highlight`, `tips-list`, `before-after`, `hiring` | Tertiary tint | Tertiary light |

Text placed on a brand color uses `--on-<color>`: white when white reaches 3:1 on it, otherwise near-black. QA reports anything below the WCAG threshold.

Map the user's colors to roles; they are not positional. When a brand color does not fit its role (a cream tertiary in `bold-promo`, which wants it dark), first reassign the user's colors among the three roles. Only if `low_contrast` remains, darken or lighten the offending color and tell the user which hex you changed and why (measured: café `#4b2e24` / orange `#f28c28` / cream `#f5e8d0` in `bold-promo` gave `stat_label` 1.66:1 and `ticker` 2.03:1; `#2d180f` / `#bd5b10` / same cream passed).

## Formats and networks

| Format | Size | Aspect |
|---|---|---|
| `square` | 1080 × 1080 | 1:1 |
| `portrait` | 1080 × 1350 | 4:5 |
| `story` | 1080 × 1920 | 9:16; text kept 250 px from top and bottom |
| `landscape` | 1200 × 675 | 16:9 |

`--network` picks the formats for you (`scripts/formats.json`). Several networks can be combined: `--network instagram,linkedin` renders the union once.

| `--network` | Formats rendered | Where each one goes |
|---|---|---|
| `instagram` | `portrait`, `square`, `story` | Feed (4:5 takes the most screen), grid or carousel, Stories and Reels cover |
| `facebook` | `portrait`, `square`, `story` | Feed, feed, Stories |
| `linkedin` | `square`, `landscape` | Feed post, shared link or article image |
| `x` | `landscape`, `square` | Timeline image (16:9), single square image |
| `tiktok` | `story` | Photo post or cover |
| `whatsapp` | `story`, `square` | Status, chat image |
| `youtube` | `landscape` | Community post or 16:9 thumbnail (YouTube scales it; 1280 × 720 is not produced) |

`--format` wins over `--network`. Not covered: 2:3 Pinterest pins, 1.91:1 link cards (1200 × 628) and banners or covers; use the nearest format and say so.

## Workflow

### 1. Gather

Ask only for what is missing:

- **Networks**, to choose formats. If unknown, export `--network instagram` (portrait, square, story).
- **Brand**: colors, logo, or a website. Priority: colors the user states, then the brand guide, then the logo, then the template defaults. If they have nothing, choose a palette that suits the topic and say so.
- **Copy**: the text for each field, in the user's language. Never invent prices, dates, statistics, quotes or job conditions. A missing secondary fact (price, rating, author role) becomes `null`; missing main content (the quote of a `testimonial` or `editorial-quote`, the number of a `stat-highlight`, any `title`) is a question to the user, not an empty field. QA fails an empty `title` with `missing_title`.
- **Photo**: a local file. If they give a URL, download it first; the exporters reject URLs.

### 2. Write the config

```json
{
  "template": "bold-promo",
  "network": "instagram",
  "lang": "es",
  "colors": { "primary": "#2563eb", "secondary": "#facc15", "tertiary": "#0b1020" },
  "texts": { "title": "Todo lo de verano *tiene que irse*", "cta": "Comprar ahora", "ticker": null },
  "images": { "background": "photo.jpg", "logo": "logo.png" },
  "focus": { "background": "50% 30%" }
}
```

| Key | Meaning |
|---|---|
| `template` | Template name (required) |
| `format` | `square`, `portrait`, `story`, `landscape`, an array of them, or `all` |
| `network` | Network name or array of them (see table above); used when there is no `format` |
| `lang` | `lang` attribute of the page (hyphenation, screen readers) |
| `colors` | `primary`, `secondary`, `tertiary` as `#rrggbb`; omitted ones keep the template default |
| `texts` | Field → text. Omitted field: keeps the sample text. `null` or `""`: hides it, and its container when it is the only content |
| `items`, `before`, `after` | Lists (see Fields per template): strings, or `{ "title", "text" }` in `tips-list` |
| `images` | `background`, `photo`, `logo`: local paths relative to the config file. PNG, JPG, WEBP, GIF, SVG, AVIF |
| `focus` | CSS `background-position` per image, to keep a face or product in frame: `"50% 20%"` |
| `title` | Title of the output HTML |

Always set every field the template shows: an omitted field prints the template's sample text (for example `@northwind`). Text markup: `*word*` becomes the template's accent (gradient, italic, highlight or color, see `--list`); a newline forces a line break. The logo replaces the `brand` text when given; use a logo that reads on the template's background (a white logo disappears on `editorial-quote`).

### 3. Export

Choose the exporter by where you run:

| You run in | Command | Browser |
|---|---|---|
| The agent sandbox (Linux, Node 20, `/workspace`) | `python3 scripts/export.py` | Playwright |
| A local machine with Node 22 and Edge or Chrome | `node scripts/render.js` | The installed Edge/Chrome through CDP |

In the sandbox, `render.js` without `--html-only` stops with `Node 22+ is required to drive the browser` (Node 20 has no global `WebSocket`): that is the runtime, not a broken template. Use `export.py`.

**Sandbox (Playwright):**

```bash
python3 scripts/export.py --config /workspace/post.json --network instagram,linkedin \
  --image-format both --out /workspace/social-output/post
```

What `export.py` does on every run (idempotent, survives a recreated sandbox):

1. Imports Playwright; if it is missing, creates `/workspace/.venv` (global pip is blocked by PEP 668), installs `playwright>=1.45,<2` there and re-runs itself under that venv.
2. Builds the self-contained HTML with `node scripts/render.js --html-only` (fonts, images and config embedded; Node 18+).
3. Launches a browser in this order: Playwright's Chromium, Chrome, Edge, `/usr/bin/google-chrome` or Chromium (`--no-sandbox`), and only then `playwright install chromium` into `/workspace/.cache/social-images/ms-playwright`.
4. Per format: opens the HTML at the exact size, waits for the engine, captures the image, captures it again without text to measure contrast, checks the file size in pixels, and writes the files.

**Local machine:**

```bash
node scripts/render.js --config post.json --network instagram --image-format both --out social-output/post
```

`render.js` starts a headless Edge/Chrome on port 9334 when none is running (profile in `.cache/browser-profile`, git-ignored) and closes it at the end; it only closes a browser it started itself.

**Flags (both exporters):**

| Flag | Default | Meaning |
|---|---|---|
| `--config` | – | Config file |
| `--template name\|a,b\|all` | – | Render templates with their sample content (no config) |
| `--format` | config, else `square` | Formats, comma-separated, or `all`; wins over `--network` |
| `--network` | config | Networks, comma-separated (see table) |
| `--out` | `social-output` | Output folder, created if missing. It is a folder, not a file prefix: `--out social-output/post` writes `social-output/post/<name>-square.png`. Use one folder per piece |
| `--name` | config file name | Base name of the outputs |
| `--image-format` | `png` | `png`, `jpg` or `both` |
| `--quality` | 92 | JPG quality 1–100 |
| `--scale` | 1 | Pixel density 1, 2 or 3 (2160 × 2160 for square at 2) |
| `--strict` | off | Warnings also fail |
| `render.js` only: `--html-only`, `--list`, `--port`, `--browser`, `--keep-browser` | – , –, 9334, auto, off | Build only, list templates, browser control |
| `export.py` only: `--cache-dir`, `--node` | `/workspace/.cache/social-images`, `node` | Cache for the venv and Chromium; Node executable |

**PNG or JPG:** PNG is lossless and is what the QA measures; use it when the user will edit the image or it has fine text. JPG at quality 92 is about one seventh of the PNG size (measured: 146–185 KB versus 976–1602 KB) and uploads faster; networks recompress both. With `both` you get the two files from the same render.

**Outputs** in `--out`: `<name>-<format>.png` and/or `.jpg`, `<name>.html` (self-contained; open it with `#format=story` to preview another format) and `<name>.report.json` (QA, contrast per field, text positions, files).

### 4. Verify

The engine fits text first: an element with `data-fit="N"` shrinks in 5 % steps until it takes at most N lines and no word overflows, down to 55 % (60 % or 50 % for big numbers). Then it checks:

| Issue | Severity | Meaning and fix |
|---|---|---|
| `text_too_long` | error | Still too long at the minimum size: shorten the text |
| `text_shrunk` | warning | Fits only below 75 % of the designed size: shorten it for a better result |
| `out_of_canvas`, `clipped` | error | Text leaves the image or its container |
| `overlap` | error | Two texts overlap |
| `too_many_items` | error | More list items than the template fits |
| `missing_title` | error | `title` is `null` or empty: the image has no main content. Ask the user for it |
| `bad_color`, `bad_format`, `image_error`, `missing_font`, `js_error`, `timeout`, `bad_size` | error | Invalid input or a failed render; the message is the real cause |
| `low_contrast` | warning | Text against the pixels under it is below 4.5:1 (3:1 for text ≥ 24 px, or ≥ 18.66 px and semibold) |
| `story_safe_zone` | warning | Story text within 250 px of the top or bottom edge |
| `unused_field`, `unused_image`, `too_few_items` | warning | The config has something this template does not show |

Contrast is measured on pixels: the exporter captures the image a second time with the text hidden and compares each text color (or every color of a gradient text) with what is really under it. The 10th percentile is reported, so text over a busy photo is judged by its worst part.

Exit code 2 means QA errors; the images are still written so you can look at them. Fix the cause (shorter text, another color or `focus`, another template) and export again. Do not deliver an image with QA errors. Exit code 1 is an input, dependency or browser problem, reported with the underlying error (for example pip's SSL error, or `Node not found`).

The exporters cannot judge taste. Look at the images if you can view them: the photo crop (faces, products), that the accent word is the right one, that the logo reads, and that the palette looks intentional. Report anything you could not check.

### 5. Deliver

In the sandbox, hand over each file with `expose_sandbox_file` (one call per file); never `publish_generated_file` for a sandbox file, and never `create_file` for binaries. List per network which file goes where (table above), the template and palette, the fields left empty, the QA result (warnings accepted and why) and what the user should review by eye.

## Adding a template

Copy the closest template and keep its contract:

| Part | Rule |
|---|---|
| `<link rel="stylesheet" href="../scripts/base.css">` and `<script src="../scripts/engine.js"></script>` | Exactly these tags; the exporters inline them |
| `<script type="application/json" id="template-meta">` | `look`, `best_for`, `fields`, `images`, `accent`, `colors`, optional `lists` and `notes` |
| `:root{--primary:#…;--secondary:#…;--tertiary:#…}` | Defaults, in this order, after `/* THEME */` |
| `#canvas data-template="name"` | One canvas; `--w`, `--h` and `--s` (type unit: 1 % of the short side, 9.11 px in landscape) are set by the engine |
| `.f-square`, `.f-portrait`, `.f-story`, `.f-landscape` | Format classes on `#canvas` for per-format layout |
| `data-field`, `data-fit="N"` (`data-min`) | Editable text and its line budget. Put `data-fit` on a block element with height set by its text, not on a box with fixed size |
| `data-qa-ignore` | Decorative text left out of QA (the big index number in `bold-type`) |
| `data-if="a b"` | Container hidden when all listed fields are empty |
| `data-image="background\|photo\|logo"` | `<img>` gets `src`; other elements get `background-image`. The canvas gets `has-<name>` or `no-<name>`: design both states |
| `data-list="key"` + `data-item` + `data-item-field` (`n` = 01, 02…) | Lists filled from the config key of the same name; `data-min`, `data-max`; the list gets `data-count` |
| `data-stars`, `data-initials`, `data-repeat="N"` | Rating stars, initials from a field, decorative repeated copies (ticker) |

Rules learned while building the fourteen: use `color-mix()` instead of `opacity` on text, so QA measures the real color; keep labels on colored chips at `max(calc(var(--s)*1.9),19px)` and semibold; do not lighten the background under accent text (glows and highlights cost 0.5–1:1 of contrast in real runs); in story keep text inside `--pad-y: calc(var(--s)*25)`; an `#canvas …` selector outranks `.f-story …`, so write `#canvas.f-story …` for story overrides. Export `--template <name> --format all` and a config with long text and a photo before committing.

## Limitations

- `render.js` was tested on Windows 11 with Edge headless; `export.py` on Windows 11 with Playwright 1.66.0 for Python, which fell back to the installed Chrome. Neither was run inside the Linux sandbox for this release; the sandbox paths (`/workspace/.venv`, `/usr/bin/google-chrome`) follow the ones `motion-presentations` and `docx-builder` use there.
- Close the headless browser of `render.js` only through `render.js`. Killing Edge or Chrome by name would close the user's windows.
- The engine shrinks text; it never rewrites or truncates it.
- Inside rotated containers (sticker, badge) contrast is sampled over the axis-aligned box of the rotated text, which can include pixels just outside the sticker.
- Two fonts only (Poppins, DM Serif Display). Scripts outside Latin (Arabic, CJK, Devanagari) fall back to system fonts and were not tested.
- Photos are cropped with `background-size: cover`; set `focus` to move the crop. There is no automatic face detection.

## Outputs and privacy

Write outputs outside the skill folder (`/workspace/social-output/` in the sandbox); `social-output/` is git-ignored. Never commit a user's photos, logo, copy or renders. The output HTML embeds the images as base64, so it carries them wherever it goes.

## Quick test

```bash
node scripts/render.js --list
python3 scripts/export.py --config examples/promo.json --network instagram --image-format both --out social-output/test
python3 scripts/export.py --template all --format all --out social-output/samples
```

Expected: the 14 templates listed; `3 image(s) … no QA errors` with a PNG and a JPG each; `56 image(s) … no QA errors`. On a local machine with Node 22, the same two exports run with `node scripts/render.js` and the same flags.

## Measured runs

Windows 11, Node 22.13.1, Python 3.11.9, `--scale 1`. Times are the ones each exporter prints: from browser launch to the last file, without the HTML build or the Playwright install.

| Input | Exporter | Output | Time |
|---|---|---|---|
| `--template all --format all` (14 templates × 4 formats, sample content) | `export.py`, Playwright 1.66.0 → Chrome | 56 PNG, 0 errors, 0 warnings | 36.1 s |
| Same | `render.js`, Edge headless, cold start | 56 PNG, 0 errors, 0 warnings | 53.4 s |
| 14 configs in Spanish with photo, logo and custom palettes, `--format all --image-format both` | `export.py` | 56 PNG + 56 JPG, 0 errors, 0 warnings | 2.9–7.0 s per config |
| Quick test: `examples/promo.json --network instagram --image-format both` | `export.py` | 3 PNG + 3 JPG (portrait, square, story) | 2.7 s |
| First run without Playwright | `export.py` | venv created, `playwright` installed, script re-run under it | depends on the network; pip failed here with the machine's TLS interception (`CERTIFICATE_VERIFY_FAILED`) and the script exited 1 with that error |
| Unknown network, missing image, missing Node | `export.py` | Exit 1 with the real cause, before the browser starts | – |
| Bad color, 6 list items, 150-character title | `export.py` | Exit 2: `bad_color`, `too_many_items`, `text_shrunk` (55 %), `unused_field`; image still written | – |
| `render.js` with no global `WebSocket` (Node 20 simulated) | `render.js` | `--html-only` and `--network linkedin` resolve square + landscape; rendering stops with the Node 22 message | – |

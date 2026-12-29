---
name: landing-pages
description: Builds landing pages as Next.js projects with a static export (the finished site is a folder that works on any hosting) from twenty premade templates in four layouts - software signup, service lead form, single product sale and event registration - using a JSON file with the user's texts, images and three brand colors. Ships reusable React components and a visual library in the brand colors - twelve moving backgrounds, section dividers, ornaments, illustrations, rotating seals and tickers. Includes design, motion and copy rules, content checks that reject sample text, dead links and missing data, and a browser check that measures overflow, overlap, contrast over moving backgrounds, touch targets and headings at phone, tablet and desktop width. Use when a user wants a landing page, sales page, product page, one-page site, signup or lead page, campaign page, or an event, course or webinar page, or wants to redesign one.
---

# Landing Pages (experimental)

Pick a layout for the goal, pick a template for the look, fill one JSON file, build, check, look at the screenshots.

**Every landing is a Next.js project with static export.** `next build` writes the finished site to `out/`: HTML, CSS, JavaScript, fonts and images. No Node server is needed to host it. Do not deliver a hand-written HTML page, and do not turn off `output: 'export'`.

## Use this skill when

- The user wants one page with one goal: sell, collect leads, get signups or registrations.
- They want a page that matches their brand colors, logo and photos.

Do not use it for a site with several pages, a blog, a store with a cart, or an application. The skill does not publish the page, process payments or store form data.

## Requirements

| Task | Needs |
|---|---|
| `build.js` | Node 20.9+ and npm. The first build of each project downloads Next.js and React from the npm registry |
| `check.js` | Node 22+, and Edge or Chrome |
| `check.py` (same checks) | Python 3.9+; installs Playwright and its Chromium on every run if missing. `--channel msedge` or `chrome` uses an installed browser |

Fonts ship with the skill (`fonts/`, SIL OFL) and are copied to the project. The page loads nothing from other servers.

## Steps

Follow them in order. Do not skip step 6.

1. **Goal.** Write in one sentence who visits the page and what they must do. That action decides the layout.
2. **Gather.** Read what the user gave you: site, documents, logo, photos. Ask in one message only for what is missing and cannot be deduced (see [Ask the user](#ask-the-user)).
3. **Choose** the layout and the template in the tables below. If two fit, choose by `best for`. Tell the user which one and why in one line.
4. **Create the project** and see the fields with their limits:

   ```bash
   node scripts/build.js --init workshop --out landing-output
   node scripts/build.js --fields service
   ```

5. **Fill `content/page.json`.** Read [design.md](design.md) sections 1 to 5 first. Replace all the sample text. Delete the sections without real content, and their links in `nav`. Put the images in `public/img/`.
6. **Build and check** until both finish without errors:

   ```bash
   node scripts/build.js --project landing-output
   node scripts/check.js --page landing-output
   ```

7. **Look** at `landing-output/check/*-360.png` first and then `*-1440.png`. If you cannot see images, say so to the user. Go through [Look before delivering](#look-before-delivering).
8. **Deliver** two things: `out/`, which is the site to upload, and the project without `node_modules/` and `.next/`, which is the source to edit. List what is pending: images still missing, form without endpoint, data the user must confirm.

`--project <dir> --check-only` checks the content in less than a second without building. While you edit components, `npm run dev` inside the project shows the page at `http://localhost:3000`.

## Project

| Path | What it is | Edit it? |
|---|---|---|
| `content/page.json` | Texts, links, colors, images, background | Always |
| `public/img/` | Images of the page | Always |
| `templates/<name>/` | Structure (`index.jsx`) and style (`style.css`) of the page | Only for a change that the content file cannot do |
| `components/ui.jsx` | Navigation, buttons, prices, questions, form, footer | Rarely |
| `components/visuals.jsx` | Backgrounds, dividers, ornaments, scenes, seal, ticker | To add a drawing |
| `lib/`, `styles/`, `app/`, `next.config.mjs` | Color engine, shared styles, route, static export | No |

Limits of a static export: no server actions, API routes, redirects, headers or image optimizer. The form posts to `form.action`, an external endpoint.

## Layouts

| Layout | Goal | Sections, in order |
|---|---|---|
| `software` | Trial, account or demo | hero, stats, features, tour, how, quote, pricing, faq, final |
| `service` | Call, message or form | hero, trust, services, how, about, reviews, faq, contact + form |
| `product` | Buy one product | hero, benefits, story, details, gallery, reviews, offer, faq |
| `event` | Register before a date | hero, about, speakers, agenda, tickets, venue, faq |

Which one, when it is not obvious:

| Case | Layout |
|---|---|
| Online course with a start date | `event` |
| Course or e-book sold at any time | `product` |
| Restaurant, hotel, gym | `service`, with the form as a reservation |
| Agency, freelancer, consultant | `service` |
| Mobile app | `software`, with the store link in the buttons |
| Free guide in exchange for an email | `service`: `services` lists what is inside, the form asks only for the email |

## Templates

**Expressive**, with a moving background and drawings:

| Template | Layout | Look | Best for | Background | primary / secondary / tertiary |
|---|---|---|---|---|---|
| `orbit` | software | Night sky, wide rounded letters, planets turning around the product | Platforms, integrations, AI and data tools | `orbits` | `#C6F24E` / `#FF7A59` / `#10162B` |
| `mosaic` | software | Modernist poster: wall of tiles that turn, thick outlines, flat blocks | Creative, education and design tools | `tiles` | `#1F3FD6` / `#FFB61D` / `#FBF4E6` |
| `terrain` | service | Map contour lines behind a tall serif, curved edges, earth colors | Landscaping, architecture, guides, retreats, farms | `contours` | `#2E5339` / `#D9753B` / `#F3EEE2` |
| `parade` | service | Rounded letters, blobs, scalloped edges, a rotating stamp | Pets, children, bakeries, parties, neighborhood shops | `confetti` | `#7A3FF2` / `#FFC93C` / `#FFF6EC` |
| `sunburst` | product | Retro packaging: sun rays, tall condensed letters, a rotating stamp | Food, drinks, coffee, sauces, sweets, toys | `rays` | `#E2401B` / `#FFC53A` / `#FFF3DC` |
| `tide` | product | Calm water: layered waves, light wide letters, round windows | Skin care, wellness, perfume, bedding, tea | `waves` | `#0F5C6E` / `#F2B8A0` / `#EFF7F6` |
| `headliner` | event | Concert poster: stage lights, full-width letters, bands of moving words | Concerts, festivals, sport, premieres | `beams` | `#FF4D8D` / `#D6FF3F` / `#130F1E` |
| `fiesta` | event | Paper cuts and confetti, zigzag edges, tickets with a stub | Community days, family events, fairs, anniversaries | `confetti` | `#0A7F5A` / `#FF8A3D` / `#FFFBF2` |

**Restrained**, still unless you turn on a background:

| Template | Layout | Look | Best for | primary / secondary / tertiary |
|---|---|---|---|---|
| `signal` | software | Saturated color field, centered headline, product screen crossing the edge | Launches, one clear promise, a good screenshot | `#F0563A` / `#1C2A5E` / `#FFFFFF` |
| `workbench` | software | Hairline grid, split hero with the screen running off the right edge, ruled cells | Technical, operational and B2B tools | `#0E6B50` / `#F4B63F` / `#F5F7F4` |
| `nightdesk` | software | Dark slate, headline over a full-width screen, unequal tiles | Developer, creative and data products | `#8FB6FF` / `#FFC78A` / `#191D26` |
| `workshop` | service | Heavy wide lettering on flat color, services as a price list | Trades, repairs, moving, cleaning | `#F6BE0A` / `#1E2B37` / `#FFFFFF` |
| `practice` | service | Calm and rounded, photo in an arch, soft panels | Clinics, therapy, vets, beauty, childcare | `#1D6A78` / `#F7B79C` / `#F1F7F8` |
| `counsel` | service | Large light serif on a deep first screen, columns with thin rules | Law, accounting, consulting, architecture | `#23395B` / `#C58B3B` / `#EEF1F5` |
| `pedestal` | product | Product in the middle of a color field, headline and price at the sides | Objects with a clear silhouette, transparent PNG | `#7A1F3D` / `#F5B3BF` / `#FFF8F9` |
| `catalog` | product | Printed catalog: tall photo, very large serif, uneven gallery | Furniture, fashion, ceramics, food, books | `#2F5240` / `#DE8A3A` / `#E9EEE8` |
| `poster` | product | Expanded black lettering across the page, one loud color | Sport, audio, tools, drinks, streetwear | `#FF5B1F` / `#15171B` / `#E6E8EB` |
| `lineup` | event | Programme poster, very large date, ruled session list | Conferences, meetups, festivals | `#2D22A6` / `#FF8266` / `#F4F4FA` |
| `evening` | event | Dark invitation, date inside a moon, programme set like a menu | Dinners, concerts, tastings, galas | `#F2A98F` / `#A98BE8` / `#1E1528` |
| `campus` | event | Registration card that stays beside the text | Workshops, courses, webinars, open days | `#0B62A8` / `#FFCE4B` / `#FFFFFF` |

Templates of the same layout read the same fields, so you can change the look and keep the content:

```bash
node scripts/build.js --project landing-output --use terrain
node scripts/build.js --gallery signal,orbit,mosaic --out landing-gallery
```

`--use` keeps the colors of the user and replaces them only if they were still the defaults of the previous template. `--gallery` builds the sample page of each template in one project, to compare them; `all` builds the twenty.

## Backgrounds and components

`visuals.background` changes the background of the first screen in any template: `aurora`, `grid`, `dots`, `rays`, `beams`, `pulse`, `waves`, `threads`, `orbits`, `contours`, `tiles`, `confetti` or `none`. They take the brand colors, and their strength is limited so that the text on top stays readable.

[design.md](design.md) section 10 says which background fits which subject and how much motion a page can hold. Its section "Components" lists every React component with its props. Use them before writing new markup.

Visitors can stop the motion with the "Pause motion" button of the footer. If their system asks for reduced motion, nothing moves.

## Ask the user

| Always | Only if it applies |
|---|---|
| What must the visitor do, and where does the button lead | Form endpoint (URL that receives the data) |
| Real prices, dates, phone, address | Photos and screenshots |
| Brand colors and logo, or permission to choose | Reviews, customers and figures that can be published |
| | Address of the page, and whether it goes in a subfolder |

If they do not answer something, leave the section out and list it as pending. **Never invent** customers, reviews, ratings, figures, prices, certifications or deadlines.

## Content file

```json
{
  "template": "workshop",
  "lang": "en",
  "colors": { "primary": "#F6BE0A", "secondary": "#1E2B37", "tertiary": "#FFFFFF" },
  "visuals": { "background": "none" },
  "ui": { "menu": "Menu", "skip": "Skip to content", "choose": "Choose an option", "optional": "optional", "pause": "Pause motion", "play": "Play motion" },
  "meta": { "title": "Northgate Plumbing: repairs with a fixed price", "description": "...", "url": "https://..." },
  "brand": { "name": "Northgate", "logo": { "src": "img/logo.svg", "alt": "Northgate" } },
  "nav": [{ "label": "Services", "href": "#services" }],
  "hero": {
    "title": "Fixed today, at the *price we agreed*",
    "text": "...",
    "cta": { "label": "Request a visit", "href": "#contact" },
    "image": { "src": "img/van.jpg", "alt": "Plumber unloading tools from a van", "position": "50% 30%" }
  }
}
```

| Rule | Detail |
|---|---|
| Colors | `primary` buttons and large fields, `secondary` accent, `tertiary` page background (light or dark). Any palette works: text colors are derived until they reach WCAG AA |
| Images | Paths relative to `public/`: `img/van.jpg` is `public/img/van.jpg`. PNG, JPG, WebP, AVIF, GIF or SVG, below 600 KB. Hero 1600 px wide, others 1200 px, portraits 600 px |
| Without an image | The template shows a drawn screen, an illustration or a composition in the brand colors; `counsel` omits it. Tell the user it is a placeholder |
| Links | `#section`, `https://`, `mailto:`, `tel:` or a relative path. A link to a section that is not on the page is an error |
| Text | `*word*` for emphasis: italic, color or a marker stroke, depending on the template. `\n` for a line break |
| Other languages | Set `lang` and translate the six `ui` texts. The fonts cover Latin and Latin Extended |
| `meta.url` | Final address of the page. Without it there is no canonical link or social image |
| Icons | `node scripts/build.js --list` prints the names at the end |

If your harness has an image generator, use it for backgrounds, still lifes or illustrations. Do not generate the user's product, premises, team or customers: a visitor would take them as real.

## Publish

- Upload the content of `out/` to the root of the hosting.
- For a subfolder, build with its path in the environment variable `NEXT_PUBLIC_BASE_PATH`, for example `/promo`, and upload `out/` to that folder.
- Opening `out/index.html` with a double click shows a page without styles, because its paths start at the root of a site. Send the screenshots as a preview, or serve the folder over HTTP.

## Checks

`build.js` checks the content first. Exit code 2 means content errors: nothing is built until they are fixed, except `broken_anchor`, which is measured on the finished page.

| Error | Fix |
|---|---|
| `sample_text` | Replace it with real content, or delete the field. `--allow-sample` turns it and `placeholder_link` into warnings for a draft |
| `sample_figure` (warning) | A price or figure equals the sample. Confirm that it is real |
| `missing_field`, `missing_section` | Fill it. If it belongs to an optional section, you can delete the section |
| `too_long` | Shorten the text. A warning up to 35 % over the limit, an error beyond that |
| `placeholder_link`, `bad_link` | Ask for the real destination |
| `broken_anchor` | Delete the link from `nav`, or point it to a section that exists |
| `missing_image`, `remote_image` | Put the file in `public/img/` |
| `missing_alt` | Describe the image, or `""` if it is only decorative |
| `unknown_background` | Use a name of the list |
| `form_without_action` (warning) | The form does not send anything. Ask for the endpoint |

Exit code 1 is a problem of the tools: the message of npm or Next.js is printed as it is. If npm cannot run or there is another package manager, pass it with `--pm "<command>"`, for example `--pm pnpm`. `Cannot find matching keyid` comes from an old Corepack: update Corepack or Node.

`check.js` serves `out/`, opens it at 360, 768 and 1440 px, and saves full-page screenshots and `report.json` in `check/`.

| Problem | Fix |
|---|---|
| `cta_below_fold`, `tall_title` | Shorten the title, then the hero text |
| `overlap`, `text_outside`, `page_overflow` | Usually a very long word or figure: shorten it. If the text is normal, it is a template bug |
| `low_contrast` | Happens with edited CSS: use the variables and the `on-*` classes of `design.md`. Over a moving background: pass `calm` to the `Backdrop`, or choose another background |
| `page_error` | A JavaScript error or a missing file. The detail names it |
| `blurry_image` | Ask for a larger image |
| `contrast_unmeasured` | Text over a photo or gradient: look at it |

## Look before delivering

The checks measure; they do not know whether the page is good. Look at the screenshots and answer:

- Do I understand in 5 seconds what it offers and what to do?
- Does the background help the subject, or does it compete with the title?
- Does the crop of each photo keep the important part?
- Is any section almost empty, or much heavier than the others?
- Do the cards in a row have a similar amount of text?
- Do all the buttons lead to the same action?
- Is there any fact the user did not give me?

## Limits

- Experimental: tested on Windows with Edge. Not tested in the Linux sandbox.
- Contrast over a moving background is measured at 0, 4 and 9 seconds of the animation, not at every instant.
- The rising entrance of the blocks (`Reveal`) uses CSS scroll animations. Browsers without them show the blocks still.
- No cookie banner, analytics or form backend.
- Fonts do not cover Cyrillic, Greek, Arabic or Asian scripts: the system font is used.

## Quick test

```bash
node scripts/build.js --gallery workshop,orbit --out landing-gallery
node scripts/check.js --page landing-gallery
```

Measured on Windows with Edge:

| Run | Result | Time |
|---|---|---|
| `build.js --gallery workshop,orbit`, first time | exit 0 | 15.5 s to install packages + 5.2 s to build |
| `check.js` on those two pages, 6 views | 0 errors, 0 warnings | 8.5 s |
| `build.js --project`, packages already installed | exit 0 | 3 to 4 s |
| `build.js --gallery all`, packages already installed | exit 0; per page, compressed: HTML 6 to 19 KB, CSS 7 to 8 KB, JavaScript 134 KB | 4.2 s |
| `check.js`, the 20 samples, 60 views | 0 errors, 0 warnings | 64 s |
| `check.js`, 60 pages with minimum, medium and maximum content, images, other palettes and the 12 backgrounds, 180 views | 0 errors, 20 warnings (first screen texts at their maximum length) | 240 s |

---
name: landing-pages
description: Builds landing pages, admin panels and login screens as Next.js projects with a static export (the finished site is a folder that works on any hosting) from forty premade templates in ten layouts - software signup, service lead form, single product sale, event registration, portfolio, launch waitlist, restaurant or hotel booking, donation campaign, admin panel with several screens, and access (sign in, sign up, recovery, code) - using a JSON file with the user's texts, images and three brand colors. Ships reusable React components and a visual library in the brand colors - eighteen moving backgrounds, scroll entrances, animated titles, counters, countdowns, sliding rows, stacked cards, section dividers, ornaments and illustrations - and panel blocks such as sortable tables, charts, boards, calendars, inboxes and settings forms, with light and dark themes. Includes design, motion and copy rules, content checks that reject sample text, dead links and missing data, and a browser check that measures overflow, overlap, contrast over moving backgrounds, touch targets and headings at phone, tablet and desktop width. Use when a user wants a landing page, sales page, product page, one-page site, signup or lead page, campaign page, an event, course or webinar page, a portfolio, a coming-soon page, a restaurant or hotel page, a donation page, a dashboard, back office or admin panel interface, or a login or signup screen, or wants to redesign one.
---

# Landing Pages, Admin Panels and Login Screens (experimental)

Pick a layout for the goal, pick a template for the look, fill one JSON file, build, check, look at the screenshots.

**Every page is a Next.js project with static export.** `next build` writes the finished site to `out/`: HTML, CSS, JavaScript, fonts and images. No Node server is needed to host it. Do not deliver a hand-written HTML page, and do not turn off `output: 'export'`.

## Use this skill when

- The user wants one page with one goal: sell, collect leads, get signups or registrations.
- They want a page that matches their brand colors, logo and photos.
- They need the interface of an admin panel, dashboard or customer area, or the screens to sign in, sign up and recover a password.

Do not use it for a site with several public pages, a blog or a store with a cart. The skill does not publish the page, process payments, store data or check passwords: panels and login screens are the interface, and the API behind them is separate work (see [Panels and login screens](#panels-and-login-screens)).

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
| `components/visuals.jsx` | Backgrounds, entrances, dividers, ornaments, scenes, seal, ticker | To add a drawing |
| `components/app.jsx`, `components/app-client.jsx` | Blocks, menu and forms of panels and login screens | To connect the data, or to add a block |
| `lib/`, `styles/`, `app/`, `next.config.mjs` | Color engine, shared styles, route, static export | No |

Limits of a static export: no server actions, API routes, redirects, headers or image optimizer. The form posts to `form.action`, an external endpoint.

## Layouts

| Layout | Goal | Sections, in order |
|---|---|---|
| `software` | Trial, account or demo | hero, stats, features, tour, how, quote, pricing, faq, final |
| `service` | Call, message or form | hero, trust, services, how, about, reviews, faq, contact + form |
| `product` | Buy one product | hero, benefits, story, details, gallery, reviews, offer, faq |
| `event` | Register before a date | hero, about, speakers, agenda, tickets, venue, faq |
| `portfolio` | Show the work and get an inquiry | hero, work, services, about, clients, quote, contact + form |
| `launch` | Leave an email before the opening | hero + form, opens (countdown), peek, perks, steps, maker, faq, final |
| `place` | Book a table or a room, or come | hero, menu, about, gallery, reviews, visit (hours, address) + form, faq |
| `cause` | Donate, sign or volunteer | hero, goal, why, give, use, stories, help, faq, final |
| `admin` | See how the business is doing and work on its records | user, notices, views made of blocks |
| `access` | Enter, create an account or recover it | side message, views with a form or a message |

Which one, when it is not obvious:

| Case | Layout |
|---|---|
| Online course with a start date | `event` |
| Course or e-book sold at any time | `product` |
| Restaurant, cafe, hotel, spa | `place`. The menu can also list rooms or treatments with their prices |
| Gym, clinic, repair shop | `service` |
| Designer, photographer, architect, agency with projects to show | `portfolio` |
| Consultant or agency without pictures of its work | `service` |
| App, shop, book or product that is not on sale yet | `launch` |
| Petition, volunteers, scholarship fund | `cause`, with the form or payment page of the user in the buttons |
| Mobile app | `software`, with the store link in the buttons |
| Customer area, internal tool, reports | `admin` |
| Invitation, expired link, "check your email" | `access`, as a view with `"kind": "message"` |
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
| `reel` | portfolio | Dark screening room: a strip of film that never stops, pictures as wide as the screen | Film, video, music and event photography, sound studios | `bars` | `#FFB59B` / `#8ED1C4` / `#21121A` |
| `deck` | portfolio | Colored cards: each project covers the previous one as you scroll | Illustrators, product and brand designers, small agencies | `bubbles` | `#2C2A72` / `#FF8FC0` / `#EDF3DC` |
| `liftoff` | launch | Night before the opening: stars, a glowing horizon, a countdown in large figures | Apps, devices, games, shops with a fixed date | `stars` | `#FFD27A` / `#7FB2FF` / `#0D1A30` |
| `teaser` | launch | Street poster: one acid color, huge wide letters, halftone dots that breathe | Streetwear, drinks, music, limited editions | `halftone` | `#D4F23A` / `#4B1D6B` / `#FFFFFF` |
| `trattoria` | place | Neighborhood kitchen: awning stripes that slide, scalloped edge, menu on one large card | Restaurants, pizzerias, bakeries, ice cream shops | `stripes` | `#1F6A48` / `#F0604A` / `#F6F8EA` |
| `lantern` | place | Dim dining room: a glowing round window, large italic serif | Fine dining, wine and cocktail bars, small hotels | `aurora` | `#EFA860` / `#C2604F` / `#15221E` |
| `terrace` | place | Morning by the sea: three tall arches that move at different speeds | Cafes, beach bars, guest houses, spas | `waves` | `#BE4B2C` / `#F6C95F` / `#EAF2FB` |
| `beacon` | cause | Campaign poster: rings that spread, condensed capitals, figures that count up | Urgent campaigns, petitions, health, rights | `pulse` | `#C9184A` / `#FFDD57` / `#FFFFFF` |
| `grove` | cause | Garden in the wind: falling petals, a picture inside a leaf, soft panels | Environment, animals, childhood, care projects | `petals` | `#2B7350` / `#F5A3B7` / `#F4FAF0` |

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
| `folio` | portfolio | Printed index: very large high-contrast serif, projects as ruled rows that open their picture while you scroll | Architects, writers, photographers, quiet studios | `#23443B` / `#D9583B` / `#F2F4F1` |
| `letterbox` | launch | A letter that just arrived: airmail edge, a turning postmark, pinned snapshots | Books, newsletters, crafts, brands where a person speaks | `#B23A2E` / `#2F5C9E` / `#EDF2F6` |
| `gazette` | cause | Front page of a newspaper: masthead, columns with thin rules, a coupon to cut out | Reports, heritage, libraries, causes that need explaining | `#8E1F2B` / `#E9CF9A` / `#F5F6F4` |

**Admin panels**, with light and dark themes. The colors are the starting theme:

| Template | Layout | Look | Best for | primary / secondary / tertiary |
|---|---|---|---|---|
| `ledger` | admin | Quiet office paper: sidebar with groups, hairlines, dense and even blocks | Shops, workshops, offices, teams that work in it all day | `#1F5D4C` / `#E0A33A` / `#F4F5F1` |
| `cockpit` | admin | Control room at night: rail of icons, one ruled surface without gaps, large figures | Monitoring, logistics, infrastructure, data, wall screens | `#7CE0C3` / `#FF9F6E` / `#12181C` |
| `atrium` | admin | Menu along a band of color, content rising over its edge | Panels with few sections, customer areas, occasional users | `#A63D2A` / `#F0C36B` / `#FAF6F0` |
| `studio` | admin | Floating dark menu, large rounded cards, wide spaces | Wellness, education, creative studios, personal finance | `#3E6B2F` / `#F3A6C0` / `#EAEFE3` |

**Login screens**, with a moving background:

| Template | Layout | Look | Best for | Background | primary / secondary / tertiary |
|---|---|---|---|---|---|
| `threshold` | access | Two halves: form on plain paper, message on a field of color with fine lines | B2B tools, services, platforms | `threads` | `#17498F` / `#FF9D5C` / `#FFFFFF` |
| `keyhole` | access | One card in the middle of a moving landscape | Consumer apps, communities, tourism, short forms | `contours` | `#0F6E63` / `#FFC46B` / `#E9F3EF` |
| `passport` | access | Travel document with a perforated edge and a turning stamp, on loud color | Events, clubs, travel, food, culture | `rays` | `#C5341D` / `#1D2B4F` / `#FBF4E6` |
| `vault` | access | Dark room: very large title, fields drawn with one line, circles of light | Finance, security, studios, music | `pulse` | `#E8C46A` / `#7FA8FF` / `#12131A` |

For a product that needs both, create two projects with the same `brand` and `colors`, and point the `action` of the login to the server that opens the panel.

Templates of the same layout read the same fields, so you can change the look and keep the content:

```bash
node scripts/build.js --project landing-output --use terrain
node scripts/build.js --gallery signal,orbit,mosaic --out landing-gallery
```

`--use` keeps the colors of the user and replaces them only if they were still the defaults of the previous template. `--gallery` builds the sample page of each template in one project, to compare them; `all` builds the forty.

## Backgrounds and components

`visuals.background` changes the background of the first screen in any template: `aurora`, `grid`, `dots`, `rays`, `beams`, `pulse`, `waves`, `threads`, `orbits`, `contours`, `tiles`, `confetti`, `stars`, `bubbles`, `petals`, `halftone`, `bars`, `stripes` or `none`. They take the brand colors, and their strength is limited so that the text on top stays readable.

[design.md](design.md) section 10 says which background fits which subject and how much motion a page can hold. Its section "Components" lists every React component with its props. Use them before writing new markup. The movements of the content (entrances, titles by words, counters, countdown, sliding rows, stacked cards) are components too: do not write new keyframes for them.

Visitors can stop the motion with the "Pause motion" button of the footer. If their system asks for reduced motion, nothing moves.

## Panels and login screens

These two layouts have several screens in one `content/page.json`. Each item of `views` is a screen with its own address: the first one is the start page, the others are folders (`out/orders/`). The menu is made from the views. Links between them are written `"@id"`.

```json
{
  "template": "ledger",
  "user": { "name": "...", "role": "...", "links": [{ "label": "Sign out", "href": "https://..." }] },
  "views": [
    { "id": "overview", "label": "Overview", "icon": "home", "title": "...", "action": { "label": "See the orders", "href": "@orders" },
      "blocks": [
        { "type": "stats", "items": [{ "label": "Open orders", "value": "37", "change": "+5", "tone": "info", "trend": [28, 30, 37] }] },
        { "type": "chart", "title": "Sales", "kind": "line", "prefix": "$", "ranges": [{ "label": "Week", "labels": ["Mon", "Tue"], "series": [{ "name": "Sales", "values": [1900, 2300] }] }] },
        { "type": "table", "title": "Orders", "size": "full",
          "columns": [{ "key": "id", "label": "Order" }, { "key": "state", "label": "Status", "type": "status" }, { "key": "email", "label": "Email", "hidden": true }],
          "tones": { "Late": "bad" }, "rows": [{ "id": "K-1", "state": "Late", "email": "..." }] }
      ] }
  ]
}
```

| Block | Shows | Default width |
|---|---|---|
| `stats` | 2 to 4 figures with change, note and small trend line | full |
| `chart` | Lines or bars, 1 to 3 series, one tab for each range | two-thirds |
| `donut`, `ranking` | Parts of a total; ordered list with bars | third |
| `table` | Records with search, filter by status, sorting, pages, detail panel and CSV export | full |
| `board` | Cards in columns that move by dragging or with arrow buttons | full |
| `calendar` | One month with events; a list on phones | two-thirds |
| `activity` | What happened or what comes next | third |
| `inbox` | Conversations with a reply box | full |
| `form` | Settings in sections: texts, selects, dates, switches | full |
| `notice`, `empty` | One warning with a link; a screen that has no data yet | full |

Order of a screen: what needs attention, then figures, then records. `"size"` changes the width (`full`, `two-thirds`, `half`, `third`); make each row add up to one. Three to five blocks per screen are enough.

**Tell the user these limits. Do not present the result as a working system:**

- The data is the one written in `content/page.json`, and it is public: anyone with the address can read it. Never put real customers, passwords or keys there. Use invented records and say that they are examples.
- A static login protects nothing. The server must check the user on every request for data. Hiding a screen is not security.
- Moving a card or typing a setting changes only the open page. Forms post to their `action`; without it they answer "This form is not connected yet".

**To connect real data**, replace the content of the block with a request from the browser: make a component with `'use client'` that asks the API in `useEffect` with `credentials: 'include'`, shows a loading and an error state, and passes the rows to `DataTable`, `Board` or `Inbox` of `components/app-client.jsx`. They receive everything by props.

## Dates, figures and money

- `opens.date` (`launch`) is a real moment with its time zone: `2031-03-14T09:00:00-03:00`. It feeds the countdown. Without a confirmed date delete `opens`. When the date passes the page shows `opens.after` in place of the countdown; build it again without `opens` when you can.
- `goal.raised`, `goal.target` and `use.items[].percent` (`cause`) are numbers without quotes or symbols. The percentages add up to 100. The page does not update them: tell the user that somebody must edit the figure and build again.
- The buttons of `give` open the payment page of the user. The page does not take payments.

## Ask the user

| Always | Only if it applies |
|---|---|
| What must the visitor do, and where does the button lead | Form endpoint (URL that receives the data) |
| Real prices, dates, phone, address | Photos and screenshots |
| Brand colors and logo, or permission to choose | Reviews, customers and figures that can be published |
| | Address of the page, and whether it goes in a subfolder |
| | Launch: opening date with time and time zone |
| | Restaurant or hotel: menu or rooms with prices, hours of each day, booking service |
| | Cause: amount raised, target, use of the money, payment pages, permission of the people in the stories |
| | Panel: who uses it, what they check first, which records they manage and with which columns and statuses |
| | Login: ways to enter (password, company account, code) and the address of the server |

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
| Other languages | Set `lang` and translate the `ui` texts: six in a landing page, about thirty in a panel or a login. `--init` writes them in the content file. The fonts cover Latin and Latin Extended |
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
| `unknown_view`, `unknown_block`, `unknown_column`, `bad_option` | A name that does not exist. The message lists the valid ones |
| `chart_mismatch`, `bad_number`, `bad_date` | One value for each label; numbers without quotes; dates as 2026-03-14, and `opens.date` with time and time zone |
| `past_date` | The opening has already passed. Ask for the new date, or delete `opens` |
| `bad_sum` | The percentages of `use` must add up to 100 |
| `sample_data` (warning) | A screen still shows the sample records. Replace them, or tell the user that they are examples |
| `password_in_content`, `insecure_action` | Delete the password from the file; send it only to `https://` |
| `form_without_action` (warning) | The form does not send anything. Ask for the endpoint |

Exit code 1 is a problem of the tools: the message of npm or Next.js is printed as it is. If npm cannot run or there is another package manager, pass it with `--pm "<command>"`, for example `--pm pnpm`. `Cannot find matching keyid` comes from an old Corepack: update Corepack or Node.

`check.js` serves `out/`, opens it at 360, 768 and 1440 px, and saves full-page screenshots and `report.json` in `check/`. If the browser stops answering for 45 seconds it tries that page again in a new tab; a second failure is exit code 1 with the name of the page.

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
- In a panel: do I see first what needs attention? Does every status have the right color? Does each row of blocks end at the same height?

## Limits

- Experimental: tested on Windows with Edge. Not tested in the Linux sandbox.
- Contrast over a moving background is measured at 0, 4 and 9 seconds of the animation, not at every instant.
- `Reveal`, `Parallax`, `Trace` and `ReadBar` use CSS scroll animations. Browsers without them show everything in place, without movement.
- The cards of `deck` stack only in windows of 900 px or more in width and 720 px in height. On phones they follow one another.
- No cookie banner, analytics or form backend.
- Panels and login screens have no server: no users, sessions, permissions, live data or saved changes.
- The checks open every view in its starting theme, with menus and dialogs closed.
- Panels and login screens ask search engines not to list them (`noindex`). That does not make them private.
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
| `build.js --project`, packages already installed | exit 0 | 3 to 9 s |
| `build.js --gallery all`, packages already installed | exit 0; per page, compressed: landing pages HTML 6 to 19 KB, CSS 9 to 10 KB, JavaScript 135 KB; panels and logins HTML 5 to 13 KB, CSS 14 to 15 KB, JavaScript 141 KB | 6.2 s |
| `check.js`, the 40 samples with all their screens, 252 views | 0 errors, 0 warnings | 176 s |
| `check.js`, 96 landing pages with minimum, medium and maximum content, images, other palettes and the 18 backgrounds, 288 views | 0 errors, 40 warnings (texts at their maximum length: tall titles, button below the first screen, long lines) | 383 s |
| `check.js`, 32 panels and logins with minimum and maximum content, other palettes and the opposite theme, 468 views | 0 errors, 12 warnings (logins with every field at its maximum) | 258 s |

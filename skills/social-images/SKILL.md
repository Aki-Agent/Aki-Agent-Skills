---
name: social-images
description: Generates finished social media images (PNG or JPG) from fifty-four premade, professionally designed templates, seven of them for holidays and seasonal dates, ten for corporate communication and twenty in distinct design styles (magazine cover, neo-brutalist, quiet luxury, seventies retro, bento grid, scrapbook, newspaper, comic, ticket, blueprint), with configurable primary, secondary and tertiary colors, background or product photo, logo and texts, and exports them in the sizes each network needs (Instagram, Facebook, LinkedIn, X, TikTok, WhatsApp, YouTube) with Playwright in the agent sandbox or a local Edge/Chrome, including automatic text fitting and a QA report (overflow, overlap, story safe zone, pixel-measured contrast). Includes a script that makes image backgrounds transparent and guidance for creating logo variants, characters, backgrounds and patterns when the harness has an image generator. Use when a user wants a post, story, carousel cover, promo, giveaway, job post, podcast episode, announcement, quote card, event poster, statistic, comparison, tips list, testimonial, product card, menu or price list, countdown, team profile, magazine-style cover, real estate listing, recipe, app or product screen, roadmap or timeline, monthly recap, throwback or behind-the-scenes post, premium product, event ticket, code snippet, chat or FAQ, music release, match or score, quiz or poll, KPI or quarterly results, case study, webinar, report or e-book download, service overview, event agenda, press statement, award or certificate, partnership, pricing plans, or a holiday post (Christmas, New Year, Valentine's Day, Halloween, Black Friday, Mother's Day, national days, anniversaries) that matches their brand.
---

# Social Images

Pick one premade template, fill a JSON config (colors, texts, images) and export it as PNG or JPG in the sizes each network needs. Every template shares one engine: same config keys, same formats, same QA.

## Use this skill when

- The user wants a post, story, carousel cover or banner image for social media.
- The image must use their brand colors, logo or a photo they provide.
- They need the same piece in several sizes (feed, portrait, story, link preview) or for several networks.
- A logo, character or product image needs a transparent background to go into one of these pieces.

Do not use it for general photo editing, animated posts or video. The templates are layouts: they do not create photos. If your harness has an image generator, use it for the images that go into them (see [Generated assets](#generated-assets)).

## Requirements

| Task | Needs |
|---|---|
| `export.py` (agent sandbox, any OS) | Python 3.9+, Node 18+ (builds the HTML), Playwright for Python: bootstrapped on every run |
| `render.js` (local machine) | Node 22+ (native `WebSocket` and `fetch`), Edge or Chrome installed |
| `cutout.py` (transparent backgrounds) | Python 3.9+; numpy, scipy and Pillow, bootstrapped on every run. `--method ai` adds `rembg` and downloads its model on first use |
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
| `price-list` | Menu board on warm paper, double-ruled frame with corner marks, dotted leaders, prices in the accent color | Menus, daily specials, service and treatment prices, rate cards | `logo` | `#2a1c13` / `#b4441a` / `#f6eddf` |
| `countdown` | Dark stage with spotlight, flip-clock card with seam and hinges, ticks ring, bold title | Countdowns to launches, events, sales and deadlines; daily series | `logo` | `#1b2340` / `#ff5a5f` / `#ffd166` |
| `team-member` | Light card, portrait on an offset color block, tilted sticker, big name, role, bio, tag chips; initials without photo | Meet the team, new hires, speakers, staff profiles | `photo` recommended (person), `logo` | `#0f766e` / `#fde047` / `#effbf8` |

### Design-style templates

Each one commits to a recognizable visual style; pick them when the tone matters as much as the content.

| Template | Look | Best for | Images | Default primary / secondary / tertiary |
|---|---|---|---|---|
| `magazine-cover` | Full-bleed photo under a deep scrim, giant serif masthead, issue line between rules, kicker box, cover lines, barcode | Interviews, features, editions, lookbooks, year in review, carousel covers | `background` recommended (painted backdrop without it), `logo` replaces the masthead | `#1c1a2e` / `#e63946` / `#ffd6a5` |
| `neo-brutal` | Graph paper, thick black outlines, hard offset shadows, highlighter accent, starburst sticker, chunky button | Loud announcements, product drops, agencies, startups, workshops | `logo` | `#3b5bfd` / `#ffd23f` / `#fff4e0` |
| `luxury-minimal` | Deep background, hairline gold double frame, arch window, widely spaced caps, light serif, italic price | Premium products, jewelry, fashion, hotels, fine dining, wine | `photo` optional (in the arch), `logo` | `#1d1a17` / `#c9a96e` / `#f3ebdd` |
| `retro-sunset` | Warm paper, striped setting sun, rainbow arcs, wavy bands, headline with layered offset shadow | Summer events, festivals, music nights, travel, cafés and bars | `logo` | `#7a2e1f` / `#f4a23a` / `#fbeed7` |
| `property-listing` | Rounded photo with status chip, overlapping price tag, pin location, spec counters split by rules | Real estate (sale, rent, sold, open house), rentals, rooms, venues | `background` recommended (painted house without it), `logo` | `#0e3b43` / `#f2c14e` / `#f5f3ee` |
| `recipe-card` | Plate bleeding off the edge on a gingham cloth, serif dish name, time and servings chips, two-column ingredients | Recipes, dish of the day, cooking classes, meal kits, bakeries | `photo` recommended (dish from above), `logo` | `#9a3412` / `#e9b949` / `#fbf6ee` |
| `app-showcase` | Deep gradient with rings, tilted phone mockup bleeding off the edge, floating notification, check-marked features | App launches and updates, SaaS features, digital products, courses | `photo` optional (screenshot; drawn screen without it), `logo` | `#2b1d6b` / `#7cf5c4` / `#ffffff` |
| `polaroid-note` | Dotted paper, tilted instant photo with washi tape and caption, round stamp, sticky note | Throwbacks, behind the scenes, anniversaries, travel diaries, thank-you posts | `photo` recommended, `logo` | `#c2410c` / `#fde68a` / `#f7f1e6` |
| `timeline` | Light tint, thick rail with numbered nodes, highlighted last milestone; horizontal in landscape | Roadmaps, company history, project phases, agendas, how-it-works | `logo` | `#1e40af` / `#f97316` / `#eef2ff` |
| `bento-grid` | Rounded tiles in the three colors plus white and ink: headline, giant number, body, checklist, brand, arrow button | Product updates, monthly recaps, results at a glance, service overviews | `logo` | `#111827` / `#a3e635` / `#eef0f3` |
| `ticket-pass` | Oversized admission ticket on a flat brand field: punched notches, tear line, labeled details, stub with barcode | Events, concerts, screenings, passes, vouchers, open days | `logo` | `#4c1d95` / `#fbbf24` / `#fff8ec` |
| `newspaper` | Vintage front page: serif nameplate, double rules, black-and-white halftone photo, columns, tilted stamp | Big news, press coverage, milestones, openings, birthday front pages | `photo` recommended (halftone sun without it), `logo` replaces the nameplate | `#1c1917` / `#b91c1c` / `#f4efe4` |
| `code-window` | Night desk with color glows, editor window, numbered monospace lines with accent tokens, cursor | Coding tips, changelogs, release notes, terminal commands, dev events | `logo` | `#312e81` / `#5eead4` / `#f0abfc` |
| `chat-thread` | White chat card on a tint: avatar and status, alternating bubbles, reply bar as call to action | FAQs, objections and answers, support tips, onboarding | `logo` | `#0f766e` / `#fb7185` / `#e6f4f1` |
| `comic-pop` | Comic panel: black frame, sunburst, halftone, speech bubble, onomatopoeia burst, caption box | Playful launches, mascots, game nights, youth brands | `photo` optional (cut-out character), `logo` | `#e11d48` / `#fde047` / `#38bdf8` |
| `vinyl-record` | Sleeve with cover art and a grooved disc sliding out, serif title, numbered track list | Releases, playlists, DJ sets, podcast seasons, "top five" lists | `photo` optional (cover art; geometric arcs without it), `logo` | `#7c2d12` / `#fdba74` / `#fef3e2` |
| `match-day` | Scoreboard split diagonally in two team colors, monogram shields, score plate, fixture strip | Matches, final scores, tournaments, esports, any A versus B | `logo` | `#1d4ed8` / `#dc2626` / `#f8fafc` |
| `product-spotlight` | Cut-out product, shown whole, over a large brand disc with floor shadow, price sticker, check-marked benefits | Product launches, best sellers, restocks, cosmetics, food, gadgets | `photo` recommended (cut-out; drawn bottle without it), `logo` | `#14532d` / `#f59e0b` / `#f1f5ec` |
| `blueprint` | Technical sheet: grid, double frame, line-art mechanism with dimension lines, numbered specs, title block | How it is built, engineering, architecture, makers, renovation, specs | `logo` in the title block (light version) | `#1e4fa3` / `#ffd166` / `#eaf2ff` |
| `quiz-poll` | Saturated gradient, oversized question marks, big lettered answer cards | Polls, trivia, this or that, audience research, engagement | `logo` | `#6d28d9` / `#a3e635` / `#f5f0ff` |

### Professional templates

Restrained layouts for companies, firms, institutions and B2B: flat color, strict grids, no stickers or tilted elements.

| Template | Look | Best for | Images | Default primary / secondary / tertiary |
|---|---|---|---|---|
| `kpi-report` | Annual-report page: solid panel with fine arcs and headline, ruled grid of 2–4 key figures with label and change | Quarterly and annual results, business reviews, investor updates, impact reports | `logo` (light version) | `#12355b` / `#5ad1b3` / `#f6f8fa` |
| `case-study` | Photo panel with a solid result card, tight headline, ruled challenge, approach and outcome rows | Client success stories, B2B proof, project summaries, portfolio | `photo` recommended (drawn office facade without it), `logo` | `#3730a3` / `#ffb454` / `#fafaf7` |
| `webinar-invite` | Speaker portrait over an offset block with a name plate, solid bar with calendar tile, time and button | Webinars, keynotes, panels, online training, product demos | `photo` recommended (speaker; initials without it), `logo` | `#0b4f6c` / `#ffc857` / `#f3f7f9` |
| `report-download` | Printed report in perspective with cover art and page edges, check-marked contents, download button | White papers, industry reports, e-books, guides, brochures | `photo` optional (cover art), `logo` (light version) | `#1f2a44` / `#ff8a5b` / `#f4efe6` |
| `service-grid` | Strict grid of 3–6 service cells with geometric marks, the first one filled with the brand color | Service overviews, capabilities, consulting, law and accounting firms, clinics | `logo` | `#1d4d4f` / `#e8a13a` / `#f7f6f2` |
| `agenda-board` | Programme on a deep field: date tile and ruled rows with large times, sessions and speakers | Conference programmes, meeting agendas, training days, weekly schedules | `logo` (light version) | `#2b2d5b` / `#9be15d` / `#f5f6ff` |
| `press-statement` | Company letter on paper: letterhead, heavy rule, dateline, serif headline, text and signature | Statements, press releases, leadership changes, policy updates, service notices | `logo` | `#24407a` / `#c8a45c` / `#fffefb` |
| `award-certificate` | Engraved certificate: double frame, guilloche rosette seal with ribbons, serif title, signature line | Awards, certifications, employee recognition, course completion, service anniversaries | `logo` | `#1f3b57` / `#c9a227` / `#fbf8f0` |
| `partnership` | Two brand fields meeting on a seam, a white name plate per company joined by a plus sign | Partnerships, integrations, mergers, sponsorships, new clients | `logo` (yours) and `photo` (the partner's logo), both optional, dark or full-color | `#14345c` / `#f0803c` / `#fbfaf8` |
| `pricing-plans` | Two or three plan cards with large prices and features, the recommended one filled and tagged | SaaS and membership plans, service packages, retainers, course tiers | `logo` | `#4a2fbd` / `#ffcf4a` / `#f5f4fb` |

These pieces make claims: take every figure, award, client name, price and quote from the user, and ask before naming a client or using a partner's logo.

### Holiday and seasonal templates

| Template | Look | Best for | Images | Default primary / secondary / tertiary |
|---|---|---|---|---|
| `holiday-season` | Evergreen night, snow, hanging glass ornaments on gold strings, serif greeting, optional offer seal | Christmas, winter holidays, end-of-year greetings, holiday hours, seasonal offers | `logo` | `#0f4a35` / `#f2c14e` / `#c8102e` |
| `new-year` | Midnight sky, fireworks bursts, giant gold-gradient year, serif toast | New Year, Lunar New Year, anniversaries, year in review | `logo` | `#101a4a` / `#f5c451` / `#f472b6` |
| `valentine` | Deep rose field, layered heart (photo inside it), floating hearts, italic serif | Valentine's Day, anniversaries, weddings, love-themed offers | `photo` optional (in the heart), `logo` | `#8a1538` / `#ffc2cf` / `#ff5c86` |
| `halloween` | Haunted night, glowing moon with bats, spider web, dark hills, heavy uppercase | Halloween parties and promos, spooky nights, autumn events | `logo` | `#2a1450` / `#ff7a1a` / `#b6f03c` |
| `black-friday` | Black canvas, neon grid floor, giant neon discount, outlined accent, coupon, striped tape | Black Friday, Cyber Monday, Hot Sale, Boxing Day, flash sales | `logo` | `#0b0b0f` / `#d8ff3c` / `#ff3d71` |
| `spring-bloom` | Blush paper, arch window (photo or painted bouquet), blossoms, highlighter accent | Mother's Day, Women's Day, Easter, spring, florists, beauty | `photo` optional (in the arch), `logo` | `#6b1d44` / `#f59ab8` / `#fdf0ea` |
| `celebration` | Warm paper, bunting flags in the three colors, confetti, ribboned rosette with a number | National days, birthdays, anniversaries, Father's Day, Carnival, openings | `logo` | `#173a8a` / `#e2463c` / `#fff8ea` |

The holiday templates are recolorable like the rest; the motif stays, the palette changes. For a date without its own template, pick the closest motif and set the colors:

| Date | Template | Suggested primary / secondary / tertiary |
|---|---|---|
| Hanukkah | `new-year` (stat `null` or the night number) | `#0b2a6b` / `#e8eefc` / `#f2c14e` |
| Diwali | `new-year` | `#2a0f4a` / `#ffb627` / `#ff5d8f` |
| Lunar New Year | `new-year` | `#7a0c0c` / `#ffcc4d` / `#ff7a59` |
| Father's Day | `celebration` | `#1e3a5f` / `#d98e04` / `#f5f1e8` |
| A national day | `celebration` | the flag colors: the darkest as primary, the next as secondary, a light paper as tertiary |
| Easter, Women's Day | `spring-bloom` | `#4c2a6e` / `#f7b2d9` / `#fbf6ff` (Women's Day: `#3b0a57` / `#b388eb` / `#f7f2fb`) |
| Cyber Monday, Hot Sale | `black-friday` | `#050507` / `#00e5ff` / `#ff2e88` |
| Day of the Dead | `halloween` | `#2b0f3a` / `#ff9f1c` / `#ff8fd6` |

Holiday dates vary by country (Mother's Day, Father's Day, national days): take the date from the user, never assume it, and write the holiday's name the way the user does.

`node scripts/render.js --list` prints every template with its fields, image slots, color roles and default colors (text plus JSON); it works on Node 18+. Choose by content first (a sale is `bold-promo`, a review is `testimonial`, a vacancy is `hiring`, a menu is `price-list`, a listing is `property-listing`, a recipe is `recipe-card`, a roadmap is `timeline`, a match is `match-day`, a question to the audience is `quiz-poll`, several results are `kpi-report` and a single one `stat-highlight`, a programme with times is `agenda-board`, an official announcement is `press-statement`, a holiday greeting is its holiday template), then by tone, and tell the user in one line which template you chose and why. Without a photo, `photo-overlay`, `split-feature`, `team-member`, `magazine-cover`, `property-listing`, `recipe-card`, `polaroid-note`, `newspaper`, `product-spotlight`, `case-study` and `webinar-invite` show a designed fallback, but they are meant for one.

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
| `price-list` | `brand` `eyebrow` `title` `subtitle` (italic note under the list) `cta` `handle` | `items`: 3–6 `{ "title", "price", "text" }` (`text` optional); two columns from 5 items in square, always in landscape |
| `countdown` | `brand` `handle` `eyebrow` `stat` (1–3 characters) `stat_label` `title` `subtitle` `cta` | – |
| `team-member` | `brand` `handle` `eyebrow` (sticker) `title` (name) `role` `body` (bio) | `items`: 2–4 short tags |
| `magazine-cover` | `brand` (masthead, 1–2 short words) `badge` (issue line) `handle` `eyebrow` (kicker) `title` `subtitle` | `items`: 2–3 cover lines `{ "title", "text" }` (`text` optional) |
| `neo-brutal` | `brand` `handle` `eyebrow` (tab) `title` `badge` (starburst, 1–2 words or a number) `body` `cta` | – |
| `luxury-minimal` | `brand` `eyebrow` `title` (2–6 words) `subtitle` `price` `cta` `handle` (story and portrait only) | – |
| `retro-sunset` | `brand` `handle` `eyebrow` `title` `subtitle` `time` (date chip) `cta` | – |
| `property-listing` | `brand` `handle` `badge` (status chip) `price` `eyebrow` (property type) `title` `location` `cta` (hidden in square) | `items`: 2–4 specs `{ "title": "3", "text": "Bedrooms" }` |
| `recipe-card` | `brand` `handle` `eyebrow` `title` (dish) `time` `subtitle` (servings) | `items`: 3–8 ingredients (strings) |
| `app-showcase` | `brand` `handle` `eyebrow` `title` `body` `badge` (floating notification) `cta` | `items`: 2–3 features (hidden in portrait and story) |
| `polaroid-note` | `brand` `handle` `eyebrow` (stamp, 1–3 words) `title` `subtitle` (photo caption) `body` (sticky note) | – |
| `timeline` | `brand` `handle` `eyebrow` `title` `cta` | `items`: 3–5 `{ "title": date or phase, "text" }`; the last one is highlighted |
| `bento-grid` | `brand` `handle` `eyebrow` `title` `stat` `stat_label` `body` `cta` | `items`: 2–4 short points |
| `ticket-pass` | `brand` `handle` `eyebrow` (chip) `title` `subtitle` `cta` | `items`: 2–4 details `{ "title": "Date", "text": "May 14" }` |
| `newspaper` | `brand` (nameplate) `eyebrow` (edition line) `handle` `badge` (stamp) `title` `subtitle` `body` | – |
| `code-window` | `brand` `handle` `eyebrow` `title` `badge` (file name) `cta` | `items`: 3–7 code lines (strings, ~38 characters); `*token*` takes the accent |
| `chat-thread` | `brand` `handle` `eyebrow` `title` `author` (contact) `role` (status) `cta` (reply bar) | `items`: 2–5 messages (strings), alternating left and right |
| `comic-pop` | `brand` `handle` `badge` (burst, one word) `title` `body` (caption) `cta` | – |
| `vinyl-record` | `brand` `handle` `eyebrow` `title` `author` (artist) `cta` | `items`: 3–5 tracks (strings) |
| `match-day` | `brand` `handle` `eyebrow` `title` `home` `away` `stat` (`VS` or the score) `time` `location` `cta` | – |
| `product-spotlight` | `brand` `handle` `eyebrow` `title` `body` `price` (sticker) `cta` | `items`: 2–3 short benefits (strings) |
| `blueprint` | `eyebrow` (sheet number) `title` `body` `brand` `handle` `cta` (title block) | `items`: 2–4 specs `{ "title", "text" }` |
| `quiz-poll` | `brand` `handle` `eyebrow` `title` (the question) `cta` | `items`: 2–4 answers (strings); letters A–D are automatic |
| `kpi-report` | `brand` `handle` `eyebrow` `title` `source` | `items`: 2–4 `{ "title": "$4.2M", "text": "Revenue", "note": "+18% vs Q3" }` (`note` optional); values up to 7 characters keep the full size |
| `case-study` | `eyebrow` `title` `stat` (result, 1–6 characters) `stat_label` `brand` `handle` | `items`: 2–3 rows `{ "title": "Challenge", "text" }` |
| `webinar-invite` | `brand` `handle` `eyebrow` `title` `body` `author` (speaker) `role` `day` `month` `time` (with time zone) `cta` | – |
| `report-download` | `brand` `handle` `eyebrow` `title` `badge` (printed on the cover, 1–10 characters) `cta` | `items`: 2–4 contents (strings) |
| `service-grid` | `brand` `handle` `eyebrow` `title` `cta` | `items`: 3–6 services `{ "title", "text" }` (`text` optional); the first one is highlighted |
| `agenda-board` | `brand` `handle` `eyebrow` `title` `day` `month` `location` `cta` | `items`: 3–6 sessions `{ "time", "title", "text" }` (`text` optional) |
| `press-statement` | `brand` `eyebrow` `location` (dateline) `title` `body` (160–320 characters) `author` `role` `handle` | – |
| `award-certificate` | `eyebrow` `title` `subtitle` (recipient) `body` `stat` (seal, 1–5 characters) `stat_label` `author` `role` `brand` `handle` | – |
| `partnership` | `brand` `partner` `eyebrow` `title` `body` `cta` `handle` | – |
| `pricing-plans` | `brand` `handle` `eyebrow` (hidden in landscape) `title` `subtitle` (conditions) `cta` | `items`: 2–3 plans `{ "title", "price", "period", "text", "note" }`; `text` is 2–4 features separated by newlines; `note` tags and highlights the plan, give it to one only |
| `holiday-season` | `brand` `eyebrow` `title` `subtitle` `badge` (offer seal, `null` hides it) `cta` `handle` | – |
| `new-year` | `brand` `eyebrow` `stat` (year) `title` `subtitle` `cta` `handle` | – |
| `valentine` | `brand` `handle` `eyebrow` `title` `subtitle` `cta` | – |
| `halloween` | `brand` `eyebrow` `title` `subtitle` `time` `cta` `handle` | – |
| `black-friday` | `brand` `handle` `eyebrow` `title` `subtitle` `stat_label` `stat` (discount) `badge` (coupon with its label) `cta` `ticker` | – |
| `spring-bloom` | `brand` `handle` `eyebrow` `title` `subtitle` `cta` | – |
| `celebration` | `eyebrow` `stat` `stat_label` (rosette) `title` `subtitle` `cta` `brand` `handle` | – |

### Color roles

| Template | Background comes from | Keep this color |
|---|---|---|
| `gradient-launch`, `photo-overlay`, `podcast-episode` | Dark tint of primary | Any |
| `holiday-season`, `new-year`, `halloween`, `countdown` | Dark tint of primary | Secondary light or saturated: it is the accent text on the dark background |
| `editorial-quote` | Tertiary tint (paper) | Primary dark (it is the text ink) |
| `bold-promo`, `testimonial`, `split-feature`, `bold-type`, `giveaway` | Primary | Tertiary dark in `bold-promo`; tertiary light in `testimonial`; secondary in contrast with primary in `bold-type` and `giveaway` |
| `valentine`, `black-friday` | Primary | Primary dark (very dark in `black-friday`); secondary light (accent and neon) |
| `event-poster` | Tertiary (paper) | Any: text switches to white on a dark tertiary |
| `stat-highlight`, `tips-list`, `before-after`, `hiring` | Tertiary tint | Tertiary light |
| `spring-bloom`, `celebration`, `price-list`, `team-member` | Tertiary (paper) | Tertiary light, primary dark (it is the text ink) |
| `magazine-cover` | Photo under a scrim tinted with primary | Tertiary light (accent and cover-line titles) |
| `luxury-minimal`, `app-showcase` | Dark tint of primary | Tertiary light in `luxury-minimal` (it is the text); secondary light or saturated (accent text) |
| `neo-brutal`, `retro-sunset`, `property-listing`, `recipe-card`, `polaroid-note`, `timeline`, `bento-grid` | Tertiary (paper or tint) | Tertiary light; primary mid to dark in `retro-sunset`, `property-listing`, `recipe-card`, `polaroid-note` and `timeline` (accent ink). Text on primary and secondary tiles, cards and chips switches to white or black on its own |
| `ticket-pass`, `quiz-poll`, `comic-pop` | Primary | Secondary in contrast with primary; tertiary light in `ticket-pass` (paper) and `quiz-poll` (cards) |
| `newspaper`, `chat-thread`, `product-spotlight` | Tertiary (paper or tint) | Tertiary light; primary dark in `newspaper` (ink), mid to dark in the other two; secondary mid to dark in `newspaper` (accent text) |
| `code-window`, `vinyl-record`, `blueprint` | Dark tint of primary | Secondary light or saturated (accent text); tertiary light in `vinyl-record` and `blueprint` (it is the text) |
| `kpi-report`, `report-download`, `agenda-board` | Dark tint of primary (in `kpi-report`, only the panel) | Secondary light or saturated (accent text); tertiary light |
| `case-study`, `webinar-invite`, `service-grid`, `award-certificate`, `pricing-plans` | Tertiary (page or paper) | Tertiary light; primary mid to dark (blocks and accent ink) |
| `press-statement` | Primary (desk), tertiary (paper) | Tertiary very light; primary mid to dark |
| `partnership` | Primary (one field), secondary (the other), tertiary (page) | Primary and secondary clearly different, primary mid to dark; tertiary light |
| `match-day` | Primary (left) and secondary (right) | The two team colors, clearly different; tertiary light |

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
- **Photo**: a local file. If they give a URL, download it first; the exporters reject URLs. If they have none and you have an image generator, offer to create it ([Generated assets](#generated-assets)).
- **Logo**: check that it has a transparent background. A logo in a white box looks broken on most templates: run `cutout.py` on it ([Transparent backgrounds](#transparent-backgrounds)).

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
| `items`, `before`, `after` | Lists (see Fields per template): strings, or objects with the keys that table shows, such as `{ "title", "text" }` |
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

## Generated assets

Check your own tool list for an image generator or editor before writing the config. The skill does not include one and does not depend on it: without one, use the user's images or the templates' built-in fallbacks, and do not promise generated art.

If you have one, first find out what it accepts, from its tool description: reference images (needed for logo and character variants), transparent output, size or aspect ratio, output format. Do not assume any of them.

| Asset | Use it for | Slot | Ask the generator for |
|---|---|---|---|
| Background or scene | Photo templates when the user has no photo | `background` (`photo-overlay`, `magazine-cover`, `gradient-launch`, `bold-promo`, `event-poster`, `property-listing`) | The scene, the light, the brand colors by name and hex, a calm area where the template puts its text, "no text, no logos, no watermark" |
| Pattern or texture | Brand motif, seasonal backdrop | `background` of `gradient-launch` (blended), `bold-promo` (duotone) or `photo-overlay` | Two or three brand colors, small even motif, low contrast, "seamless pattern, edge to edge" |
| Character or mascot variant | Same character in a new pose, outfit, season or expression | `photo` of `team-member`, `giveaway`, `split-feature`, `spring-bloom`, `podcast-episode`, `comic-pop` (shown whole) | The original as reference image; what changes and, explicitly, what stays (face, colors, proportions, line style); whole figure inside the frame with margin; flat key background |
| Product or object | Prize, dish, product without a photo | `photo` of `product-spotlight` (shown whole), `giveaway`, `split-feature`, `luxury-minimal`, `recipe-card` | One object, centered, soft even light, no cast shadow, flat key background |
| Logo variant | One-color or light version for dark templates, seasonal version | `logo` | The original as reference image; "same shapes, same letters, same spacing", the single change; flat key background |

Rules:

- **Keep words out of generated images.** Texts belong in the config, where they are sharp, editable and checked by QA.
- **The user's logo is the default.** Generators redraw letters and proportions. Use a variant only if the user asked for it or accepts it, compare it with the original letter by letter, keep the original file, and say which one you used.
- **One reference for the whole series.** For several pieces with one character, always start from the original image, not from the last variant; differences add up.
- **Do not pass off generated images as evidence.** No invented customer in `testimonial`, no invented property in `property-listing`, no "after" result that did not happen, no real person's likeness without their permission. Tell the user which images are generated.
- **Privacy.** A reference image is sent to the generator's provider. Send the user's logo, photo or character only for what they asked.
- **Size.** Match the slot: at least 1080 px on the short side for `background`, 1024 px for `photo`. For several formats, generate one image per orientation (vertical for `portrait` and `story`, horizontal for `landscape`) or keep the subject in the center and set `focus`: `cover` crops the rest.
- **Look at the result before using it** if you can view images: hands, eyes, extra objects, stray letters, the character's fixed features. Regenerate at most two or three times, then show the user the best one and its flaws.
- **After rendering**, `low_contrast` over a generated background usually means it is too busy or too light under the text: ask for a calmer, darker image before changing the brand colors.

Save the originals and the cutouts next to the config (`/workspace/social-output/<piece>/assets/`), and reference them from `images`.

## Transparent backgrounds

Some generators return real transparency, some ignore the request, and some paint a gray and white checkerboard that only looks transparent. Do not trust the preview or the file extension: run every logo, character and product through `scripts/cutout.py`. It keeps real transparency, detects the painted checkerboard and removes flat backgrounds.

**1. Ask for a background that is easy to remove.** If the tool documents transparent output, use that option. Otherwise add this to the prompt:

```text
Isolated on a perfectly flat, uniform, solid #00ff00 green background that fills the whole frame.
No gradient, no texture, no floor, no cast shadow, no reflection, no glow, no outline.
The whole subject is visible with empty margin on all sides. No green on the subject.
```

| Subject has | Key color |
|---|---|
| No green | Green `#00ff00` |
| Green (plants, green logo) | Magenta `#ff00ff` |
| Green and pink or purple | Blue `#0000ff` |
| Glass, smoke, glow, soft shadows, loose hair | None works well: ask for real transparency, or keep the background and use a photo template |

Avoid white and black: whites of eyes, shirts and dark outlines have the same color as the background. Prefer PNG output to JPG.

**2. Run it.**

```bash
python3 scripts/cutout.py --input mascot.png --out /workspace/social-output/post/assets --trim --pad 15
```

| `--method` | When `auto` picks it | What it does |
|---|---|---|
| `alpha` | The file already has transparent pixels | Keeps them; only trims and checks |
| `checker` | Two neutral colors alternate along the border | Removes both tile colors |
| `key` | At least half of the border is one color | Models the background (follows soft gradients and vignettes), removes it from the edges inwards, computes partial transparency at the edge and replaces the mixed colors there, so no fringe is left |
| `ai` | Never: you choose it | Segmentation with `rembg`, for photos and busy backgrounds. Downloads the model on first use |

| Flag | Default | Meaning |
|---|---|---|
| `--trim`, `--pad N` | off, 0 | Crop to the subject and add N % of transparent margin. `--trim` alone for logos; `--pad 15` for `photo` slots, which crop to fill |
| `--holes` | `auto` | Areas with the background color enclosed by the subject (inside a handle, inside letters). `auto` removes them on green, magenta, blue and checkerboards, and keeps them on white, gray or black, where they can be eyes or teeth; `keep`; `remove`; or the numbers to remove from the report: `--holes 2,3`. For a logo on white, use `remove` unless it has white parts |
| `--despill` | off | Removes the key color's reflection on the whole subject. Not for subjects that contain that color |
| `--color`, `--tolerance` | measured | Background color, and distance (0–255) still taken as background. Raise it in steps of 5 if background remains; lower it if the subject loses parts |
| `--name`, `--out`, `--cache-dir`, `--model` | `<input>-cutout`, `social-output`, as `export.py`, `isnet-general-use` | Output name and folder, cache, `rembg` model |

**3. Check it.** It writes `<name>.png`, `<name>.report.json` and `<name>.check.png`: the result over white, black, gray and magenta. Look at the check image if you can: fringes show on black and white, missing parts on magenta.

| Issue | Severity | Fix |
|---|---|---|
| `not_flat` | error | The border has no dominant color. Generated image: generate it again on a key color. User's photo: `--method ai` |
| `subject_lost` | error | The subject has the background color: another key color, or `--method ai` |
| `nothing_removed` | error | The background is still there: set `--color` or `--method` |
| `no_checker`, `no_alpha`, `bad_hole` | error | The method or hole number you forced does not apply to this image |
| `holes_kept` | warning | Lists each enclosed area with its number, position and size: remove the ones that are gaps |
| `touches_edge` | warning | Normal for a bust cropped at the bottom; otherwise the subject is cut or background remains |
| `soft_result` | warning | More than 15 % is semi-transparent: shadow, glow, or an unsure `ai` mask |

Exit codes: 0 ok, 1 input or dependency problem, 2 unusable cutout. `ok: true` means none of these checks failed, not that the edge is perfect.

**4. Place it.** `product-spotlight` and `comic-pop` are designed for cutouts: they show the whole subject with a shadow that follows its outline (use `--trim` without `--pad`). In the other `photo` slots the image is cropped to fill, and this shows behind it: the brand stripes in `split-feature`, the tinted disc in `giveaway`, the arch in `spring-bloom` and `luxury-minimal`, the primary gradient in `podcast-episode`, the offset primary block in `team-member`. A cutout in a `background` slot shows the template's base color. Use PNG for the cutout; the final piece can still be exported as JPG.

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

Rules learned while building the fifty-four: use `color-mix()` instead of `opacity` on text, so QA measures the real color; keep decorations (ornaments, moon, bursts, hearts, flowers) in their own zone of each format, away from the text column, and draw them with CSS or inline SVG in the three colors so they recolor; put no fixed words in the markup (labels like "Code" belong in the field), since the copy can be in any language; an accent that must work with any secondary is safer as a highlighter behind ink-colored text than as colored text; keep labels on colored chips at `max(calc(var(--s)*1.9),19px)` and semibold; do not lighten the background under accent text (glows and highlights cost 0.5–1:1 of contrast in real runs); in story keep text inside `--pad-y: calc(var(--s)*25)`; an `#canvas …` selector outranks `.f-story …`, so write `#canvas.f-story …` for story overrides; a fixed-size shape that holds text (stamp, starburst) gets the field on an inner span, or `data-fit` counts the shape's height as lines; over a full-bleed photo, a fixed scrim fails once long copy pushes the headline into the clear band, so put a veil behind the text block itself (`magazine-cover`, a bright photo measured 1.79:1 before and 6.64:1 after); body text on a brand color needs `data-min` high enough to stay ≥ 18.66 px semibold, or a mid-tone primary drops it to the 4.5:1 rule. a solid `background` on the accent word is taller than its line and covers the line above, so limit it with a gradient (`transparent 16%, color 16% 86%, transparent 86%` for uppercase Poppins at line-height 1). Export `--template <name> --format all` and a config with long text and a photo before committing.

## Limitations

- `render.js` was tested on Windows 11 with Edge headless; `export.py` on Windows 11 with Playwright 1.66.0 for Python, which fell back to the installed Chrome. Ten design-style templates (`ticket-pass`, `newspaper`, `code-window`, `chat-thread`, `comic-pop`, `vinyl-record`, `match-day`, `product-spotlight`, `blueprint`, `quiz-poll`) were run only with `render.js`. Behind a proxy or antivirus that inspects TLS, the pip bootstrap fails with `CERTIFICATE_VERIFY_FAILED`; setting `PIP_USE_FEATURE=truststore` makes pip use the system certificates. Neither exporter was run inside the Linux sandbox for this release; the sandbox paths (`/workspace/.venv`, `/usr/bin/google-chrome`) follow the ones `motion-presentations` and `docx-builder` use there.
- Close the headless browser of `render.js` only through `render.js`. Killing Edge or Chrome by name would close the user's windows.
- The engine shrinks text; it never rewrites or truncates it.
- Inside rotated containers (sticker, badge) contrast is sampled over the axis-aligned box of the rotated text, which can include pixels just outside the sticker.
- Two fonts only (Poppins, DM Serif Display), plus the system monospace font for the code lines of `code-window`, whose look varies by machine. Scripts outside Latin (Arabic, CJK, Devanagari) fall back to system fonts and were not tested.
- Photos are cropped with `background-size: cover`; set `focus` to move the crop. There is no automatic face detection.
- `cutout.py` was measured on synthetic images with known transparency, on Windows 11; not on the output of a particular generator, nor inside the Linux sandbox. `--method ai` was run against `rembg` 2.0.91 with a stub mask, without downloading a model: its cut quality was not measured.
- `cutout.py` treats cast shadows and glows as part of the subject, tinted with the key color. Generate without them.
- JPG and lossy WEBP blur color around the edge: the cutout is clean but less exact than from PNG, and strands 1–3 px wide lose detail (see Measured runs).

## Outputs and privacy

Write outputs outside the skill folder (`/workspace/social-output/` in the sandbox); `social-output/` is git-ignored. Never commit a user's photos, logo, copy or renders. The output HTML embeds the images as base64, so it carries them wherever it goes.

## Quick test

```bash
node scripts/render.js --list
python3 scripts/export.py --config examples/promo.json --network instagram --image-format both --out social-output/test
python3 scripts/export.py --template all --format all --out social-output/samples
```

Expected: the 54 templates listed; `3 image(s) … no QA errors` with a PNG and a JPG each; `216 image(s) … no QA errors`. `examples/holiday.json` is a recolored `holiday-season` with the seal hidden. On a local machine with Node 22, the same two exports run with `node scripts/render.js` and the same flags.

## Measured runs

Windows 11, Node 22.13.1, Python 3.11.9, `--scale 1`. Times are the ones each exporter prints: from browser launch to the last file, without the HTML build or the Playwright install.

| Input | Exporter | Output | Time |
|---|---|---|---|
| `--template all --format all` (34 templates × 4 formats, sample content) | `export.py`, Playwright 1.66.0 → Chrome | 136 PNG, 0 errors, 0 warnings | 96.2 s |
| Same | `render.js`, Edge headless, cold start | 136 PNG, 0 errors, 0 warnings | 110.7 s |
| Same with 44 templates | `render.js`, Edge headless | 176 PNG, 0 errors | 117.7 s |
| Same with the current 54 templates | `render.js`, Edge headless | 216 PNG, 0 errors, 0 warnings | 152.6 s |
| The ten professional templates plus `bento-grid`, sample content, `--format all` | `export.py`, Playwright for Python | 44 PNG, 0 errors, 0 warnings | 19.1 s |
| 25 configs for the ten professional templates: long Spanish copy with photo, logo and custom palettes, title only, every other list length, partner logo, cut-out speaker; `--format all` | `render.js` | 100 PNG, 0 errors; 5 `text_shrunk` warnings (figures of 10 characters in `kpi-report`, at 74 %) | 1.4–3.7 s per config |
| 20 configs for ten design-style templates (`ticket-pass` to `quiz-poll`): 10 with long Spanish copy, cutout photo and custom palettes, 10 with only the title; `--format all` | `render.js` | 80 PNG, 0 errors; 2 `text_shrunk` warnings (title at 66 % in `blueprint` square, 70 % in `vinyl-record` story) | – |
| 20 configs for the ten design-style templates: 10 with long Spanish copy, photo, logo and custom palettes, 10 with only the title and every optional field `null`; `--format all` | `render.js` | 80 PNG, 0 errors; 4 `text_shrunk` warnings (the 58-character uppercase title in `neo-brutal`) | 1.5–4.4 s per config |
| 14 configs in Spanish with photo, logo and custom palettes, `--format all --image-format both` (first fourteen templates) | `export.py` | 56 PNG + 56 JPG, 0 errors, 0 warnings | 2.9–7.0 s per config |
| 10 configs in Spanish for the seven holiday templates plus `price-list`, `countdown` and `team-member` (long copy, photo, logo, six-item menu, custom palettes), `--format all` | `render.js` | 40 PNG, 0 errors; `text_shrunk` only where the copy was deliberately long (title at 66 % in a 70-character story greeting) | 2.1–5.1 s per config |
| The eight palettes of the holiday date table, sample texts, `--format all` | `render.js` | 32 PNG, 0 errors, 0 warnings | 2.6–4.5 s per palette |
| Quick test: `examples/promo.json --network instagram --image-format both` | `export.py` | 3 PNG + 3 JPG (portrait, square, story) | 4.2 s |
| `examples/holiday.json --network instagram --image-format both` | `export.py` | 3 PNG + 3 JPG, 0 errors, 0 warnings | 5.2 s |
| 1024 px mascot (1–3 px hair strands, white eyes, handle gap) on flat green or magenta, PNG | `cutout.py` | Mean alpha error on edge pixels 0.007 (0–1 scale), no background left, gap removed, eyes kept | 0.6 s |
| Same on green with vignette and noise, PNG | `cutout.py` | Edge error 0.012 | 0.8 s |
| Same on a painted checkerboard, PNG / JPG quality 88 | `cutout.py` | Edge error 0.023 / 0.069; gap removed, eyes kept | 0.6 / 1.1 s |
| Same on green, JPG quality 85 | `cutout.py` | Edge error 0.112; 0.7 % of solid pixels thinned, 0.2 % of background pixels left at the edge | 1.2 s |
| Same on white, PNG | `cutout.py` | Edge error 0.029; `holes_kept` lists the eyes and the gap, `--holes 3` removes only the gap | 0.7 s |
| Text logo on white, PNG / JPG quality 90, `--holes remove` | `cutout.py` | Edge error 0.002 / 0.030, letter counters removed | 0.5 / 1.1 s |
| 2048 px mascot on green, PNG | `cutout.py` | OK | 3.7 s |
| Photo-like background, empty image, near-white subject on white | `cutout.py` | Exit 2: `not_flat`, `subject_lost`, `subject_lost` | < 0.2 s |
| Mascot and logo cutouts in ten templates with a `photo` slot, `--format all` | `render.js` | 40 PNG, 0 errors, 0 warnings | – |
| First run without numpy, scipy and Pillow | `cutout.py` | venv created, packages installed, script re-run under it | 16.7 s; with this machine's TLS interception pip needed `PIP_USE_FEATURE=truststore`, otherwise exit 1 with pip's error |
| First run without Playwright | `export.py` | venv created, `playwright` installed, script re-run under it | depends on the network; pip failed here with the machine's TLS interception (`CERTIFICATE_VERIFY_FAILED`) and the script exited 1 with that error |
| Unknown network, missing image, missing Node | `export.py` | Exit 1 with the real cause, before the browser starts | – |
| Bad color, 6 list items, 150-character title | `export.py` | Exit 2: `bad_color`, `too_many_items`, `text_shrunk` (55 %), `unused_field`; image still written | – |
| `render.js` with no global `WebSocket` (Node 20 simulated) | `render.js` | `--html-only` and `--network linkedin` resolve square + landscape; rendering stops with the Node 22 message | – |

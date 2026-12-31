# Design rules

Sections 1 to 11 are for landing pages. For an admin panel or a login screen read 4 to 7 and then 12 and 13.

Read this before writing copy, changing a template or creating a new one. Each rule says what to do and how to check it.

## 1. One page, one action

- Write the single action first: buy, request a visit, start a trial, get a ticket. Every filled button does that action, with the same words.
- A second link in the hero is allowed only as a quiet text link ("See how it works"), never as a second filled button.
- Check: read only the buttons from top to bottom. They must tell the same story.

## 2. The first screen answers three questions

What is it, who is it for, what do I do next. In this order: title, one or two sentences, button.

| Field | Good | Bad |
|---|---|---|
| Title | "Count the whole store before closing time" (result, concrete) | "The future of inventory" (could be any company) |
| Text | Says how it works in plain words | Repeats the title with adjectives |
| Button | "Start a free count" (verb + object) | "Submit", "Learn more", "Click here" |
| Note | Removes one doubt: "Free for 14 days. No card needed." | A second slogan |

- Title: 3 to 9 words. The check warns above 4 lines on desktop and 5 on phones.
- Test: replace the brand with a competitor. If the title still works, it is too generic.

## 3. Every section earns its place

Each section answers the next doubt of the reader. No real content, no section: delete it and its nav link.

| Doubt | Section |
|---|---|
| Will it work for my case? | features, services, benefits |
| How does it go? | how, agenda |
| Can I trust you? | trust, about, reviews, quote, stats |
| What exactly do I get? | tour, details, gallery |
| What does it cost? | pricing, offer, tickets |
| What if...? | faq |

- A short page with 5 true sections beats 10 with filler.
- Never invent customers, reviews, ratings, figures, logos, certifications, prices or deadlines. Ask, or delete the field.

## 4. Copy

- Use the words of the customer, not of the industry. "We find the leak" beats "comprehensive hydraulic solutions".
- One idea per paragraph, 1 to 3 sentences.
- Section titles say something: "What happens after you write", not "Our process".
- Items in a list have the same grammar and similar length. If one card has 20 characters and the next 140, rewrite them.
- Sentence case everywhere. No emoji as icons. No exclamation marks in titles.
- Avoid: seamless, unlock, elevate, empower, cutting-edge, revolutionary, all-in-one, "not just X, but Y".
- Write in the language of the audience, set `lang`, and translate the `ui` words.

## 5. Color

The template receives three colors. The engine derives the rest and guarantees readable text.

| Color | Role | How much |
|---|---|---|
| `primary` | Buttons, and the large field when the template has one | The brand color |
| `secondary` | One accent: badge, detail, second field | Little; must differ clearly from primary |
| `tertiary` | Page background | Most of the page: white, a light tint or a dark tone |

- Use the brand colors of the user. If there is only one, keep it as `primary`, and choose as `secondary` a color that is far in hue or in lightness.
- The page background may take a light hint of the brand color. A saturated page background makes every section shout.
- A dark `tertiary` works in every template. `nightdesk`, `evening`, `orbit` and `headliner` were drawn for it.
- Do not add a fourth color in the CSS. Use the variables: `--ink`, `--muted`, `--line`, `--card`, `--tint`, `--primary-ink`, `--secondary-ink`, `--deep`.
- On a colored section put the class `on-primary`, `on-secondary` or `on-deep` on the element. It changes background, text, lines and buttons together. Never set only the background.

## 6. Type

- Two families at most: one for titles, one for text. The fourteen shipped families are the `.css` files in `fonts/`.
- Size does the work: the title is 3 to 6 times the body text. Two sizes that are almost equal look like a mistake.
- Body text 16 to 18 px, line height 1.5 to 1.65, 45 to 75 characters per line.
- The larger the text, the tighter: line height 0.9 to 1.1 and slightly negative letter spacing for titles.
- No text below 13 px.

## 7. Space and composition

- Space between sections is much larger than inside them. Related things are close, different things are far apart.
- Everything hangs from the same left edge, unless the template is centered.
- Alternate the rhythm: a dense section, then an open one. Three card grids in a row look like a catalog of parts.
- Not everything is a card. Use a card only when the item is an object that can be compared or clicked: plans, tickets, products. For ideas, a title with text and a thin line is enough.
- One loud element per screen. If the title is huge, the picture is calm.
- Grids never end in a lonely item. With 4 items use 2 or 4 columns, with 5 use 3 + 2 wider, with 6 use 3.

## 8. Images

- Real photos of the product, the place or the people. A generic stock handshake is worse than no image.
- The same light and treatment in all the photos of a page.
- Set `position` (`"50% 20%"`) when the crop cuts a face.
- Write `alt` as you would describe the photo by phone. Use `""` only when it adds nothing.
- No text inside images: it cannot be read on phones, translated or found by search engines.

## 9. Phone first

More than half of the visits usually come from a phone, so check the 360 px screenshot before the desktop one.

- The button is visible without scrolling.
- Everything that can be touched is at least 44 px high.
- Order in one column: title, text, button, image.
- No horizontal scroll.

## 10. Motion and drawings

The visual library is `components/visuals.jsx`. Everything in it is SVG and CSS in the three brand colors. Use it before drawing something new.

**One idea per page.** Choose one motif that says something about the subject (map lines for a landscaper, sun rays for a sauce) and repeat it: in the first screen, in a divider, at the end. Mixing confetti, orbits and waves on one page looks like a sample book.

| Background | Feels | Good for |
|---|---|---|
| `aurora` | Soft light drifting | Wellness, finance, anything that needs calm |
| `grid`, `dots` | Precise, technical | Software, engineering, data |
| `rays` | Loud, retro, happy | Food, drinks, offers |
| `beams` | Stage lights | Concerts, premieres, launches. Best on a dark page |
| `pulse` | Signal, sound, radar | Audio, alerts, connectivity |
| `waves` | Water, rest | Skin care, travel, bath |
| `threads` | Fine lines, craft | Fashion, consulting, music |
| `orbits` | Things connected to a center | Platforms, integrations |
| `contours` | Map, land | Outdoors, architecture, farms |
| `tiles` | Geometric poster | Design, education. Never behind text |
| `confetti` | Party | Children, pets, community events |
| `stars` | Night, expectation | Openings, games, astronomy. Best on a dark page |
| `bubbles` | Light, playful | Illustration, drinks, children, cleaning |
| `petals` | Wind, garden | Environment, weddings, care |
| `halftone` | Print, street | Fashion, music, limited editions |
| `bars` | Levels of sound | Music, video, podcasts |
| `stripes` | Awning, market | Restaurants, bakeries, shops |

Rules for motion:

- One moving background per screen, and at most two per page: the first screen and the last one.
- Text wins. Pass `calm` with the side where the text is, so the drawing fades there. `strong` (full color) only where there is no text on top.
- Background movement is slow: 9 seconds or more per cycle. If you notice it while you read, it is too fast.
- Animate only `transform`, `opacity` and `stroke-dashoffset`. An entrance that happens once may also use `clip-path`.
- Never move the title, the button, the price or the form after they have appeared. `.enter` moves them once.
- `Reveal` goes on blocks below the first screen, never on the main button.
- **Two entrance effects per page, not seven.** One for the pictures (`wipe`, `zoom`) and one for the texts (`rise`, `fade`). `left` and `right` only for two halves that meet. `tilt` only in playful pages.
- Give each movement a reason:

| Movement | Use it for | Do not use it for |
|---|---|---|
| `Words` | The title of the first screen, once per page | Paragraphs, or titles of every section |
| `Count` | Real figures that matter: people helped, years | Prices, phone numbers, dates |
| `Countdown` | A real opening date | "Offer ends in": invented urgency |
| `Trace` | A road that joins steps, a ring around a word | More than two per page |
| `Parallax` | Drawings and pictures with free space around | Text, buttons, or a picture that touches text |
| `Marquee` | A strip of pictures already shown on the page | Links, or information that is nowhere else |
| `Tilt` | One card or picture | Forms, or every card of a grid |
| `stack` | 3 to 6 projects or steps of similar height | Cards taller than the window |
| `ReadBar` | Long pages to read, as `gazette` | Short pages |

- Put `data-moves` on any new piece that moves without stopping. It makes the "Pause motion" button of the footer appear, and accessibility rules (WCAG 2.2.2) require that button.
- Everything decorative is `aria-hidden`. If a `Seal` or a `Ticker` says something important, write it in normal text too.
- Do not add an animation library, a video background or a canvas.

Rules for drawings:

- One family per page: geometric (`star`, `half`, `arcs`, `rings`, `checker`), organic (`blob`, `drop`, `leaf`, `flower`, `sprig`, `heart`, `moon`, `eye`) or hand-drawn (`squiggle`, `loop`, `arrow`).
- Large and few beats small and many. An ornament is 60 px or more, or it sits inside the text at the size of a letter.
- Dividers follow the motif: `wave`, `curve` calm; `scallop`, `drips` sweet; `arches`, `checks` classic; `zigzag`, `torn` loud; `slant`, `steps` technical. One kind per page.
- A `Scene` fills an image slot until there is a real photo. It is not the product: tell the user it is a placeholder.

## 11. Signs of a template nobody finished

If you see one of these, fix it before delivering:

- A small uppercase label above every section title.
- Three identical cards with an icon in a colored square, repeated in several sections.
- Purple to blue gradients, glowing blobs or glass panels with no reason.
- Several things moving at once in the same screen, or a moving background behind a paragraph.
- Numbers 01, 02, 03 on things that have no order.
- Everything centered.
- Every corner and every shadow the same.
- Sample text, `example.com` links or "Lorem ipsum".

## 12. Admin panels

People open a panel many times a day to do something. Speed and calm win over surprise.

- **Start with the question.** The first screen answers "is everything all right?" in five seconds: one notice if something is wrong, then the figures, then the detail. If nothing is wrong, there is no notice.
- **A figure needs a comparison.** "37 open orders" says little; "+5 this week" or "goal: 95 %" says whether to act. Use `tone` for what the change means, not for its direction: more broken pieces is `bad` even if the number goes up.
- **Three to five figures, not twelve.** Each one must be able to change what somebody does today.
- **Choose the chart by the question.** Over time: line. Comparing a few periods: bars. Parts of a total: donut, up to 6 parts. Order: ranking. Exact values: table.
- **Tables:** 4 to 6 visible columns, the name first, figures at the right. The rest goes in `hidden` columns, in the detail panel. Status is a word with a color, never only a color.
- **Color means something.** Good, warning, bad and information keep the same color on every screen. The brand color is for the main button and the current page.
- **Names:** the menu uses the nouns of the team (Orders, Stock), buttons say what they do ("Create the order"), not "Submit" or "OK".
- **One main button per screen.** Everything else is a quiet button.
- **Empty is a state.** Say what will appear there and how to start. Never leave a blank box.
- **No decoration that moves.** No `Backdrop`, `Ticker` or `Seal` in a panel. The charts draw themselves once and stop.
- **Phone:** the same tasks, not the same layout. Rows become cards, the month becomes a list, the menu opens from the side. The components do this already.

Signs of a panel nobody finished: a greeting that takes half of the screen, every card with an icon in a colored circle, charts without units, figures with three decimals, the same figure in two places, a search box that does nothing.

## 13. Login screens

Nobody came to see the login. It must be quick, clear and recognizable.

- The title says where the person is: "Welcome back", "Create your account". One form, one filled button.
- Ask for the minimum. To sign in: email and password. To sign up: do not ask for the phone, the company or the password twice.
- Labels above the fields, always visible. A placeholder is not a label.
- Let people see the password, paste it and use their password manager. `Fields` sets the right `autocomplete`; use `new-password` when a password is created.
- Ask for length, not for symbols: "12 characters or more. A phrase is fine."
- Do not reveal whether an account exists: "If there is an account with that address, the link is on its way."
- Every screen has a way out: back to sign in, use another email, create an account.
- The brand may be loud next to the form, never behind the fields.
- The message at the side is one sentence. A testimonial must be real.

## Components

Compose sections with these before writing new markup. In the project they are in `components/`.

| Import from `@/components/ui` | Shows |
|---|---|
| `rich(text)` | Text with `*emphasis*` and line breaks. Use it for every text of the content |
| `<Nav content>`, `<Foot content>` | Header with phone menu; footer with the "Pause motion" button |
| `<Head title text>` | Title and introduction of a section |
| `<Acts from={hero}>` | Main button, quiet link and note |
| `<Picture image scene="hills" art={1} lazy>` | Photo with its size set. Without a photo: a scene, or a color composition (1 to 6) |
| `<Screen image variant={1}>` | Screenshot in a frame, or a drawn interface (1 or 2) |
| `<Face person>` | Portrait or initials |
| `<Icon name>`, `<Stars rating>` | Line icon; stars with a text alternative |
| `<Points items>`, `<Plans plans>`, `<Faq items>` | Check list, price cards, questions |
| `<LeadForm form ui level>`, `<Ways contact>` | Form with labels (`level={2}` when it comes right after the main title); phone, email, address and hours |
| `<Hours items>`, `<PriceList group>` | Opening hours; one group of a menu with prices |
| `<Goal goal lang>`, `<Amounts items>`, `<Shares items>` | Money raised with its bar; amounts to give; parts that add up to 100 |

| Import from `@/components/client` | Shows |
|---|---|
| `<Count value="3,400">` | A figure that counts up once. Without JavaScript, the final figure |
| `<Countdown to lang after>` | Days, hours and minutes until a date, and `after` when it has passed |
| `<Tilt className>` | Its content leans towards the mouse. Flat on touch screens |

| Import from `@/components/visuals` | Shows | Where |
|---|---|---|
| `<Backdrop name calm strong>` | Moving background | First child of the section |
| `<Divider kind to flip>` | Shaped edge. `to` is the background of the next section, for example `var(--tint)` | Last child of the section |
| `<Ornament name motion>` | Large drawing. `motion`: `spin`, `sway`, `float` or nothing. It takes the size and color of its class | Anywhere |
| `<Seal text ornament>` | Round stamp with turning text | Corner of a picture |
| `<Ticker words ornament reverse>` | Band of words that slides | Between two sections |
| `<Scene name>` | Illustration in the brand colors | Image slot |
| `<Reveal as="li" effect order>` | Its content comes in with the scroll. `effect`: `rise`, `left`, `right`, `zoom`, `wipe`, `tilt`, `fade`. `order={i}` staggers a row | Below the first screen |
| `<Words text>` | Title that comes in word by word, once. Accepts `*emphasis*` | Inside the `h1` |
| `<Parallax depth className>` | Moves slower or faster than the page, `depth` from -2 to 2 | Around pictures and drawings |
| `<Trace kind className>` | Line that draws itself: `road`, `line`, `underline`, `ring`, `swirl` | Next to steps, under a word |
| `<Marquee reverse className>` | Row of pictures that slides without stopping | Between two sections |
| `<ReadBar />` | Bar at the top with the part already read | First element of the page |

| Import from `@/components/app` | Shows |
|---|---|
| `<BrandMark content>`, `<ViewNav content>`, `<NavDrawer content>` | Logo with a link to the start; menu of the views; the same menu for phones |
| `<Tools content>` | Page finder (Ctrl K), theme, notifications and account |
| `<ViewHead content>`, `<Blocks content>` | Title and action of the current view; its blocks |
| `<AccessView content>`, `<SidePanel side>`, `<AccessFoot content>` | Form or message of the current view; message of the brand; footer |

| Import from `@/components/app-client` | Shows |
|---|---|
| `<DataTable title columns rows perPage ui>` | `columns`: `{ label, type, hidden }`. `rows`: lists of `{ t, s, tone }` (text, value to sort by, color) |
| `<Board columns ui>`, `<Inbox title threads action ui>` | The same data as the content file |
| `<AppForm action button ui>`, `<Fields fields ui prefix>` | Form that says when it is not connected; its fields |
| `<Modal title side ui onClose>`, `<ActionDialog>`, `<Pop label icon count>`, `<Tabs tabs label>` | Dialog or side panel; button with a form; small menu; tabs |

A template of these two layouts imports `@/styles/app.css` after its fonts and before its own `style.css`, puts the frame in an element with the class `shell` (panels only), and changes the look with `--r`, `--ctl-r`, `--gap-b`, `--pad` and its own rules. Check it also with `tertiary` dark if it starts light, and the other way round.

Classes: `stack` on a list makes each item cover the previous one while scrolling (give each item `--n`, its number, and a solid background; the list must not be a grid); `enter` on the text column of the hero brings its children in one after another; `marked` on a title draws a marker line under its `*emphasis*`.

## Creating or changing a template

For small changes edit `templates/<name>/` inside the project. It is a copy, so the skill stays intact.

1. Say in one sentence what the page must feel like and what the reader will remember. That is `look`.
2. Copy the closest template of the same layout to `templates/<name>/`. It has three files: `template.json` (`layout`, `look`, `best_for`, `colors`, `fonts`, `background`), `index.jsx` and `style.css`.
3. Change structure, not only colors: where the title goes, how the hero is divided, how the items are listed. If the grey version of both looks the same, it is not a new template.
4. Keep the ids of the sections and wrap each optional one in `{section && (...)}`, so it disappears without data. Every field of the layout must be shown.
5. Keep it a server component: no `'use client'`, no state, no effects. The pieces that need the browser are already in `components/client.jsx`: import them, and do not add `'use client'` to the template.
6. Do not name a class `menu`, `nav`, `foot`, `form` or like another class of `styles/base.css`: its rules would apply to your section.
7. Pass `visuals?.background` to the `Backdrop` of the hero, with the background of the template as the default.
8. Colors only through variables. Sizes with `clamp()`. Columns start at a `min-width` media query; the base is one column.
9. Every image slot has a `scene` or an `art` for when there is no image.
10. Do not put text over photos.
11. Build and check it with the sample (`--gallery <name>`), with the shortest and the longest content, with images and with other colors.

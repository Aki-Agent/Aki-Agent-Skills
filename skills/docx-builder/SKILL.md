---
name: docx-builder
description: Creates polished Word (.docx) documents locally from a Markdown draft, with preset visual themes, cover pages, page numbers, header text, a table of contents, tables, callouts and PNG figures, and exports the same draft to a print-ready PDF with the same cover, a table of contents with real page numbers and clickable bookmarks. Use when a user asks for a Word document, report, proposal, manual or letter as a .docx or .pdf file, including requests for a cover page, page numbering, an index/table of contents or a nicer-looking layout.
---

# DOCX Builder

Write a Markdown draft, put the layout choices in a small block at the top, run one command. No Word installation, API key or network access is needed to build. Everything visual comes from presets: **pick names from the tables below; never invent colors, fonts or XML**.

## Quick start (do exactly this)

1. Copy `examples/styled_report.md` to a working folder (for example `docx-output/my-report.md`).
2. Edit the block between the two `---` lines (the *front matter*). Keep only the keys you need.
3. Replace the body below the block with the real content, using only the syntax in [Body syntax](#body-syntax).
4. Build:

   ```bash
   python scripts/build_docx.py --input docx-output/my-report.md --output docx-output/my-report.docx
   ```

   On Windows use `py -3` instead of `python`. Run the command from `skills/docx-builder/`.
5. Read the JSON report. `"status": "ok"` means the file was written. If the command fails, read the last line of the error: it names the exact key, value or draft line to fix. Fix that one thing and run again.
6. **Always inspect the result** (see [Visual inspection](#visual-inspection)):

   ```bash
   python scripts/inspect_docx.py --input docx-output/my-report.docx --output-dir docx-output/my-report-inspect
   ```

   If the status is not `ok`, fix the draft and repeat steps 4 to 6. Then open `page-1.png` (the cover) and `contact-sheet.png` and look at them before delivering.
7. If the user wants a PDF, or wants both formats, build it from the same draft (see [Export to PDF](#export-to-pdf)):

   ```bash
   python scripts/build_pdf.py --input docx-output/my-report.md --output docx-output/my-report.pdf
   python scripts/verify_pdf.py --input docx-output/my-report.pdf --output docx-output/my-report-verify.json --cover
   ```

   `verify_pdf.py` exits with code 1 when it finds an error, so add `--cover` whenever the draft has a cover.

A complete front matter looks like this:

```text
---
title: <PROJECT_NAME> Status Report
subtitle: Quarterly summary of delivery, risks and next steps
author: <AUTHOR_NAME>
organization: <ORGANIZATION_NAME>
date: <DATE>
theme: modern
cover: band
page_numbers: Page {page} of {total}
header: <PROJECT_NAME> Status Report
toc: on
page_size: a4
language: en-US
---
```

## Front matter keys

The block must be the very first lines of the file: a line with `---`, then `key: value` lines, then a line with `---`. Unknown keys are rejected, so spelling matters.

| Key | Allowed values | Default | What it does |
|---|---|---|---|
| `title` | text | first `# ` heading | Big title on the cover. Required when `cover` is not `none`. |
| `subtitle` | text | empty | Line under the title on the cover. |
| `author` | text | empty | Shown on the cover. |
| `organization` | text | empty | Small uppercase line on the cover. |
| `date` | text, written exactly as it should appear | empty | Shown on the cover. The script does not compute dates. |
| `theme` | `plain`, `classic`, `modern`, `corporate`, `minimal`, `editorial` | `plain` | Fonts and colors of the whole document. |
| `cover` | `none`, `band`, `sidebar`, `classic`, `minimal`, `frame` | `none` | Adds a full first page. |
| `logo` | path to a PNG file | none | Logo on the cover. Only valid with a cover. |
| `page_numbers` | `off`, `on`, or a format containing `{page}` | `off` | Footer page number. `on` prints `1`, `2`, ... |
| `page_number_align` | `left`, `center`, `right` | `center` | Footer alignment. |
| `header` | text | empty | Small right-aligned text at the top of every body page. |
| `toc` | `on`, `off` | `off` | Table of contents after the cover, followed by a page break. |
| `toc_title` | text | `Contents` | Heading of the table of contents. |
| `page_size` | `letter`, `a4` | `letter` | Paper size. |
| `language` | language tag such as `en-US`, `es-ES`, `es-AR`, `pt-BR` | `en-US` | Spell-check language Word uses. Match the document language. |

### Page number formats

`{page}` is the current page and `{total}` is the total number of pages. With a cover, the cover is not numbered and does not count: the first body page is page 1, and `{total}` counts only body pages.

| You want | Write |
|---|---|
| `1` | `page_numbers: on` |
| `Page 1 of 5` | `page_numbers: Page {page} of {total}` |
| `Página 1 de 5` | `page_numbers: Página {page} de {total}` |
| `1 / 5` | `page_numbers: {page} / {total}` |
| `- 1 -` | `page_numbers: - {page} -` |

## Themes

| Theme | Headings font | Body font | Accent | Look |
|---|---|---|---|---|
| `plain` | Calibri | Calibri | black | Original builder look, no color. |
| `classic` | Cambria (serif) | Calibri | navy `1F3864` | Formal, traditional. |
| `modern` | Calibri Light | Calibri | teal `0F766E` | Clean, light headings. |
| `corporate` | Arial | Arial | blue `1D4ED8` | Business, bold headings. |
| `minimal` | Calibri | Calibri | near-black `111827` | Monochrome, no heading rules. |
| `editorial` | Georgia (serif) | Calibri | terracotta `C15F3C` | Warm, magazine-like. |

The theme colors headings, the line under level-1 headings, bullets and numbers, table header rows, callout boxes and the cover.

## Covers

Covers are pre-designed artwork. `scripts/cover_art.py` renders the cover as a full-page 200 dpi PNG with the bundled fonts (DM Serif Display and Poppins, SIL OFL, in `fonts/`), using the theme accent color, and the builder places it behind the first page. It therefore looks the same in Word, LibreOffice and web previews. Every text element has a fixed box and its font shrinks until the text fits, so long titles wrap and shrink instead of overflowing. The cover is its own section: no header, no footer, no page number.

The cover text cannot be edited inside Word. To change it, edit the front matter and build again.

| Cover | Layout |
|---|---|
| `band` | Diagonal accent gradient over the top 60% with a slanted lower edge and soft translucent circles; spaced uppercase organization, large white serif title and light subtitle inside it; accent bar, author, date and logo on white below. |
| `sidebar` | Gradient accent panel on the left third with fine diagonal lines, organization and date in white at its bottom; logo, accent bar, large dark serif title, subtitle and author on the white right side. |
| `classic` | Warm paper background inside a double accent frame; centered organization, diamond ornaments, serif title in the accent color, italic serif subtitle, author and date at the bottom. |
| `minimal` | White page with two soft tinted circles at the top right; small accent square with the organization; very large sans-serif title at the bottom left with a short accent bar; hairline rule with author left and date right. |
| `frame` | Dark accent gradient with a subtle dot grid and a thin double frame with corner marks; centered spaced organization, large white serif title, short rule, light subtitle, author and date. Logo sits on a white rounded plate. |

Empty fields are skipped, so a cover with only `title` is valid.

**Logo:** any PNG works; it is scaled down, keeping its proportions, into the logo box of the chosen cover (wide boxes, about 2.5:1 to 4:1), so wide logos fill it best. A transparent background works on every cover; on `frame` the logo gets a white plate automatically. If the user did not supply a logo file, leave `logo` out: every cover is complete without one, and the organization name already appears as text. Do not draw a logo unless the user asks for one.

## Choosing a combination

When the user does not specify a style, use this table. If they name a color or a mood, pick the closest theme.

| Document | `theme` | `cover` | Other keys |
|---|---|---|---|
| Status report, project report | `modern` | `band` | `toc: on`, `page_numbers: Page {page} of {total}`, `header` |
| Business proposal, quote | `corporate` | `sidebar` | `page_numbers: on`, `logo` if provided |
| Formal or academic document | `classic` | `classic` | `toc: on`, `page_numbers: on` |
| Short brief, one-pager | `minimal` | `none` | none |
| Newsletter, editorial piece | `editorial` | `frame` | `page_numbers: on` |
| Manual, guide | `modern` | `minimal` | `toc: on`, `page_numbers: on`, `header` |

Count the `## ` headings in the draft. With 4 or more, use a cover and `toc: on`. With 3 or fewer, use `cover: none` and `toc: off`, unless the user asks for a cover.

## Body syntax

Only these line types are recognized. Each element is one line (no hard line wraps inside a paragraph).

| Write | Result |
|---|---|
| `# Title` | Document title. Skipped automatically when a cover shows the same title. |
| `## Section` | Level-1 heading (appears in the table of contents). |
| `### Subsection` | Level-2 heading (appears in the table of contents). |
| plain line | Paragraph. |
| `- item` | Bullet with an accent-colored dot. |
| `1. item` | Numbered item. Write the numbers yourself; they are not renumbered. |
| `> text` | Callout box (tinted background, accent bar on the left). Start it with `**Note:**` or similar for a label. |
| `\| a \| b \|` lines | Table. The second line must be a separator such as `\|---\|---\|`. The first row becomes the colored header. |
| `---` | Thin horizontal rule. (Only the first `---` block at the top of the file is front matter.) |
| `[pagebreak]` | Starts a new page. |
| `Figure 1. Caption.` | Caption followed by the next `--image` PNG. |

Inside any line: `**bold**`, `*italic*`, `` `code` ``. Inside table cells, write `\|` for a literal pipe.

Not supported (write around them): nested lists, links, inline images, merged table cells, `####` headings, text indented by 4 or more spaces (ignored), multi-line paragraphs.

## Figures

Add one `Figure <n>. Caption.` line per image and pass one `--image` per marker, in the same order. The order of `--image` arguments decides which image goes where, not the number in the caption.

```bash
python scripts/build_docx.py --input examples/sample_document.md \
  --image docx-output/example-flow.png --image docx-output/example-phases.png \
  --output docx-output/example-report.docx --theme modern
```

`scripts/generate_diagrams.py --output-dir docx-output` writes two generic example PNGs. A missing image, an invalid PNG, or a different number of markers and `--image` arguments is an error.

## Command-line overrides

These flags override the front matter, which is useful for trying several looks of the same draft: `--theme`, `--cover`, `--page-numbers "<format>"`, `--page-size`, `--toc`, `--logo <png>`.

```bash
python scripts/build_docx.py --input draft.md --output docx-output/sidebar.docx --cover sidebar --theme corporate
```

## Visual inspection

`scripts/inspect_docx.py` opens the DOCX in headless Chromium (Playwright + the docx-preview library) and writes into `--output-dir`:

| File | Content |
|---|---|
| `page-1.png`, `page-2.png`, ... | One screenshot per page. With a cover, `page-1.png` is the cover and `page-2.png` the table of contents or first body page. |
| `contact-sheet.png` | All pages side by side. |
| `report.json` | `status` (`ok`, `warning`, `error`), `issues`, and per page: size, `estimated_pages`, image and table counts, first words. |

Automatic checks (each issue names the page):

| Check | Level | Meaning | Fix |
|---|---|---|---|
| `cover_overflow` | error | The cover is taller than one page. | Report it; the cover renderer should never cause this. |
| `broken_image` | error | An image did not load. | Rebuild with a valid PNG. |
| `wide_element` | warning | A table or image is wider than the text area. | Use fewer table columns or shorter cell text. |
| `blank_page` | warning | A page has no text and no image. | Remove a trailing or doubled `[pagebreak]`. |
| `markdown_leak` | warning | Raw Markdown such as `#### `, `**` or `\|---\|` shows as text. | Rewrite the line with the [Body syntax](#body-syntax). |

After the checks pass, look at the screenshots yourself if you can view images: the cover must show the right title, subtitle, author and date; nothing should be cut off; tables must be readable; images must be in the right order.

Limits of this renderer: it breaks pages only at the cover, `[pagebreak]` and the TOC break, so one body screenshot can be several pages tall (`estimated_pages` gives the count); page-number and TOC fields show placeholders; fonts missing on the machine are substituted. It is a layout check, not an exact Word rendering.

First run: installs `playwright` with pip, downloads Chromium (about 330 MB) and two JS files into the cache (`/workspace/.cache/docx-builder` in the sandbox, `~/.cache/docx-builder` elsewhere, or `--cache-dir`). Later runs take about 1.1-1.5 s per document.

`scripts/preview_docx.py` is an optional extra that converts the DOCX to PDF with LibreOffice (`soffice`) or Microsoft Word (Windows COM) for an exact office rendering. If neither is available it fails with `No converter found`; say that office rendering was not checked.

## Export to PDF

`scripts/build_pdf.py` renders the **same draft** to PDF with WeasyPrint. It reads the same front matter keys and the same body syntax as `build_docx.py`, imports the same `THEMES` and `COVERS`, and calls `cover_art.render_cover()` for the cover, so the DOCX and the PDF of one draft look like the same document. No browser, office suite or network access is involved.

```bash
python scripts/build_pdf.py --input docx-output/my-report.md --output docx-output/my-report.pdf
```

With figures, one `--image` per `Figure` line, in the same order as the DOCX build:

```bash
python scripts/build_pdf.py --input docx-output/my-report.md \
  --image docx-output/example-flow.png --image docx-output/example-phases.png \
  --output docx-output/my-report.pdf
```

Then verify it and read the JSON report:

```bash
python scripts/verify_pdf.py --input docx-output/my-report.pdf \
  --output docx-output/my-report-verify.json --cover
```

### What the PDF gives you that the DOCX cannot

| Feature | Detail |
|---|---|
| Cover | The same pre-designed artwork, rendered as a full-bleed page with no header, footer or page number. |
| Table of contents | Real page numbers printed in the file: no "update fields" prompt, no placeholders in web viewers. |
| Page numbers | `{page}` and `{total}` are computed at build time. With a cover, the body restarts at 1 and `{total}` counts body pages only, exactly like the DOCX. |
| Bookmarks | One per `##` (level 1) and `###` (level 2), so the reader's sidebar works as a clickable index. |
| Fonts | Poppins and DM Serif Display from `fonts/` are embedded, so the file looks the same on any machine. |
| Metadata | Title, author, subject, keywords, language and generator are written into the PDF. |

### Flags

| Flag | Effect |
|---|---|
| `--input`, `--output` | Markdown draft and destination PDF. Required. |
| `--image PNG` | One per `Figure` line, in order. Repeat the flag. |
| `--theme`, `--cover`, `--toc`, `--page-numbers`, `--page-size`, `--logo` | Override the same front-matter key. |
| `--keep-html` | Write the intermediate HTML next to the PDF, useful when something renders wrong. |

Front-matter keys are shared with the DOCX build. Two differences: an unknown key is ignored here instead of rejected, and both `Figure 1.` and `Figura 1.` are accepted, so a draft written in Spanish keeps its own caption word.

### Verify the PDF

`scripts/verify_pdf.py` renders every page to pixels with pypdfium2 and measures them. It writes the JSON report to `--output` and exits with code 1 when an error is found.

| Check | Level | Meaning | Fix |
|---|---|---|---|
| `blank_page` | error | A page has no ink at all. | Remove a doubled `[pagebreak]`, or an empty section. |
| `toc_mismatch` | error | A printed page number differs from the page where that heading really starts. | Rebuild; if it persists, report it. |
| `font_fallback` | error | None of the bundled fonts reached the PDF (the text fell back to a system font). | Check that `fonts/*.ttf` exist and that `FONT_CONFIG` is passed to `write_pdf()`. |
| `font_missing` | warning | One bundled family is not used anywhere in the file. | Expected only if the draft has no headings or no body text. |
| `margin_too_small` | warning | Text comes closer than `--margin-pt` (36 pt) to the left or right paper edge. | Shorten a table cell or use fewer columns. |
| `cover_not_full_bleed` | warning | The cover ink does not reach the paper edge. | Report it; the cover renderer should never cause this. |
| note | note | DejaVu Sans supplies glyphs Poppins does not cover (arrows, some math signs). | Nothing: it is reported as a note, not an issue. |

Pass `--cover` when the draft has a cover. The cover is unnumbered and does not count, so body numbering is one lower than the absolute page index of the file; without the flag every table-of-contents entry looks off by one.

### Measured

A4, 13 pages (cover, index, 11 body pages), 22 table-of-contents entries, 5 PNG figures, 7 tables:

| Task | Time |
|---|---|
| `build_pdf.py`, 13-page draft | 5.2-5.6 s (3 runs each) |
| `verify_pdf.py`, same file | 1.2-1.5 s (3 runs each) |
| `build_pdf.py` on `examples/pdf_export.md` (4 pages) | 3.1-3.8 s (3 runs each) |
| `verify_pdf.py` on `examples/pdf_export.md` | 0.6 s (3 runs each) |

The first run on a fresh machine installs `weasyprint` and `pypdf` (about 60 s) and needs pango/cairo present; later runs install nothing. Dependencies are checked by `scripts/_bootstrap.py`, which tries a plain pip install, then `--user`, then `--break-system-packages`, because `--user` fails inside a virtualenv and a PEP 668 Python refuses a plain install.

### Limitations

- The PDF is not editable: to change text, edit the draft and rebuild. The DOCX remains the editable version.
- The cover text still cannot be edited in the output file; it is part of the rendered artwork.
- No form fields, no annotations, no automatic cross-references beyond the table of contents.
- WeasyPrint 70 ignores `counter-reset: page` on block elements and returns 0 for `target-counter()` inside flex containers. The cover is therefore rendered as its own single-page PDF and merged in front of the body with pypdf, and the index numbers come from a measuring pass, not from CSS. The output is still one file.

## Table of contents and page numbers: how they update

- `{page}` and `{total}` are Word fields. Word and LibreOffice compute them when the document is displayed.
- The table of contents lists every `##` and `###` heading. Its page numbers are fields too: the file asks Word to update fields on open, so Word shows a prompt such as "This document contains fields that may refer to other files. Update the fields?"; answering **Yes** fills in the numbers. In Word, *References > Update Table* does the same at any time.
- Viewers that do not compute fields (some web previews) show the entries without page numbers and the footer total as `1`. That is a viewer limitation, not a broken file.

## Common mistakes

| Symptom or error | Cause | Fix |
|---|---|---|
| `Unknown front matter key` | Typo, or a key not in the table | Use only keys from [Front matter keys](#front-matter-keys). |
| `must be one of: ...` | Invented theme or cover name | Copy a name from the error message. |
| `A cover needs a title` | `cover` set without `title` | Add `title: ...`. |
| `needs a separator row` | Table without the `\|---\|` line | Add the separator as the second table line. |
| `has N cells but the header has M` | Extra `\|` in a row | Make every row have the header's number of cells (or fewer). |
| `has no matching --image argument` | More `Figure` lines than `--image` flags | Add the missing `--image` or remove the marker. |
| Text shows `**` or `#` literally | Unsupported syntax, for example `####` or `*` bullets | Use only the forms in [Body syntax](#body-syntax). |
| Title appears twice | `# ` heading text differs from `title:` | Make them identical, or delete the `# ` line. |
| `Input not found` (PDF) | Wrong `--input` path | Point it at the Markdown draft, not at the DOCX. |
| `Figure 1 has no matching --image argument` (PDF) | A `Figure` line without an image | Add the `--image` in order, or delete the marker. |
| `N --image argument(s) left over` (PDF) | More images than `Figure` lines | Add the missing `Figure n.` line or drop the flag. |
| `A cover needs a title` (PDF) | `cover:` set without `title:` | Add `title: ...`. |
| PDF text is generic sans-serif | The bundled fonts did not load | Keep `FONT_CONFIG` passed to both `CSS()` and `write_pdf()`. |
| `toc_mismatch` for every entry | `verify_pdf.py` run without `--cover` on a document that has one | Add `--cover`. |

## Privacy requirements

- Use placeholders such as `<PROJECT_NAME>`, `<AUTHOR_NAME>` and `<DATE>` in committed examples.
- Do not place names, email addresses, credentials, tokens, private URLs, production identifiers, IP addresses or personal file paths in committed drafts, scripts or documentation.
- Keep generated `.docx`, `.pdf` and `.png` files in `docx-output/` (git-ignored) or outside the repository.

## Implementation notes

- `scripts/build_docx.py` writes the Open XML package with `zipfile` and the standard library; covers additionally need Pillow (installed on demand) through `scripts/cover_art.py`. The cover is a first section with zero margins holding one 1pt paragraph with the cover PNG anchored to the page origin behind text (`wrapNone`), so it cannot push content to a second page. The body section restarts numbering at 1 and uses `SECTIONPAGES` for `{total}` when there is a cover, `NUMPAGES` otherwise.
- The table of contents is a real `TOC \o "1-2"` field whose entries use `PAGEREF` fields to bookmarks on each heading; `word/settings.xml` sets `updateFields`.
- Measured on Windows 11, Python 3.11: 36 builds (6 themes x 6 covers, each with logo, 2 figures, TOC and page numbers) in 11.3 s total; rendering the 10 cover PNGs alone (5 designs, short and 100-character titles) took 1.8 s. Cover PNGs are 80-190 KB at A4.
- Cover text fit was checked by recording every drawn text box for all 5 designs, A4 and Letter, short and very long title, subtitle, author and organization: no text outside a 4.5% page margin and no overlapping text.
- Usability tests with a smaller model (GPT-6-Luna) given only this file: (1) a Spanish proposal (corporate + sidebar, logo, TOC, `Página {page} de {total}`, A4, `es-AR`) built on the first attempt about 3 minutes after starting; (2) four different requests (support report, one-page English brief, user manual, academic report) each built on the first attempt in under a minute, with four different theme and cover choices that match [Choosing a combination](#choosing-a-combination).
- Verified: all packages parse as XML; `inspect_docx.py` reports `ok` for the four test documents and flags `markdown_leak` and `blank_page` on a deliberately broken draft. Not verified in this repository: rendering in Microsoft Word or LibreOffice, because neither converter was usable on the test machine.
- To add a theme, add one entry to `THEMES` in `build_docx.py` with the same keys. To add a cover, add a function to `DESIGNS` in `cover_art.py` that draws on the canvas and uses `fit()` for every text element.
- `scripts/build_pdf.py` renders the body HTML twice with WeasyPrint: the first pass records the page of every heading anchor, the second prints those numbers in a fixed-width column so pagination does not shift. `target-counter()` is not used because it returns 0 inside flex containers in WeasyPrint 70, and `counter-reset: page` is ignored on block elements, so the cover is a separate single-page PDF merged with `pypdf`. `@font-face` is ignored unless the same `FontConfiguration` object is passed to every `CSS()` and to `write_pdf()`; without it the embedded Poppins is silently replaced by DejaVu.
- `scripts/verify_pdf.py` measures instead of guessing: it rasterizes each page with pypdfium2 at 72 dpi and looks for pixels darker than 245. Page numbers are checked against the page where the heading text is actually found, and the header and footer bands are excluded from the margin check because they sit inside the margins by design.
- The cover section references its own 1pt header and footer (`header2.xml`, `footer2.xml`). A cover built without them spilled onto a second page when opened in Word; the likely cause is the empty default header and footer, one text line high each, that Word adds to a section without references.

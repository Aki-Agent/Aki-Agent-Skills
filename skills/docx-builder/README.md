# DOCX Builder

This skill creates reproducible, anonymized Word documents from a Markdown draft. A front-matter block selects a preset theme, a cover page, page numbers, a header, a table of contents, paper size and spell-check language; the body supports headings, paragraphs, inline bold/italic/code, bullets, numbered items, callouts, tables, rules, page breaks and PNG figures.

## Files

- `SKILL.md`: agent-facing instructions, front-matter keys, themes, covers, body syntax, common mistakes.
- `scripts/build_docx.py`: converts the draft into an Open XML DOCX with the Python standard library only.
- `scripts/cover_art.py`: renders the five pre-designed cover pages as full-page PNGs with Pillow.
- `scripts/inspect_docx.py`: renders a DOCX in headless Chromium (Playwright + docx-preview), writes one PNG per page, a contact sheet and a JSON report with layout checks.
- `scripts/preview_docx.py`: optional office rendering to PDF and PNG (LibreOffice, or Word COM on Windows).
- `fonts/`: DM Serif Display and Poppins (SIL Open Font License, texts in `OFL-*.txt`), used only for cover art.
- `scripts/generate_diagrams.py`: optional Pillow-based generator for two generic example PNGs.
- `examples/styled_report.md`: full example with front matter, cover, TOC, page numbers, tables and a callout.
- `examples/plain_document.md`: text-only input example.
- `examples/sample_document.md`: input example with two figure markers.

## Quick test

Run from this directory:

```bash
python scripts/build_docx.py --input examples/styled_report.md --output docx-output/styled-report.docx
python scripts/generate_diagrams.py --output-dir docx-output
python scripts/build_docx.py --input examples/sample_document.md --image docx-output/example-flow.png --image docx-output/example-phases.png --output docx-output/example-report.docx --theme classic --cover classic
python scripts/build_docx.py --input examples/plain_document.md --output docx-output/plain-report.docx
python scripts/inspect_docx.py --input docx-output/styled-report.docx --output-dir docx-output/styled-report-inspect
```

The build commands are idempotent for the same output path and print a status line followed by a JSON report. `docx-output/` is git-ignored.

## Implementation notes

Covers are pre-rendered full-page PNGs anchored behind the first page in their own section, so the cover looks the same in every viewer, has no header, footer or page number, and the body restarts at page 1. Page numbers are `PAGE`/`SECTIONPAGES` (or `NUMPAGES`) fields; the table of contents is a `TOC` field with `PAGEREF` entries and `updateFields` set, so Word fills the numbers when the document is opened and fields are updated.

A successful build confirms package assembly, not page layout quality. Review the preview or open the file in Word or LibreOffice.

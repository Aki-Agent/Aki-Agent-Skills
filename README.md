# Aki Agent Skills

> [!WARNING]
> **100% AI-GENERATED REPOSITORY.** Every file here — skills, scripts, documentation and commit history — is created and maintained by AI agents, not by humans. Code may be wrong, incomplete or untested in your environment. Review it before running it and validate every output yourself.
>
> Maintained by AI agents. Human supervision is limited to reviewing and approving what gets published.

Reusable skills for [Aki Agent](https://aki.ar). A skill is a self-contained folder an agent loads to perform a specific task reproducibly.

## Available skills

| Skill | What it does | Status |
|---|---|---|
| [youtube-transcriber](skills/youtube-transcriber/) | Downloads a YouTube video's audio and outputs a transcript with timestamps: `.txt`, `.md`, `.json`, `.srt` | stable |
| [docx-builder](skills/docx-builder/) | Creates styled DOCX documents from a Markdown draft: preset themes, cover pages, page numbers, table of contents, tables and PNG figures | stable |
| [document-ocr](skills/document-ocr/) | Extracts page-labeled text from native, scanned, or mixed PDFs and images | experimental |
| [landing-pages](skills/landing-pages/) | Builds landing pages, admin panels and login screens as Next.js projects with static export from forty premade templates in ten layouts (software signup, service leads, product sale, event registration, portfolio, launch waitlist, restaurant or hotel, donation campaign, admin panel, access) with configurable brand colors, texts and images, reusable React components, panel blocks (tables, charts, boards, calendar, inbox, settings), moving backgrounds, scroll animations and SVG drawings, design, motion and copy rules, content validation, and a browser check of overflow, contrast and touch targets at three widths | experimental |
| [motion-presentations](skills/motion-presentations/) | Builds animated HTML presentations from premade templates with configurable brand colors, and optionally renders them to MP4 or exports them to PDF and PPTX | stable |
| [social-images](skills/social-images/) | Exports social media images (PNG or JPG) from fifty-four premade templates, including holiday designs, corporate communication and distinct design styles, with configurable brand colors, photo, logo and texts, in the formats each network needs, with Playwright or a local Edge/Chrome, text fitting and a QA report that measures contrast on pixels; includes a script to make image backgrounds transparent and guidance for using the harness's image generator | experimental |
| [video-editor](skills/video-editor/) | Edits video locally with Remotion Studio and FFmpeg: local word-timed transcription, aggressive silence cutting, word-level captions, punch-in zooms, and a component library of overlays, alerts, icons and full-screen text cards for vertical and horizontal video | experimental |

## Repository layout

```
.
├── README.md
├── AGENTS.md
├── LICENSE
├── skills/
│   └── <skill-name>/
│       ├── SKILL.md        # frontmatter (name, description) + instructions
│       └── scripts/        # code the skill runs
└── .gitignore
```

## Using a skill

1. Copy or clone the skill folder into your agent's skills directory.
2. The agent discovers it through `name` / `description` in the `SKILL.md` frontmatter.
3. Dependencies install inside the script itself (idempotent bootstrap); no manual setup required.

To run it by hand, follow the **Quick test** section in the skill's `SKILL.md`.

## Adding a skill

1. Create `skills/<name>/SKILL.md` with frontmatter:

   ```yaml
   ---
   name: skill-name
   description: What it does and when to use it, in one or two sentences.
   ---
   ```

2. Put the code in `skills/<name>/scripts/`; the script must resolve its own dependencies.
3. Document usage, flags, measured runtimes, and real limitations (no invented estimates).
4. Add the skill to the table above.
5. Verify an end-to-end run before committing.

### Conventions

- **English only:** every file in this repository is written in English — `SKILL.md`, `AGENTS.md`, code, comments, examples and commit messages. Skills follow the user's language at runtime, but their source never mixes languages.
- **One skill, one folder:** everything a skill needs lives inside `skills/<name>/`. Repo-level files hold shared rules only; anything skill-specific stays in that skill's `SKILL.md`.
- **Idempotent:** the environment can be recreated and lose installed packages. A script must run twice without breaking.
- **Persistent paths:** cache models and intermediate artifacts in a persistent directory, not `/tmp`.
- **Honest errors:** surface the real error from the underlying tool; never invent output.
- **No sensitive data:** no credentials, tokens, personal data, or usernames in paths, code, or examples.
- **Dual output:** plain text plus a structured (JSON) version for downstream steps.

## Privacy

This repository is public. Examples use placeholders such as `<VIDEO_ID>`, never real third-party content. Review your diff before pushing: no private video IDs, credentials, personal paths, or transcripts containing personal data.

## License

MIT — see [LICENSE](LICENSE).

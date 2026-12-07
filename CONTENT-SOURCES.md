# Where every word and image came from

Crawled 2026-12-07 from https://reemsleem.work (pages: /, /work, /about, /contact,
/privacy and all 40 /project-* pages).

- `src/data/projects.json` — one record per project: `id`, `title`, `category`
  (her eyebrow line verbatim), `group` (my grouping for filters), `description`
  (verbatim), `images` (960px + full), `cover`, `sketch`, `youtube`.
- `src/data/site.json` — hero copy, ticker lines, bio, disciplines, CV timeline,
  recognition, contact. Wording is hers; only the grouping into
  work/education/volunteering/awards is mine.
- `public/assets/` — 274 files downloaded from `https://reemsleem.work/assets/`.
  The brand navy `#131943` and yellow `#F4E41A` were sampled from her logo PNGs.
- Her email was behind Cloudflare's email obfuscation on the contact page; it is
  decoded here so the mailto works. It is published on her own site.

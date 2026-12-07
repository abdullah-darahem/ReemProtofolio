# Reem Sleem — portfolio

A rebuild of [reemsleem.work](https://reemsleem.work) with the same content and a
much stronger art direction. Built as a design study for Reem; the artwork, writing
and images are hers and remain © Reem Sleem.

## Direction — "Ink & Light"

Two rooms, one scroll. The gallery is her brand navy (`#131943`) where the work
glows; the reading sections are paper cream (`#F7F5EE`). Her yellow (`#F4E41A`) is
the only accent and behaves like light: it rims the cursor, underlines the active
nav, fills the scroll rule, and colours the italic word in each headline.

The signature interaction is hers, elevated. On her site you move the cursor over
an artwork to reveal the pencil sketch underneath. Here that becomes a WebGL
shader: a noise-warped mask dissolves the finished piece into the actual sketch
file, with an ink-bleed edge, inside one fragment shader that holds 60fps.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Build | Vite 8 | instant dev server, tiny static output |
| Hero | three.js (raw shader) | the sketch reveal is a single-pass fragment shader, no post-processing cost |
| Motion | GSAP + ScrollTrigger | reveals, route transitions, magnetic pills, parallax |
| Scroll | Lenis | one smooth scroll owner, no fighting the browser |
| Routing | hash router (30 lines) | static hosting anywhere, including GitHub Pages, no server rewrites |

No UI framework. Views are functions that return markup; every module owns one job.

## Structure

```
index.html              shell: header, footer, cursor, grain, boot, route wipe
src/
  main.js               bootstrap: boot, cursor, clock, scroll wiring
  router.js             parseRoute / render / navigate (route wipe + instant first paint)
  hero.js               three.js hero: finished art <-> pencil sketch reveal
  style.css             the design system
  lib/
    dom.js              $, $$, app root, reduced-motion, pad
    data.js             projects + site data access
    motion.js           gsap, ScrollTrigger, Lenis (single setup)
    boot.js             boot counter + watchdog
    cursor.js           custom cursor with label states
    clock.js            Cairo clock in the header
    effects.js          sketch lenses, compare slider, index preview, filters,
                        theme watcher, reveals, magnetic pills, parallax, scroll progress
  components/
    card.js             artwork card
    indexRow.js         numbered index row
    filmStrip.js        the five animations
    cta.js              contact band
  views/
    home.js  index.js  work.js  about.js  contact.js  notFound.js
  data/
    projects.json       40 projects (verbatim from her site)
    site.json           hero copy, bio, CV timeline, recognition, contact
public/assets/          268 real assets pulled from reemsleem.work
shots.mjs               headless screenshots of every route (desktop + mobile)
```

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static build into dist/
npm run preview
```

## Deploy on GitHub Pages

`vite.config.js` uses `base: './'`, so the build works from any path without
touching the config: repo root, a project subfolder, or a custom domain.

1. `npm run build`
2. Copy `dist/` to the root of the `main` branch (or point Pages at `/docs`).
3. Repo Settings → Pages → Source: *Deploy from a branch* → `main` → `/ (root)`.
4. The site is live at `https://<user>.github.io/<repo>/`.

Because the router is hash-based (`#/index`, `#/work/trax`), no 404 rewrite rule
is needed.

## Content provenance

Everything readable comes from her own pages, crawled on 7 Dec 2026: `/`, `/work`,
all 40 `/project-*` pages, `/about`, `/contact`. Nothing was invented. Three
projects have no description on her site — **Behar**, **Cat Walk** and **nyc** —
and the project page says so instead of writing filler. Her email was behind
Cloudflare's obfuscation on the contact page; it is decoded here so the mailto
works, and it is published on her own site.

## Known gaps

- No description text for Behar, Cat Walk, nyc (hers are empty).
- Animations embed her existing YouTube uploads; self-hosted loops would be better.
- No CMS: content lives in `src/data/*.json`.
- Fonts load from Google Fonts; self-hosting removes that dependency.

## Credits

Artwork, writing and photography © 2026 Reem Sleem. Rebuild, code and motion
design as a design study.

# Reem Sleem — portfolio, "Cut & Paste"

A rebuild of reemsleem.work. Same 40 projects and the same copy, in a new art direction: playful collage. Paper, ink, her yellow, hard shadows, tape, stickers, and motion that behaves like paper being cut and pasted.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run preview  # serve the build on :4174
```

`dist/` is a static site. Upload it as-is to any host. For GitHub Pages on a project repo (`user.github.io/repo/`) the build already uses a relative base, so it works from a subfolder without changes.

## Structure

```
index.html            shell + the above-the-fold hero, static HTML (no JS needed to paint it)
src/main.js           hash router, prefetch on hover, route swap
src/style.css         the whole design system (one file, ~22 kB)
src/routes/*.js       home, index, work, about, contact, 404 — each a lazy chunk
src/lib/motion.js     tilt, magnet, parallax, scroll-velocity marquee, deal-in
src/lib/wipe.js       the paper-strip route transition
src/lib/cursor.js     the custom cursor
src/lib/reveal.js     scroll reveals (IntersectionObserver)
src/lib/menu.js       mobile sheet
src/lib/img.js        responsive <img> with real width/height from the manifest
src/data/projects.json  all 40 projects, exactly as on her site
src/data/site.json      hero, ticker, about, timeline, contact copy
src/data/images.json    intrinsic sizes for every asset (kills layout shift)
public/assets/          286 optimised WebP files (480w + 1400w for every image)
src/fonts/              Fraunces + Space Grotesk, self-hosted, latin subset
scripts/optimize-images.py  the image pipeline (Pillow, 24 MB → 10.7 MB)
scripts/check.mjs, shots.mjs, smoke.mjs  the verification scripts used below
```

No runtime dependencies. Vite is the only dev dependency. No three.js, no GSAP, no Lenis: the motion is about 4 kB of hand-written JavaScript plus CSS.

## Motion, and why each piece exists

- **Paper wipe between pages.** Seven strips drop and lift, each a beat behind the last. Pages feel pasted, not swapped. 560 ms, transform only.
- **Marquee driven by scroll velocity.** The ticker speeds up when you scroll and reverses when you scroll back up. It's one `translate3d` per frame, not a CSS loop.
- **Cards tilt toward the pointer** (`--rx` / `--ry` on registered custom properties, so the rotation composes with the collage angles instead of fighting them) and straighten when hovered.
- **Magnetic buttons**: they lean up to 9 px toward the cursor.
- **Sticker parallax**: stickers drift a little slower than the page.
- **Index deals itself in**: cards drop in staggered, and the filter re-deals the visible set instead of snapping.
- **Sketch flip** on the project page: the finished piece flips over to reveal the sketch, with the label following.
- **Click a headline word and it hops.**
- **Custom cursor** that changes to "View work" / "View" / "Link" over interactive things.
- `prefers-reduced-motion: reduce` turns all of it off: no marquee, no wipe, no cursor takeover, no reveals, no tilt. Content is visible immediately and every route change is instant.

## Performance (same machine, same throttling, before → after)

| | old build | this build |
|---|---|---|
| LCP, 1440 | 3.0 s | **0.27 s** |
| CLS, 1440 | 0.563 | **0.001** |
| Total blocking time, 1440 | 3.85 s | **0 ms** |
| Bytes on first load, 1440 | 1,355 kB | **244 kB** |
| LCP, 390 (4× CPU, Fast 3G) | 4.2 s | **0.57 s** |
| CLS, 390 | 0.756 | **0** |
| Bytes on first load, 390 | ~1.3 MB | **136 kB** |
| Initial JS (gzip) | 195 kB | **4.0 kB** |
| CSS (gzip) | 6 kB | 6 kB |

Why: no WebGL, no animation library, one static hero in the HTML (so the largest element paints before any JS runs), every route in its own chunk, every image with `width`/`height` and a 480w variant, real `loading="lazy"`, and fonts self-hosted and preloaded.

## What was broken before, and what it is now

Every route and every control was clicked through with Puppeteer at 1440 and 390: 27 checks, 0 failures. Covered: the four nav links, the logo, the hero CTA, all five filters (counts: 22 / 4 / 9 / 5 / 40), a card into a project, the sketch toggle, previous/next project, the video facade (loads the YouTube iframe on click), back to the index, the about CTA, the contact links, the 404 route, a cold deep link, keyboard skip link, the mobile burger (open, navigate, close, Escape), mobile filters, and no horizontal scroll on any route at 390.

The old build's failures, for the record: layout shifted 0.56 on desktop and 0.76 on mobile (the footer jumped), the hero image was a 593 kB WebP, 34 long tasks blocked the main thread for 3.8 s, and the WebGL hero kept a render loop running on every route.

## Content rules kept

- All 40 projects, their titles, categories and descriptions come from her site. Nothing invented.
- `Behar`, `Cat Walk` and `nyc` have no description on her site, so they have none here.
- Email `reemabdulaziz999@gmail.com`, Instagram `instagram.com/reem.sleem9`, Cairo.

## Open decisions for Reem

1. The 5 films are YouTube facades; they load only on click. If she wants them hosted natively, they need a CDN.
2. Hero image is `Frankenstein Ouroboros`; swap the id in `index.html` and `src/routes/home.js` if she'd rather lead with another piece.
3. Copy is hers verbatim. The only new strings are interface labels ("See all 40 works", "Show the sketch", "The index").
4. The palette is her ink `#131943`, her yellow `#F4E41A`, paper `#F7F5EE`, plus a vermilion `#EF4A2B` and a sky `#B9CDF2` used as collage colour fields. If she wants strictly two colours, drop the sky.

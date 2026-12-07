# Reem Sleem — portfolio

A static portfolio built from the content of reemsleem.work: 40 projects across
illustration, graphic design, background art and animation, plus an about
section and a contact footer.

## Stack

Vite (build only), vanilla JS, hand-written CSS. No framework, no runtime
dependencies. Output is a plain static `dist/` folder.

## Structure

```
index.html            shell: nav, hero, section anchors, footer
src/style.css         design tokens + layout
src/main.js           builds the four project reels and the about section from JSON,
                      runs the scroll engine
src/data/projects.json  40 projects: title, category, year, description, images
src/data/images.json    image manifest (480w / 1400w webp pairs)
src/data/site.json      site copy: hero, about, contact
src/fonts/            Inter Tight (latin subset, woff2, 400-700)
public/assets/        286 WebP files, two widths each
```

## Run

```
npm install
npm run dev      # http://localhost:5173
npm run build    # -> dist/
npm run preview  # serves dist/ on :4175
```

Deploy by copying `dist/` to any static host.

## Design decisions

- One background (#F5F5F7), one ink (#1D1D1F), no brand colour. The work is the only colour on the page.
- One typeface (Inter Tight), scale h1 100px / h2 52 / h3 36 / body 17, line-height 0.9 on display.
- One sticky stage for the whole story (the way the reference does it): a single `position: sticky` element of 100dvh inside a `.story` wrapper whose height is the sum of the section lengths. Every section is stacked absolutely at inset 0 and only one is visible at a time, swapped on scroll progress. That removes the seam you get when one sticky section unpins and slides over the next.
- Section init is split: the first work reel is built in the initial paint path, the other three reels and the About section are built one per `requestIdleCallback` (with an 800ms `setTimeout` fallback for hidden tabs), and `layout()` re-reads `#stage .sec` after each chunk. Measured effect: mobile LCP 512ms -> 304ms, CLS unchanged at 0.0007 / 0.
- Section lengths are set in `src/main.js` (`lenFor`): hero 2700px, each reel 4200 + 40px per project. That is roughly the reference's scroll-per-section rhythm.
- Inside a category the project list is the navigation: it scrolls past the arrow marker while the image stage stays fixed. Cards are not clickable.
- Images keep their own aspect ratio, are never cropped and never upscaled past their source width.
- Motion is scroll-driven, one easing curve `cubic-bezier(0.16, 1, 0.3, 1)`, durations 0.2 / 0.3 / 0.4 s. No bounce. `prefers-reduced-motion` turns the whole engine off.

## Content notes

Project titles, categories, years and descriptions are taken verbatim from the
source site. Three projects (behar, cat-walk, nyc) had no description on the
source and are left without one. The source site's contact email had a typo
(`...1099@`); it is corrected to `reemabdulaziz999@gmail.com` here.

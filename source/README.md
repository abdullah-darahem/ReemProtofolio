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
- Each category is a sticky section: the page holds still while the project list scrolls past a fixed stage. Navigation is the text list plus an arrow marker; cards are not clickable.
- Images keep their own aspect ratio, are never cropped and never upscaled past their source width.
- Motion is scroll-driven, one easing curve `cubic-bezier(0.16, 1, 0.3, 1)`, durations 0.2 / 0.3 / 0.4 s. No bounce. `prefers-reduced-motion` turns the whole engine off.

## Content notes

Project titles, categories, years and descriptions are taken verbatim from the
source site. Three projects (behar, cat-walk, nyc) had no description on the
source and are left without one. The source site's contact email had a typo
(`...1099@`); it is corrected to `reemabdulaziz999@gmail.com` here.

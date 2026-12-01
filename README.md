# Connor Sequeira — Robotics & Mechatronics

Personal portfolio at https://www.connorsequeira.com, served by GitHub Pages from the root of `main`.

## Edit and preview

The site is static HTML, CSS and JavaScript with no runtime framework or package dependencies. Node generates the homepage and individual project pages from structured content.

```sh
node scripts/build.mjs
node scripts/verify.mjs
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173. Use the server rather than opening the HTML as a local file: links intentionally start at the site root.

- `content/projects.json`: project order, dates, descriptions, skills and galleries.
- `content/original-projects.json`: original portfolio content used by the preservation check.
- `content/media.json`: responsive image dimensions and variants.
- `scripts/build.mjs`: HTML, sitemap and robots generation. Edit this rather than generated pages.
- `assets/portfolio/site.css`: layout, self-hosted typography, colour and motion.
- `assets/portfolio/site.js`: navigation, project filters, image viewer, motion controls and contact form.
- `assets/media/`: optimized WebP images. Original assets and the legacy `portfolio/` pages remain available.
- `assets/Connor.Sequeira.Resume.pdf`: existing résumé.

## Content and media

The eight original projects are retained with their descriptions, dates, skills, results, repository links and original gallery images. Four work-term case studies cover honing, cell/fixture design, motor controls and a mobile layout study. Their copy distinguishes physical trials from simulation and CAD studies.

The honing and robotic-hand presentation photographs were retouched with AI at Connor's direction. Original photography and original portfolio visuals remain in the case-study galleries. The honing view retains the lower support rail and the yellow robot stand; the upper support and surrounding clutter were removed, the background was replaced with a black tarp, and A–D edge labels were restored from the camera screenshot. Simulation images are identified in their captions.

Manrope and Syne are self-hosted with their accompanying Open Font Licenses in `assets/portfolio/fonts/`.

## Validation and publishing

`node scripts/verify.mjs` checks preservation of all original project data, generated page structure, image alt attributes, internal file links, résumé/contact links, custom domain and the JavaScript size budget. Browser checks cover navigation, showcase selection, collection/search/skill filters, image enlargement, motion controls and responsive layouts.

Images use responsive sources and native lazy loading; hero images receive loading priority. Animation respects reduced-motion preferences and a persistent user toggle, and the repeating hero animation pauses offscreen. The contact form retains the existing Formspree endpoint with native form fallback, validation and a recoverable error state.

After changes, regenerate and verify, review the rendered pages, then publish the source and generated files to `main`. Keep `CNAME`, `.nojekyll`, existing images and legacy pages intact. No secrets or private service links belong in published content.

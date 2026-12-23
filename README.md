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
- `assets/Connor.Sequeira.Resume.pdf`: one-page résumé.
- `content/lessons.json`: Lessons learned page content.

## Content and media

All eight original project entries retain their descriptions, dates, skills, results, repository links and original gallery images. Four recovered industry cases cover 3D vision pick-and-place, inspection, magnetic tooling and production traceability. The older complete case records remain linked. Every case includes skills tied to specific actions.

The two most recent work-term cases (robotic deburring cell and workholding, and vision-guided finishing) are written in general terms and use only original concept illustrations drawn from scratch. They contain no work photographs, CAD, screenshots, recordings, data, customer or supplier names, or design specifics. Keep it that way: work-term material stays off this site unless the employer gives written permission.

`content/lessons.json` drives the Lessons learned page at `/lessons/`: 12 major problems grouped by project, each with a diagram (`assets/media/lessons/`), the problem, the engineering change and why it worked.

Four original recordings are optimized H.264 MP4s with native controls and no preload. The inspection recording is a CAD animation and retains its original watermark. Other recordings show the physical bin-picking cell, lathe prototype and hand-tracking prototype.

IBM Plex Sans and Manrope are self-hosted with their accompanying licenses in `assets/portfolio/fonts/`.

## Validation and publishing

`node scripts/verify.mjs` checks preservation of all original project data, generated page structure, image alt attributes, internal file links, résumé/contact links, custom domain, applied skills, the Lessons page, a confidential-term scan of the work-term pages and the JavaScript size budget. Browser checks cover navigation, collection/search/skill filters, image enlargement, motion controls and responsive layouts.

Images use responsive sources and native lazy loading; the first case-study image receives loading priority. The homepage uses a CSS-only purple/blue/white effect behind the name. Animation respects reduced-motion preferences and a persistent user toggle, and the effect pauses offscreen. The contact form retains the existing Formspree endpoint with native form fallback, validation and a recoverable error state.

After changes, regenerate and verify, review the rendered pages, then publish the source and generated files to `main`. Keep `CNAME`, `.nojekyll`, existing images and legacy pages intact. No secrets or private service links belong in published content.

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

All eight original project entries retain their descriptions, dates, skills, results, repository links and original gallery images. Four current work-term cases cover deburring workholding and cell integration, vision-guided honing, early motor controls and mobile feasibility. Four recovered industry cases cover 3D vision pick-and-place, inspection, magnetic tooling and production traceability. The older complete case records remain linked. Every case includes skills tied to specific actions.

The honing presentation image was restarted from the original camera photographs, then cleaned and upscaled with the built-in image editor. Workshop background, loose objects, tape and slab fiducial dots were removed; the result has true alpha transparency. After the user flagged a changed sanding head, the original photographed Mirka tool was conventionally cut out of the native left stereo frame, enlarged and composited into the cleaned image. A masked colour correction then matched the yellow housing to the brighter original camera photo and removed the magenta cast from its black sections; the head geometry, all outside pixels and alpha were preserved. The image retains the original setup's robot pose, yellow stand, basin, pale slab and blue support; the obscured lower support is reconstructed. No tarp or stock background is used in this revision. The previous generated marble texture and A–D overlay are superseded by the clean original-slab treatment. The robotic-hand presentation photograph retains its earlier AI retouch. Original photography and original portfolio visuals remain in the case-study galleries. Engineering screenshots and recordings have not been AI modified. CAD, simulated motion and physical recordings are identified in their captions.

The honing case includes the original operator interface, a click-to-load offline Three.js simulation and a separate recorded-force chart. `demos/honing/` is a static, isolated copy with saved geometry and joint frames; it has no hardware API calls. Its material-import metadata was removed because it contained a private local path. The 11 MB viewer loads only on request, caps mobile rendering at 30 fps and pauses while hidden/offscreen. The simulation force display is illustrative.

`assets/data/honing-force-measured.json` contains 1,086 actual controller samples over 177.992 seconds, with relative host time and missing values preserved. Two traverses completed; the run stopped during 54° contact search after a heartbeat timeout. The chart does not interpolate missing values or imply a completed four-angle process. Its nominal target, commanded effort and measured force are separate signals. No private run IDs, equipment addresses or raw controller logs are published.

Four original recordings are optimized H.264 MP4s with native controls and no preload. The inspection recording is a CAD animation and retains its original watermark. Other recordings show the physical bin-picking cell, lathe prototype and hand-tracking prototype.

IBM Plex Sans and Manrope are self-hosted with their accompanying licenses in `assets/portfolio/fonts/`.

## Validation and publishing

`node scripts/verify.mjs` checks preservation of all original project data, generated page structure, image alt attributes, internal file links, résumé/contact links, custom domain, applied skills, separation of honing/deburring media, measured-data counts, demo metadata and the JavaScript size budget. Browser checks cover navigation, collection/search/skill filters, image enlargement, motion controls, original simulation playback, force-data inspection and responsive layouts.

Images use responsive sources and native lazy loading; the first case-study image receives loading priority. The homepage uses a CSS-only purple/blue/white effect behind the name. Animation respects reduced-motion preferences and a persistent user toggle, and the effect pauses offscreen. The contact form retains the existing Formspree endpoint with native form fallback, validation and a recoverable error state.

After changes, regenerate and verify, review the rendered pages, then publish the source and generated files to `main`. Keep `CNAME`, `.nojekyll`, existing images and legacy pages intact. No secrets or private service links belong in published content.

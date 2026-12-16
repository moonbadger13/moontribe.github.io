# Papillon — Autumn editorial redesign

Papillon uses an original SVG butterfly outline in `assets/papillon-mark.svg`. The map and both Google Maps links point to the one-way exit from Les Vallons towards Samoëns centre (46.0772963, 6.7347829). [OpenStreetMap way 448662281](https://www.openstreetmap.org/way/448662281) ends at [node 4456516772](https://www.openstreetmap.org/node/4456516772) on Route de Sixt. The junction is an arrival landmark; the exact address is supplied after booking.

The existing GitHub Pages site and custom domain are preserved. No framework, build step, analytics or external font service is required.

## Direction

Warm paper, woodland olive, honeyed timber and restrained rust accents. Large serif headings, asymmetric editorial layouts, generous imagery and direct booking links. English and French content is available throughout the guest journey. Mobile navigation, a persistent mobile booking link, keyboard-accessible seasonal tabs and a native dialog gallery are included.

Hospitality references researched: [Aman](https://www.aman.com/), [Le Collectionist](https://www.lecollectionist.com/en/) and [Le Coucou](https://www.lecoucoumeribel.com/). The design takes cues from their image-led storytelling and restrained hierarchy, without copying their assets or layouts.

## Images and accuracy

All eight images in `images/autumn/` are renovation concepts. The living room and rear garden were newly rendered from the supplied reference renders. The front patio was newly rendered from the supplied raw courtyard photograph, retaining the building, stairs and access routes. The five earlier bedroom, bathroom and passage renders were retained because they already match the oak, linen and olive palette. All were encoded as optimised WebP assets.

The proposed hot tub, bar and communal patio must not be described as completed amenities. On-page captions, the introduction, FAQ and booking copy direct visitors to the Airbnb listing for current photographs and facilities. Existing source photographs remain in the repository. No unverified reviews or ratings are displayed.

Booking destination: https://www.airbnb.com/rooms/1277621739729972893

## Maintenance and verification

Edit `index.html`, `assets/papillon.css` and `assets/papillon.js`. Translations are in HTML `data-fr` attributes and the JavaScript season/gallery dictionaries. Language choice is stored locally; no data is transmitted.

Run `node --check assets/papillon.js`, `python3 tests/check_site.py` and `git diff --check`. Preview the root using a static server. Check desktop and narrow-screen layouts, EN/FR, gallery next/previous and Escape, all three seasonal tabs, FAQ disclosure and booking links. GitHub Pages publishes the `main` branch; preserve `CNAME` and `.nojekyll`.

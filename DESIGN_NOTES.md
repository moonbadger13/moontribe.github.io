# Papillon — Samoëns

Papillon uses an original SVG butterfly outline in `assets/papillon.svg`. The map and directions point to the one-way exit from Les Vallons towards Samoëns centre (46.0772963, 6.7347829). [OpenStreetMap way 448662281](https://www.openstreetmap.org/way/448662281) ends at [node 4456516772](https://www.openstreetmap.org/node/4456516772) on Route de Sixt. The junction is an arrival landmark; the exact address is supplied after booking.

The existing GitHub Pages site and custom domain are preserved. No framework, build step, analytics or external font service is required.

## Walking routes

Distances are rounded from the public Vallons pin, not a private address. Measured along paths and streets in [OpenStreetMap](https://www.openstreetmap.org/copyright) at a brisk 6 km/h (100 m/min), without ski equipment:

- [Grand Massif Express main entrance](https://www.openstreetmap.org/node/3664543005): about 1.3 km / 13 minutes. Follow Chemin du Mouneau and Chemin Sur la Ville to the [footpath](https://www.openstreetmap.org/way/612374466), then the [Clévieu footbridge](https://www.openstreetmap.org/way/85276161) (around 720 m from the junction). The [Samoëns tourist office walking trail](https://www.samoens.com/itineraire/itineraire-pedestre-le-village-de-vallon-et-les-digues-du-giffre/) follows the Giffre for another 500 m to the [lift signpost](https://www.openstreetmap.org/node/12949723746), with about 100 m left to the station. These three landmarks are the map waypoints.
- [Grande Rue](https://www.openstreetmap.org/node/3987099137) beside Place du Gros Tilleul: 992 m via Route de Sixt, shown as 1 km / 10 minutes.

[Samoëns Tourist Office](https://www.samoens.com/en/commerce-service/consignes-a-ski-roland-gay-skiset-a-larrivee-de-la-telecabine-grand-massif-express/) lists paid heated lockers at the upper station, beside Lou Caboëns.

## Direction

The opening panorama leads to a renovation gallery, current photos, an interactive sleeping plan and three seasonal guides. Instrument Serif and DM Sans are served locally with their OFL licences. A stay planner sends selected dates and guest counts to Airbnb, which determines availability, terms and prices.

Hospitality references researched: [Aman](https://www.aman.com/), [Le Collectionist](https://www.lecollectionist.com/en/) and [Le Coucou](https://www.lecoucoumeribel.com/). The design takes cues from their image-led storytelling and restrained hierarchy, without copying their assets or layouts.

## Images and accuracy

The twelve images in `images/autumn/` are visualisations. The living room and rear garden use the supplied renders as references. The front patio uses the raw courtyard photograph, retaining the building, stairs and access routes. The four bedroom views reproduce the original listing layouts with white sheets and forest-green throws. The taller bedroom and corridor designs use the same linen palette. The Current photos gallery uses only original images from `images/airbnb/`.

The proposed hot tub, bar and communal patio must not be described as completed amenities. On-page captions, the introduction, FAQ and booking copy direct visitors to the Airbnb listing for current photographs and facilities. Existing source photographs remain in the repository. No unverified reviews or ratings are displayed.

Booking destination: https://www.airbnb.com/rooms/1277621739729972893

## Maintenance and verification

Edit `index.html`, `assets/stay.css` and `assets/stay.js`. Booking logic and styles are in `assets/plan.js` and `assets/plan.css`. Translations are in HTML data attributes and JavaScript. Language choice is stored locally. Seasonal illustrations are documented in IMAGE_PROMPTS.md; the winter image is by [DimiTalen, CC0](https://commons.wikimedia.org/wiki/File:View_toward_Samo%C3%ABns_from_below_T%C3%AAte_des_Saix.jpg).

Run `node --check assets/stay.js`, `node --check assets/plan.js`, `python3 tests/check_site.py` and `git diff --check`. Preview the root using a static server. Check desktop and narrow-screen layouts, EN/FR, gallery next/previous and Escape, seasonal guides, FAQ disclosures and booking links. GitHub Pages publishes the `main` branch; preserve `CNAME` and `.nojekyll`.

# Vatan One Restaurant — Website

Premium one-page site for **VATAN ONE RESTAURANT** (Uzbek / Mediterranean, 100% halal, live music) — 6620 Avenue U, Mill Basin, Brooklyn, NY 11234.

## Run locally

```bash
node server.mjs
# → http://localhost:5757
```

Static site: no build step, no dependencies. GSAP is vendored in `assets/vendor/`.

## Structure

```
index.html        — single page, bilingual EN/RU via data-en/data-ru attributes
styles.css        — design tokens at :root, dark lacquer + brass theme
script.js         — lang toggle, nav, menu tabs, GSAP reveals
server.mjs        — static preview server (port 5757)
assets/img/       — optimized photos (webp + jpg fallback), favicons, OG image
assets/vendor/    — gsap.min.js, ScrollTrigger.min.js (3.12.5)
PRODUCT.md        — business facts, sources, verified data
DESIGN.md         — design language, tokens, rules for future edits
```

## Editing rules (for agents and humans)

- **Bilingual content:** every visible string carries `data-en` + `data-ru`. When you edit copy, edit BOTH attributes and the element's text content (which should equal the EN value).
- **Menu data** comes from the restaurant's own Clover ordering site (see PRODUCT.md). Update prices there first, then here.
- **Hours are unconfirmed** (Yelp says until 11 PM, Clover says until 8 PM). There's a TODO comment at the Hours block in index.html. Confirm with the owner before removing it.
- **Theme is locked dark.** No light sections. Tokens live at `:root` in styles.css.
- Photos are the restaurant's own (Instagram @vatan__one_restaurant + Google Maps listing). Originals: `../assets/vatan-one/` in the parent workspace (not in this repo).

## Deploy

Any static host. For Netlify:

```bash
netlify deploy --dir . 
```

(Не использовать `--prod` без подтверждения владельца.)

## Contacts (verified 2026-08-23)

- Reservations: (718) 889-2400
- Catering / ordering: (646) 409-1641
- Order online: https://vatan-one-restaurant-brooklyn.cloveronline.com
- Instagram: [@vatan__one_restaurant](https://www.instagram.com/vatan__one_restaurant/)

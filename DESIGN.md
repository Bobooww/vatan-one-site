# DESIGN.md — Vatan One site design language

The design is derived from the venue's **physical identity** (facade + interior photos, Aug 2026): black lacquer storefront, backlit brass serif lettering, gold circular "V" crest, cream stucco walls, arched niches, crystal chandeliers, olive trees.

## Tokens (styles.css `:root`)

| Token | Value | Meaning |
|---|---|---|
| `--bg` | `#0D0B08` | warm near-black (lacquer) |
| `--bg-2` | `#131009` | tonal step for bands |
| `--ink` | `#F2EAD9` | warm cream text |
| `--muted` | `#B0A48D` | secondary text |
| `--gold` | `#C6A15B` | brass (accent, CTAs) |
| `--gold-bright` | `#E5CE93` | highlight gold |
| `--line` / `--line-faint` | gold @ 28% / 14% | hairlines |

## Rules (do not break)

1. **Theme lock: dark only.** No light sections. Tonal variation stays within the warm-black family.
2. **One accent: gold.** No second accent color anywhere.
3. **Shape system:** everything sharp (radius 0). Exceptions: photos may use the **arch frame** (`.arch-frame`, echoes the interior arches) and circular crest images. Buttons are rectangular, always.
4. **Type:** `Cinzel` for display (matches the physical sign's Trajan-style letters; Latin only), falls back to `Cormorant Garamond` for Cyrillic. `Cormorant Garamond` for dish names/quotes. `Manrope` for UI/body. Don't add fonts.
5. **Bilingual:** every visible string has `data-en`/`data-ru`. JS swaps textContent. Default EN; auto-switches to RU for ru-* browsers; persisted in localStorage (`vatan-lang`).
6. **Motion:** GSAP + ScrollTrigger, one motion family: soft rise-and-fade reveals (power3.out, ~0.85s), hero settle-in, two slow parallax layers. Everything gated behind `prefers-reduced-motion`. No scroll listeners; IntersectionObserver for nav state.
7. **No em-dashes in visible copy.** No AI-tell decorations (no section numbers, no scroll cues, no decorative dots, no labels over photos).
8. **Quotes are verbatim** from real Google reviews. Don't invent testimonials.

## Asset notes

- `hero-facade` — night facade, also the OG/social image basis. Hero uses `object-position: center 30%` to keep the sign visible.
- `logo-crest` — official logo (from the restaurant's own IG). Black background; crop circular via CSS when needed.
- All photos have webp + jpg fallback via `<picture>`.

## Wishlist (when the client provides materials)

- Real dish photography → a gallery band between Menu and Atmosphere.
- Confirmed hours + full dine-in menu.
- Event calendar for live-music nights.

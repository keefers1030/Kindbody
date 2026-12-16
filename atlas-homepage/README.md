# Atlas B2B Landing Page: Developer Handoff

This folder contains everything needed to run and rebuild the new Atlas (formerly Kindbody) B2B landing page, and nothing else.

- **Live prototype:** the old Kindbody-branded prototype is at https://kindbodyv2.netlify.app/templates/b2b-landing/index.html. This branch is the Atlas rebrand and is not published there yet.
- **Designer:** Keith Mistler (kmistler@gmail.com)

> **This is a working design prototype, not WordPress-ready code.** Use it as the reference for layout, styles, copy, motion and responsive behavior, and rebuild it inside the WordPress theme. Don't paste it in directly.

## Atlas rebrand: what changed in this version

Only the brand layer changed. Layout, copy structure, interactions and responsive behavior are the same as the Kindbody handoff.

- **Colors.** The "Warm Current" palette from Alicia McNamara (Dec 11, 2026). The `--kb-*` variable names are kept so the markup did not have to change, but the values are now Atlas:

  | Token | Value | Atlas name | Used for |
  |---|---|---|---|
  | `--kb-navy` | `#142C3B` | Ink | type, dark sections |
  | `--kb-yellow` | `#00777D` | Current (teal) | buttons and brand accents. **The name is legacy: it is teal now, not yellow.** |
  | `--kb-cream` | `#FAF7F1` | Warm Ivory | page background, text on teal/navy |
  | `--kb-rose` | `#E8C9BE` | Soft Blush | hero tile |
  | `--kb-sea` | `#CDE8E3` | Sea Glass | pricing background, accents on dark sections |
  | `--kb-terracotta` | `#B96A55` | Terracotta | pricing care dots, logo dot |

  Where a fill used to be yellow with navy text, it is now teal with ivory text so contrast holds. Accents that sat on navy use Sea Glass, because teal is too dark there. Tokens live in `tokens/colors.css` and `tokens/effects.css` (shadows use Ink).
- **Logo.** Placeholder wordmark V1A ("atlas." in Ink with a terracotta dot, no tagline). Files: `assets/logos/atlas-logo.png` (header), `atlas-logo-white.png` (footer), `atlas-logo-ivory.png`. These are a placeholder from the brand agency and will be replaced by the final logo.
- **Favicon.** New teal "a." icon in `assets/favicon/`.
- **Name.** "Kindbody" in visible text is now "Atlas".
- **Removed.** The Shutterfly client logo (grid reflows to four logos).
- **Hero tile.** The tile that held the logo is now a photo (`assets/imagery/hero-mosaic/couple-close.jpg`).
- **Fonts.** Unchanged for now (Domaine Display and Gotham). The Atlas brand fonts (Tiempos Headline, Neue Haas Grotesk) are not applied yet.

### Still says Kindbody (intentionally not changed)

- Portal and scheduling URLs: `portal.kindbody.com`, `pcmp.kindbody.com`, `kindbody.com/scheduling/...`. Confirm the Atlas URLs before launch.
- The phone number 1-855-KND-BODY.
- The old Kindbody logo SVGs are still in `assets/logos/` but are no longer used by the page.
- Testimonials now read "Atlas member". Confirm the client is OK with that.

## Run it locally

From this folder, start any static server, then open the address it prints:

```
npx serve .
# or
python3 -m http.server 8000
```

Use a server rather than double-clicking `index.html`, because the prototype runtime fetches the page over HTTP.

## What's in here

```
index.html            The working page (source of truth)
styles.css            Imports the brand tokens
tokens/               Brand design tokens as CSS variables
  colors.css            --kb-navy, --kb-yellow, --kb-cream, --kb-rose, etc.
  typography.css        type scale (--type-*), --font-display, --font-sans
  spacing.css           --space-1 … --space-10
  effects.css           radii, shadows, motion durations and easing
  fonts.css             @font-face rules
assets/
  fonts/                Domaine Display (headlines), Gotham (body)
  imagery/              All photos used on the page
  logos/                Kindbody logos + client logos
  favicon/
js/
  support.js, ds-base.js, _ds_bundle.js
                        Prototype runtime only. Not needed in WordPress.
reference/              READ-ONLY, formatted copies of the code inside index.html
  landing.css           All page styles, with section banners
  landing-markup.html   Page markup, labeled section by section
  interactions.js       All interactive behavior
  map.js                The nationwide partner map
```

**Start with `reference/`.** `index.html` keeps all of its CSS and JS inline and minified because of how the prototype tool works. The `reference/` files are the same code, formatted and labeled so it's easy to read. If they ever disagree, `index.html` wins.

## Page sections (top to bottom)

| # | Section | Anchor / class | Notes |
|---|---|---|---|
| 1 | Header + nav | `<header>`, `.kb-dd` dropdowns, `.kb-burger` mobile menu | Sticky header |
| 2 | Hero | `#top`, `.kb-hero` | Photo mosaic with scroll parallax on desktop; compact 3-column mosaic on mobile |
| 3 | Client logos | `#clients` | |
| 4 | Start with what matters | `#audiences`, `.kb-acc` | Accordion: hover opens on desktop, tap on mobile, arrow keys supported |
| 5 | Whole-person support | `#support`, `.kb-steps` | Journey line draws as you scroll |
| 6 | Nationwide reach | `#reach`, `#kb-map` | SVG map drawn in `map.js`; 450+ stat |
| 7 | Pricing model | `#solution`, `.kb-price` | PEPM vs. Kindbody toggle; flips to Kindbody once on first view |
| 8 | Proof that matters | `#difference`, `.kb-proof` | 3 stat cards; numbers count up on scroll |
| 9 | We know fertility | `.kb-after-proof` | |
| 10 | Real member experiences | `.kb-stories` | 3-slide carousel: arrows, dots, swipe, keyboard |
| 11 | Resources | `#resources`, `.kb-res` | |
| 12 | Already have Kindbody? | `#activate` | Quick links to portals |
| 13 | Contact sales | `#sales` | Form with inline validation (not wired to a backend) |
| 14 | Footer | `<footer>` | Includes 1-855-KND-BODY |

Breakpoints used: 1100, 960, 900, 860, 760, 640, 600 and 560px. Most mobile layout changes happen at 900px and 860px.

## Interactions to carry over

All of these are in `reference/interactions.js` and `reference/map.js`:

- **Scroll reveals.** Elements with `data-reveal` fade up once they enter the viewport.
- **Hero parallax.** Desktop only: photo columns move at different speeds.
- **Audience accordion.** One panel open at a time.
- **Journey line.** Draws with scroll progress, and each stage lights up as it's reached.
- **Map.** Partner dots appear west to east as the section scrolls in.
- **Pricing toggle.** Plus a one-time automatic flip.
- **Proof stat counters.** Including a decimal (99.5%).
- **Story carousel.**
- **Mobile sticky CTA.** Appears after the hero and hides when the contact form is on screen.
- **Form validation.**

Every motion effect respects `prefers-reduced-motion`.

## External dependencies (loaded from CDNs)

- React 18.3.1 and Babel standalone. Used by the prototype runtime only, so drop them in WordPress.
- `topojson-client@3` and `us-atlas@3`, for the map geometry.
- `lucide-static@0.544.0`, for the icons (arrows, chevrons), used as CSS masks.

## Before launch

- **Member stories 2 and 3** are placeholder copy. Replace them with approved testimonials.
- **The care-dot graphic in the pricing section** is illustrative, not real data.
- **Map locations** are approximate. Confirm the city list in `map.js` against the real partner network.
- **The contact form** needs to be connected to the sales team's form handler or CRM.
- **The "We know fertility" partner list** still names RMA and Pinnacle. Confirm it with Kindbody so it matches the updated list in the map section.
- **Fonts** are licensed retail faces (Klim, Hoefler&Co) supplied by Kindbody. Use them only on Kindbody properties.

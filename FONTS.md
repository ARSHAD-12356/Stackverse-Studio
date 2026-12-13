# Fonts

> Licensed to 71Three. Use only on 71Three-owned domains, per their licence.

Source: the only `@font-face` rules on https://71three.com/ are in
`https://71three.com/assets/css/common-header.css` (lines 6–49). Relative URLs resolve against
`https://71three.com/assets/css/`. `new-home.css` declares no faces. The page has **no**
`<link rel="preload" as="font">`. No other stylesheets are linked in the page head.

## Files (`assets/fonts/`)

| File | Family | Weight | Style | Format | Bytes | Original URL |
|---|---|---|---|---|---|---|
| MaisonNeue-Book.woff2 | Maison Neue | 400 | normal | woff2 | 19,796 | https://71three.com/assets/fonts/maison/MaisonNeue-Book.woff2 |
| MaisonNeue-Book.woff | Maison Neue | 400 | normal | woff | 29,492 | https://71three.com/assets/fonts/maison/MaisonNeue-Book.woff |
| MaisonNeue-Medium.woff2 | Maison Neue | 500 | normal | woff2 | 19,676 | https://71three.com/assets/fonts/maison/MaisonNeue-Medium.woff2 |
| MaisonNeue-Medium.woff | Maison Neue | 500 | normal | woff | 29,248 | https://71three.com/assets/fonts/maison/MaisonNeue-Medium.woff |
| MaisonNeue-Demi.woff2 | Maison Neue | 600 | normal | woff2 | 19,756 | https://71three.com/assets/fonts/maison/MaisonNeue-Demi.woff2 |
| MaisonNeue-Demi.woff | Maison Neue | 600 | normal | woff | 29,168 | https://71three.com/assets/fonts/maison/MaisonNeue-Demi.woff |
| MaisonNeue-Bold.woff2 | Maison Neue | bold (700) | normal | woff2 | 19,296 | https://71three.com/assets/fonts/maison/MaisonNeue-Bold.woff2 |
| MaisonNeue-Bold.woff | Maison Neue | bold (700) | normal | woff | 28,680 | https://71three.com/assets/fonts/maison/MaisonNeue-Bold.woff |
| apparel-regularit-webfont.woff | Apparel It | normal (400) | normal* | woff | 36,656 | https://71three.com/assets/fonts/apparel/apparel-regularit-webfont.woff |
| apparel-regularit-webfont.woff2 | Apparel It | normal (400) | normal* | woff2 | 29,316 | https://71three.com/assets/fonts/apparel/apparel-regularit-webfont.woff2 |

All 10 downloads returned HTTP 200, with no hotlink, CORS or referer block. Each file starts with the right
magic bytes (`wOF2` for .woff2 and `wOFF` for .woff), so none of them is an HTML error page.

## Differences from what was expected

- The accent family is named **`Apparel It`**, not `Apparel`. The glyphs are italic, but the rule declares
  `font-style: normal`, so the CSS uses it as a regular face. `--font-accent` therefore names
  `"Apparel It"`. The literal `"Apparel"` from the brief would never match and would always fall back.
- In the original Apparel rule the `.woff` comes **first** and the `.woff2` is labelled `format('woff')`,
  so browsers download the larger `.woff`. `css/fonts.css` keeps this exactly as on the live site. To fix it
  later, put the woff2 first with `format('woff2')` and preload the woff2 instead.
- None of the original rules declares a `unicode-range`. All use `font-display: swap`.
- `document.fonts` on the live site lists exactly these 5 faces. On a normal page load only 400, 500 and
  Apparel It report `loaded`. 600 and bold stay `unloaded` because the homepage never uses them.

## Wiring

- `css/fonts.css`: the original `@font-face` rules, pointing at `../assets/fonts/`, plus
  `--font-body: "Maison Neue", "Inter Tight", sans-serif` and
  `--font-accent: "Apparel It", "Instrument Serif", serif`.
- `index.html` preloads `MaisonNeue-Book.woff2` and `apparel-regularit-webfont.woff` (the Apparel file
  browsers actually fetch).
- Every `font-family` in the project uses the variables. No family names are hard-coded outside `fonts.css`.
  The Phase-2 CSS must keep to this, which means the original's `'Maison Neue', 'Apparel It'` declarations
  become `var(--font-body)` / `var(--font-accent)`.

## Verification (`node scripts/font-check.mjs`)

Results: `reference/font-check.json`. Screenshot: `reference/font-check.png`, local on the left and live on the right.

| Face | Local | Live |
|---|---|---|
| Maison Neue 400 | loaded, renders | loaded, renders |
| Maison Neue 500 | loaded, renders | loaded, renders |
| Maison Neue 600 | loaded, renders | loaded, renders |
| Maison Neue bold | loaded, renders | loaded, renders |
| Apparel It | loaded, renders | loaded, renders |

"Renders" means the canvas text width differs from both a monospace and a serif fallback stack, so the real
face is drawn and nothing falls back. The glyphs in the screenshot are identical. The only difference is
where the services headline wraps (live has `max-width: 60rem`), which is layout, not font.

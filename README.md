# Karthik.dev — Java Full Stack Developer Portfolio

A single-page, dark-teal portfolio for a Java Full Stack Developer. Built with hand-written HTML, CSS and vanilla JavaScript — **no framework, no build step, no external requests**. Fonts, icons, project illustrations, the hero character and the résumé PDF all live in this folder, so the site works offline as well as on any static host.

![Accent](https://img.shields.io/badge/accent-%2335C6AE-35C6AE) ![No dependencies](https://img.shields.io/badge/dependencies-0-35C6AE)

---

## Quick start

**Option 1 — just open it:** double-click `index.html`. Everything works from `file://`.

**Option 2 — local server (recommended for testing the clipboard button and clean URLs):**

```powershell
# from the project folder
python -m http.server 5500
# then visit http://localhost:5500
```

Deploy by uploading this folder to GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any static web host. There is nothing to build.

---

## What's inside

| Section | Highlights |
| --- | --- |
| **Navbar** | Fixed header that turns translucent/blurred on scroll, teal underline on the active link (scroll-spy), appearance settings popover, animated mobile menu. |
| **Hero** | Three-column layout: *Latest Project* card + animated stat counters (`25+`, `30+`) · original 3D-style developer character floating inside layered animated teal frames · badge, two-line headline with hand-drawn underline swash, intro, interactive skill-tab showcase with animated bars, and magnetic CTAs. |
| **About** | Bio, quick facts, availability pulse, and a syntax-highlighted `Developer.java` code window. |
| **Experience** | Glowing timeline with three roles, education card, and résumé call-to-action card. |
| **Skills** | Four discipline cards, tech chips, and an infinite technology marquee (pauses on hover). |
| **Portfolio** | Six projects with hand-drawn SVG UI previews, category filters (All / Full Stack / Backend / Frontend) with live status text, and 3D tilt + glare on pointer hover. |
| **Services** | Six service cards, each linking to the contact section. |
| **Contact** | Email (with copy-to-clipboard), phone, location, availability, socials, and a validated contact form that composes a pre-filled email. |
| **Footer** | Brand blurb, navigation, services, contact details, dynamic copyright year, and back-to-top controls. |

### Interactions & extra touches

- **Appearance popover** (gear icon, top right): four accent colours — Teal (default), Sky, Amber, Violet — plus switches for *Ambient effects* and *Custom cursor*. Preferences persist in `localStorage` (`portfolio-accent`, `portfolio-fx`, `portfolio-cursor`).
- **Ambient background:** particle constellation canvas, faint glowing grid with mouse parallax, drifting teal orbs, pointer-following glow, and film-grain noise — all low contrast and pointer-transparent.
- **Custom cursor** on mouse/trackpad devices: teal dot with a lagging ring that expands over links/buttons and becomes an I-beam over text fields. The real cursor is hidden only while the custom one is active.
- **Magnetic buttons:** `[data-magnetic]` CTAs lean gently toward the pointer.
- **Scroll reveals:** sections fade/slide in with optional `--delay` stagger; stat numbers count up when they enter the viewport.
- **Scroll progress bar** across the top and a floating back-to-top button after 640 px.
- **Skill showcase** gently auto-cycles Backend → Frontend → Data & Cloud every ~4.8 s while visible, pauses on hover/focus, and stops cycling permanently once the visitor picks a tab.

---

## Project structure

```
port/
├─ index.html                  # All markup, inline SVG icon sprite and project artwork
├─ css/
│  └─ styles.css               # Design tokens, components, sections, responsive + motion rules
├─ js/
│  └─ main.js                  # All interactions (no dependencies)
├─ assets/
│  ├─ character.svg            # Original 3D-style developer illustration (replaceable)
│  ├─ favicon.svg              # Teal hex/code favicon
│  ├─ resume.pdf               # One-page A4 résumé linked from the site
│  ├─ resume.html              # Print-ready source used to generate resume.pdf
│  └─ fonts/
│     ├─ fonts.css             # Self-hosted @font-face rules (latin subsets)
│     ├─ poppins-{400,500,600,700}.woff2
│     └─ jetbrains-mono-{400,500,600}.woff2
└─ README.md
```

---

## Customizing

All content is plain HTML — search for the text you want to change in `index.html`.

### 1. Name, role, bio and contact details

The placeholder identity used throughout is **Karthik — Java Full Stack Developer** (`hello@karthik.dev`, `+91 98765 43210`, Bengaluru, India). Replace it in these spots:

| What | Where |
| --- | --- |
| Brand name / logo text | `.logo__text` in the navbar and footer (`Karthik<span class="logo__dot">.dev</span>`) |
| `<title>`, meta description, Open Graph tags | `<head>` of `index.html` |
| Hero badge, headline, intro | `.hero__right` in `index.html` |
| About paragraphs and facts | `#about .about-copy` (also update the Java code window if you like) |
| Experience, education | `#experience .timeline`, `.experience-side` |
| Stats | `data-count="25" data-suffix="+"` and `data-count="30"` on the hero stat spans |
| Email / phone / location | Contact cards, footer, and the `mailto:` address in `js/main.js` (contact form submit handler) |
| Social links | Search for `github.com`, `linkedin.com`, `x.com` and replace the `href`s |
| Project demo/source links | Each `.project-card__links` block — currently `https://example.com/<project>` and `https://github.com/` placeholders |
| Form validation message | `js/main.js` → the `mailto:` line in the contact form section (`hello@karthik.dev`) |

> **Before publishing:** the demo links (`example.com/...`), GitHub/LinkedIn/X profile URLs, phone number and email address are placeholders. Point them at your real profiles or remove the buttons.

### 2. Hero character illustration

`assets/character.svg` is an original vector illustration created for this project (it is *not* a stock photo). To use your own render:

- Keep the transparent PNG/JPG/SVG roughly portrait (the original viewBox is `480 × 560`), with the figure centered.
- Place it at `assets/character.png` and change the `<img class="character" src="assets/character.svg" …>` line in the hero. Alternatively overwrite `assets/character.svg` directly.
- The character floats, gets a parallax offset and a soft bottom shadow automatically. If your image has a visible floor, you can hide `.hero__floor` in CSS.

### 3. Résumé PDF

`assets/resume.pdf` is a single-page A4 document generated from `assets/resume.html`. To update it:

1. Edit the text in `assets/resume.html` (it uses the same self-hosted fonts and a print-safe light layout).
2. Open it in a browser and **Print → Save as PDF** (A4, margins: none, background graphics: on), **or** regenerate from the command line:

   ```powershell
   & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu `
     --no-pdf-header-footer --user-data-dir="$env:TEMP\resume-prof" `
     --print-to-pdf="C:\Users\karth\OneDrive\Desktop\port\assets\resume.pdf" `
     "file:///C:/Users/karth/OneDrive/Desktop/port/assets/resume.html"
   ```

3. Both résumé download buttons already point to `assets/resume.pdf` and suggest the filename `Karthik-Java-Full-Stack-Developer-Resume.pdf` via `download="…"` — update that attribute if you rename yourself.

### 4. Projects, services and skills

- **Project card:** copy any `<article class="project-card reveal" data-cat="fullstack" data-tilt>…</article>` block. `data-cat` must be one of `fullstack`, `backend`, `frontend` (the filter chips and their counts are plain HTML in `.filters` — update the counts if you add/remove cards). Each card has an inline `<svg class="art">` mockup built with the helper classes below, so you can draw a new preview or replace the `<svg>` with an `<img>`.
- **SVG art helper classes** (colours follow the active accent): `a-panel`, `a-fill`, `a-teal-t`, `a-teal-s`, `a-soft`, `a-mid`, `a-amber`, `a-white`, `a-dim`/`art-dim`, `a-ink`/`a-ink-s`.
- **Skill cards / marquee:** the four cards in `#skills .skills-grid` and the duplicated list inside `.marquee__track` (keep both halves identical for a seamless loop).
- **Skill showcase tabs:** in the hero, each `.skill-pane` has two `.skill-row`s. Set the percentage text and `aria-valuenow` and the bar's `style="--val:95%"` together.

### 5. Colours and theming

Design tokens live at the top of `css/styles.css`:

```css
:root {
  --bg: #090B0B;          /* page background        */
  --card: #0E1514;        /* charcoal card surface  */
  --text: #E9F2F0;
  --muted: #9BACAA;
  --accent: #35C6AE;      /* default teal           */
  --accent-rgb: 53, 198, 174;
  --accent-2: #7FECDC;
  --accent-ink: #04201B;  /* dark text on accent    */
}
```

Change `--accent`, `--accent-rgb`, `--accent-2` and `--accent-ink` together, or add a new `html[data-accent="yourname"] { … }` rule with matching `.swatch` button in the settings popover (`data-accent="yourname"`, `style="--sw:#RRGGBB"`) and allow it in the tiny head script and the swatch whitelist in `js/main.js`.

---

## Accessibility & performance

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), one `h1`, ordered heading levels, skip-to-content link.
- Keyboard-friendly: visible focus rings, focusable skip link, settings popover closes on **Esc**, swatches behave as a roving radio group (arrow keys, Home/End), mobile menu moves focus to the first link, closes on **Esc**/link click/outside use, and skill tabs support arrow keys and `aria-selected`.
- **Reduced motion:** `prefers-reduced-motion: reduce` disables reveals, floating/parallax/cursor effects, counters and marquee motion; content is shown immediately and progress bars are filled statically.
- **Ambient effects** and **custom cursor** can also be switched off at any time from the settings popover.
- Touch/coarse pointers never receive the custom cursor or tilt/magnetic handlers; the hero's canvas loop pauses when the tab is hidden.
- No external fonts, scripts, trackers or images: only local files. Fonts are subset to latin and declared with `font-display: swap`.

The custom cursor and tilt/magnetic effects require a hover-capable fine pointer; the hero headline sizing uses CSS container query units with a `vw`-based fallback for older browsers.

---

## Browser support

Current Chrome, Edge, Firefox and Safari (desktop, tablet and phone). `backdrop-filter`, container query units, `svh` units and `:focus-visible` degrade gracefully on older engines.

---

## Credits

- **Fonts:** [Poppins](https://fonts.google.com/specimen/Poppins) (Indian Type Foundry) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (JetBrains) — both SIL Open Font License 1.1, self-hosted in `assets/fonts/`.
- **Icons, character and project artwork:** hand-authored inline SVGs created for this portfolio.
- The design follows the supplied dark-teal "Folior"-style hero reference. The Folior name, logo and 3D character are not used; the illustration here is original.

Content on this page (names, companies, metrics, projects, contact info) is placeholder sample copy — replace it with your own before going live.

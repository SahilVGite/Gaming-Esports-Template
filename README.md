# VOIDLINE: Gaming & Esports Template

A four-page animated esports site built with React, Vite, Tailwind CSS v4, GSAP and Three.js.
The brand, games, players and artwork are all fictional placeholders.

## Getting started

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

| Command           | Description                  |
| ----------------- | ---------------------------- |
| `npm run dev`     | Start the development server |
| `npm run build`   | Build for production         |
| `npm run preview` | Preview the production build |
| `npm run lint`    | Lint the code with Oxlint    |

## Pages

| Page      | Highlights                                                                                                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `/`       | Scroll-morphing 3D particle hero, video seen through text, horizontal games rail, scroll-lit manifesto, stat dials, card stack |
| `/games`  | Image-filled headline, 3D carousel (scroll and drag), WebGL ripple hover, exploding 3D controller                             |
| `/roster` | Portrait accordion, pinned player spotlight, holographic flip cards with animated filtering                                   |
| `/arena`  | Draggable 3D trophy, countdown, self-drawing bracket, season path, registration form                                          |

Site-wide: loading screen, page transitions, smooth scrolling, custom cursor, magnetic buttons,
velocity-reactive marquees, and support for the "reduce motion" system setting.

## Folder guide

```
src/
  data/content.js   all text, players, games, dates, bracket
  components/       shared UI (nav, footer, loader, transitions, cursor, ...)
  sections/<page>/  one file per page section
  pages/            assembles the sections
  three/            3D scenes (plain three.js)
  hooks/            useIntro (entrance), useReveals (scroll reveals)
  lib/              GSAP plugin setup, smooth scroll, helpers
public/
  art/              artwork (.webp)
  media/            looping showreel
```

## Making it yours

- **Text and data:** edit `src/data/content.js`. Some headlines live directly in the section files.
- **Images:** replace the files in `public/art/`, keeping the same names.
- **Video:** replace `public/media/reel.mp4` (and `reel-poster.webp`).
- **Colours and fonts:** the `@theme` block in `src/index.css`. The 3D scenes and some effects
  use their own hex values, so search for those too.
- **Scroll reveals:** add `data-split`, `data-fade`, `data-clip` or `data-parallax="20"` to an element.
- **Countdown:** `majorDate` in `content.js`. Update the date shown in `TrophyHero.jsx` to match.

## Before going live

- The registration form is a front-end demo and sends nothing. Wire up `submit` in
  `src/sections/arena/Register.jsx`.
- Replace the placeholder email in `content.js`.
- This is a single-page app, so the host must serve `index.html` for unknown paths
  (otherwise refreshing `/games` gives a 404). On GitHub Pages, also set `base: '/<repo-name>/'`
  in `vite.config.js` and publish a copy of `index.html` as `404.html`.

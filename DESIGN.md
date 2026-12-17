# Incro design system

Binding for every change to `public/index.html`. Distilled from two open-source design skills, Impeccable (pbakaus/impeccable, `craft-floor.md`, `bolder.md`, `delight.md`, `colorize.md`) and Hallmark (nutlope/hallmark, `SKILL.md` Floor, `gates.md`, `fonts.md`, `genres/playful.md`), plus the owner's brief.

## Brief

- Incro is a bluffing party game: one projector or TV, everyone plays on their phone.
- Look and feel: **night poster / game show**. Loud, saturated, chunky, fast. Energy of Kahoot, but **its own world**: no purple, no Kahoot shapes (triangle, diamond, circle, square), no Kahoot copy.
- Use scene decides the theme: a dimmed room with a projector, phones in hand at night. So the canvas is **dark**, not cream or white.
- Brand: the spiky Incro logo always sits on its **red square**, like the original app icon. Incro red is the brand signal.

## World

| Role | Token | Value |
| --- | --- | --- |
| Canvas | `--canvas`, `--canvas-deep` | warm near-black (a hint of red-brown), solid, never a gradient |
| Raised surface | `--surface`, `--surface-2` | lighter warm greys from the same hue |
| Text | `--ink` / `--ink-2` / `--ink-3` | warm off-white / secondary tints from the same hue, never cold grey |
| Brand signal and primary action | `--signal` | Incro red, `--signal-deep` for the pressable bottom edge |
| Answer tiles | `--a0` to `--a5` | Incro red, neon lime, electric blue, hot pink, orange, aqua; each with its text colour `--aNt` (dark text on light tiles) and a **letter badge** (A, B, C...) so colour is never the only code |
| Highlight / winner / double points | `--good` | neon lime |
| Truth at the reveal | `--paper` | the true answer turns into a white "spotlight" tile with a lime edge; all others go dark |

Type: **League Spartan** (display, 700 to 800) and **Figtree** (body, 400 to 700). Two families, no more. Body 16px or larger. Numbers tabular.

Shape: the signature is the **cut corner** (from the spiky logo): answer tiles, buttons, the countdown, the podium and the logo square have one or two corners cut at 45 degrees (`clip-path`). Cards and panels stay softly rounded; chips are pills. Buttons and tiles carry a solid darker bottom edge (inset, survives the clip) and press in on `:active`.

## Hard rules (never break)

1. Every colour and font goes through a `:root` token. No colour literals in rules or inline styles (player avatar colours come from the `--p0` to `--p11` tokens).
2. No eyebrow: no small label above a heading announcing it. No tracked capitals for labels, tags, nav or captions; labels are the body face, a step smaller, sentence case.
3. No middle-dot meta strings (`A · B · C`), no arrows glued to button or link text (`Start →`).
4. No purple-to-blue (or any) gradient backgrounds or gradient text; no glow halos; no glassmorphism; no card inside a card; no emoji as icons (authored SVG shapes only).
5. Contrast: body text 4.5:1, large text and icons 3:1. Text on amber tiles is dark.
6. Every interactive element has an instant `:focus-visible` ring; buttons have hover, active and disabled states.
7. `transition` lists properties (never `all`); animate `transform` and `opacity` only; every animation has a `prefers-reduced-motion: reduce` fallback.
8. `overflow-x: clip` on `html` and `body`; no `100vw`; no horizontal scroll from 320 to 1920px.
9. Never invent facts, numbers or testimonials in copy. Copy is short, specific, in the product's own words.
10. Copy denylist: seamless, robust, empower, elevate, unlock, effortless, next-generation, world-class.

## Motion

One authored moment per screen, not scattered effects:
- **Reveal:** wrong answers dim, the truth tile grows and gets a check mark, then authors and points slide in.
- **Final:** the staged podium, drumroll, confetti (already built).
- **Lobby:** player name pills pop in as they join.
Ease-out, short. Bounce only on the primary action and the winner moment.

## Before shipping a visual change

- Screenshot projector (1600x900) and phone (390x800) for home, lobby, write, guess, reveal, final.
- Check the hard rules above against the screenshots and the CSS.

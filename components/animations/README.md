# Animations (public site only - never on /admin)

| Component | Source repo | Used in |
|---|---|---|
| `page-transition.tsx` | Hank-D-Tank/Shader-Transition | every internal link via `TransitionLink` |
| `paper-reveal.tsx` (+ `paper-reveal-shaders.ts`) | Animmaster/Driftime-Paper-Reveal- | home → "A note from our pastor" |
| `orbit-cards.tsx` | Animmaster/ORBITS-CARDS | home → "Life at FBC Ojodu" gallery |

All three respect `prefers-reduced-motion` and fall back gracefully without WebGL.
Originals are in `_reference/`.

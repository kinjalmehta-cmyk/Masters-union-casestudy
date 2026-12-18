# Masters' Union × Salesken — scroll-driven case study

A static, scroll-animated rebuild of the Salesken case-study page, built from the Figma design.
The layout, mockups, colours and typography follow Figma; the motion is GSAP + ScrollTrigger.

- `index.html`: the page (styles inline)
- `assets/`: optimised WebP images and SVG masks
- `fonts/`: web fonts (free stand-ins for the trial/licensed Figma fonts)
- `js/`: GSAP, ScrollTrigger and the scroll choreography (`app.js`)

No build step is needed: serve the folder as-is (GitHub Pages from `main`, root).
Visitors with "reduce motion" enabled get the final layout with no animation.

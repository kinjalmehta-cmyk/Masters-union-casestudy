# Masters' Union × Salesken — animated case study

A static rebuild of the Salesken case-study page from the Figma design ("Case-studies/salesken V4").
Layout, mockups, colours and typography follow Figma; the motion is GSAP (no scroll scrubbing).

Every animation starts when its section enters the viewport and then plays on its own clock:
entrances play once, and the tile ring and website marquee rows loop seamlessly (paused offscreen).

- `index.html`: the page (styles inline)
- `assets/`: optimised WebP images and SVG masks
- `fonts/`: web fonts (free stand-ins for the trial/licensed Figma fonts)
- `js/`: GSAP and the section animations (`app.js`)

No build step is needed: serve the folder as-is (Vercel or GitHub Pages, root directory).
Visitors with "reduce motion" enabled see the design exactly as drawn, with no animation.

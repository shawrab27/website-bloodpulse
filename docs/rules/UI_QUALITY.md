# UI quality: AI slop, pixel errors, layout warp, UX

## AI slop (forbidden)
- Blobs, bokeh, random circles/rings, text glow, lavender/blue hero gradients, clip-art.
- Small eyebrow label above H1.
- Lorem ipsum, invented stats, fake names, filler or marketing lines nobody asked for.
- Every section looking like the same 3-card grid; emoji bullets; centered long paragraphs.
- Unrequested features, buttons or sections.
Exception: the PulseAI box border glows with a red gradient on every page and theme.

## Design drift (keep one design)
- Reuse shared components and variables. Never restyle a shared part inside one page.
- Before making a component, search for an existing one.
- Change only what the task asks; list any other visible change you noticed.

## Pixel and layout
- Spacing steps only: 4, 8, 12, 16, 24, 32, 48, 64.
- Same top-bar-to-H1 gap on every page.
- box-sizing border-box; images have width, height or aspect-ratio; no stretched images.
- No horizontal scroll at any width. Flex/grid children get min-width: 0.
- Long Bangla or English text wraps; never clip with overflow hidden to hide a bug.
- Cards in one row share height. No overlap between floating button and content.
- No absolute positioning for page layout. Use dvh with care on phones.
- Check browser zoom 90, 100, 125, 150.

## UX
- One primary action per screen. "I Need Blood" is reachable in one tap, no delay.
- Every data view has loading, empty, error, offline and success states.
- Errors say what happened and what to do; keep what the user typed.
- Buttons must all work. No dead links.

## Accessibility
- Contrast 4.5:1 text, 3:1 large text and controls.
- Keyboard reachable, visible focus, correct heading order, labels on inputs, alt text.
- Color is never the only signal. Modals trap focus and close on Esc.

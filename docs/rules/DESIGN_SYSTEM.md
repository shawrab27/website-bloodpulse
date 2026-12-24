# Design system
Order: locked rules > approved frame in docs/design-ref/ (view, phone, dark theme, bangla) > this file (layout sizes) > docs/DESIGN.md (brand, story stage).
Reuse tokens in src/styles/tokens.css; add missing ones there, do not create a second token file.
Story stage rules (1920x1080) stay as in docs/DESIGN.md; sizes below are for normal pages.

## Colors (define as CSS variables only; no raw hex in components)
bg #FFF8F7 | primary #C30121 | deep red #8E0016 | maroon #4A1A22 | grey #B5B0AE
heading #1F1A1A | body #4A4343 or darker | info/success soft blue #6FA8FF (no green)
H1 gradient (H1 only): light #7A0C20 to #C4001D; dark #FFFFFF to #FFB3BD; contrast 4.5:1.
Where the app color pattern in docs/DESIGN.md differs, report it before choosing.

Home slogan: two lines, "You give today," / "They live today", with a clearly visible gradient as in the approved frame. TopBar must match the master frame "topvar refferance".

## Desktop (design frame 1440)
content max 1200 | section gap 64 | card gap 24
H1 64 | H2 36 | card title 24 | body 18 | secondary min 16 | button 18 semibold
H1 line-height: 1.1 EN, 1.3 BN (no clipping)
Hero height: tool/form page 200-240, feature page about 420.

## Phone (design frame 390; must also pass 360)
side padding 16 | section gap 32 | card gap 12
H1 32 (Home H1 40, two lines at 360 and 390) | H2 24 | card title 20 | body 16 | secondary min 14 | button 16
tap target min 44x44 (TopBar controls 44x44; primary CTA min 48px height) | input text min 16
TopBar: 56px height, 16px radius, keeps EN/বাং label.

## Breakpoints to test
1920, 1366, 1280, 1024, 768, 390, 360

## Units
Type and spacing in rem (16px = 1rem). Text size setting 90-130% must not break layout. No fixed heights on text containers. H1 may use clamp().

## Shell (shared components, never copied per page)
- TopBar, hero, page content, and footer share one container (`max-width: 1200px` / `75rem`), with identical left and right edges at every width.
- One fixed gap from TopBar to H1 (`--topbar-to-h1-gap`); all pages get it from `PageShell`/`PageHero`, never page CSS.
TopBar: official logo + wordmark, pill tabs with icons (Blood, Near You, Health, Stories; active = filled red), globe, theme, red profile circle. Profile sign-in is hidden or "Coming soon" in Release 1.
Sub page: back button + breadcrumb. Footer: one component, includes Get the app + Open web app.
Phone: bottom bar with the 4 tabs.
Shared: PageShell, PageHero, Button, Card, Modal, Field.

## Themes and language
Light and dark through variables. English and Bangla through one strings file; no hard-coded text.
Fonts: Anek Latin (heading, body), matching design-ref code.html; if a frame differs, ask. Bangla: Anek Bangla (self-hosted), letter-spacing 0. Bengali numerals for counts and dates; Latin for phone numbers and blood groups.
No emoji as icons. Use the app's icon set.

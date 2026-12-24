# BloodPulse Animations (approved list; phone and desktop both)
Read with docs/rules/ANIMATION.md. If something is not listed, do not invent it; ask.

## Order (so animation never causes chaos)
1. Build and get the static page approved first.
2. Add shared motion tokens (src/styles/tokens.css) and one shared motion module.
3. Add one animation at a time, test, then the next. One main moving thing on screen at a time.

## Global
| ID | Where | Behaviour |
|---|---|---|
| G1 | Action buttons (not Login) | heartbeat loader while waiting |
| G2 | Every button | goes down and up. "I need blood": only this, no hold, no undo |
| G3 | Arrow buttons | arrow slides across in its direction, then navigate |
| G4 | Main menu / top bar | liquid pill flows from old item to new, same pill shape |
| G5 | In-page tab rows | pulse-shaped red underline travels to the active tab |
| G6 | Background | very light red smoke; off on form, report, map pages |
| G7 | Dropdowns | glassmorphism |
| G8 | Theme toggle | new theme spreads fast from the button |
| G9 | Uploads, form sending | progress 0-100 then tick; cancel to pick again |
| G10 | Normal submit | bottom glass bar, draining line 4-5 s, Undo stops the submit |
| G11 | Done / Confirm / Details | right-to-left red fill; white button fills red |
| G12 | Search | one small icon with reserved space, expands to full bar |
| G13 | Numbers | count-up only, no glitch |
| G14 | Steps | completed step ticks, next number rises |
| G15 | Nav icons | drop hovers; 1 then 2 people; 3 rectangles in turn; person rises in circle |

## Also approved
Toggle squash | Hold to confirm (serious actions only) | skeleton while page loads | profile menu pops from its button with blurred page |
blood-drop progress for percentages (tilts as it fills) | liquid fill on donor card (select only, no request) | selected donor flies to Request with a count |
feature card expands, then "Opening app / web" | chapter progress 1-4 glows | quiz swipe (right true, left false) and swipe-remove notification |
copy tick | instant field tick | send -> progress -> tick | scroll reveal | magnetic button only where finding it helps | staggered cascade |
success color soft blue (never green) | account delete: Hold and Undo | low report value glows 2-3 times then stops.

## Pages
- Home: intro (drop becomes logo), first visit only, 1-2 s, tap to skip. Butterfly arrives; hero images animate.
- Donor choice: whole card clickable, liquid red fill, type icons animate.
- Donor form: camera sheet, name tick, live email check, password strength, confirm match, calendar, logo loader on create.
- Thalassemia: title rises, drop 0.1 s later, donors orbit patient, verified step turns red.
- Dengue: amber drop falls, dots and side circles rotate, eligibility tick.
- PulseAI: logo heartbeat, send arrow flies up-right, heartbeat while answering.
- Poster: change background, move and add elements.
- Family shield: ringing before call. Ambulance: ambulance moves on Details.
- Map: map pops, clicked area zooms and shows donor count.
- Near You: request cards fill like a level; Request All asks confirm then spreads as a network; Donate now white drop; city icons appear one by one.
- Health: active icon is liquid red pill; upload bar; risk soft red alert 1-2 s; ready ring from 3 checks; task-complete animation.
- Play: games appear from top; video opens full page.
- Footer: words slide in and settle. Partner strips move in opposite directions. Butterfly lands on footer logo.
- Login (Release 2): logo "lub-dub" in centre; success flies to top-left (0.5-0.6 s); wrong password shakes; after 8 s "Still signing you in"; no other loader.
- 404 only: red blood drop with hands and feet runs on a heartbeat line and jumps; endless.

## Butterfly story
Scroll-driven, wings always flap slowly, no hard cuts, no lag. Story on the right. No rings or circles.
OPEN (ask before coding): earlier rule "no text in story scenes" vs later wish for more engaging text.

## Safety rules
Transform and opacity only. prefers-reduced-motion: fade only, no flight or loop. Pause off screen; kill ScrollTriggers and timers.
Never delay an emergency action. Release 2 items are not built in Release 1.

/**
 * Layered inline SVG + time-based rAF animation for the R02 Normal donor hero.
 * Layers: arm, fingers, ball, needle, tube, blood-in-tube, bag, nozzle, liquid, stream, drop, label.
 *
 * Corrections implemented:
 *   1. Arm extends smoothly upward behind the floating TopBar (no white cap, never floats).
 *   2. Tube connects visibly into the left inlet port; short internal nozzle emits blood in order:
 *      port turns red -> thin stream from nozzle -> falls to bottom -> ripple -> level rises.
 *      Stream bottom always terminates exactly on the liquid surface; drops start at nozzle tip.
 *   3. Slow believable filling: ~25 s after reaching the port to climb from 0% to 65%, tied to
 *      gentle rhythmic squeezes with stream surges; then calm loop (1 drop / 3.6 s) up to 80% cap.
 *
 * Performance: transform/opacity only (+ stroke-dashoffset on tube & clip-path translate on liquid).
 * Zero animated blur/filters. Pauses off-screen / tab hidden. Reload always starts from empty.
 */

const PHASE1_IDLE_END = 0.40;
const SQUEEZE_DUR = 0.70;
const INITIAL_SQUEEZE_COUNT = 3;
const FLOW_START = 0.55;
const FLOW_END = 3.60; // Blood arrives at left inlet port at 3.60 s
const PORT_FILL_END = 3.90; // Port & nozzle fill red
const STREAM_DROP_END = 4.35; // First thin stream reaches empty bag bottom
const FILL_START = 4.35; // Liquid begins rising right after first stream hits bottom
const FILL_DURATION = 24.25; // ~25 s total from port arrival (3.60 s -> 28.60 s)
const FILL_END = FILL_START + FILL_DURATION; // 28.60 s
const FILL_SQUEEZE_PERIOD = 2.40; // Gentle rhythmic pump every 2.4 s during fill
const LOOP_PERIOD = 3.60; // Endless calm drop loop period

const TARGET_PHASE1_LEVEL = 0.65;
const MAX_LOOP_LEVEL = 0.80;
const LEVEL_STEP_PER_DROP = 0.015;

// Single unbroken tube path from blue IV hub through 2 heart loops directly into top of left bag inlet port
const TUBE_PATH_D =
  'M662 114 C656 128, 650 144, 646 160 C642 176, 637 188, 634 200 ' +
  'C629 218, 624 238, 623 250 C622 262, 636 262, 646 246 L676 196 ' +
  'C684 182, 696 208, 706 220 C726 242, 774 198, 808 154 ' +
  'C832 122, 828 92, 804 88 C788 85, 779 102, 777 111 ' +
  'C771 95, 756 90, 744 100 C726 114, 742 164, 778 208 ' +
  'C810 248, 870 260, 910 234 C938 216, 936 176, 912 170 ' +
  'C899 167, 892 178, 890 185 C885 174, 872 172, 864 182 ' +
  'C852 196, 872 226, 910 226 C948 226, 962 192, 964 140 ' +
  'C966 84, 998 48, 1028 54 C1046 58, 1056 72, 1058.5 96';

// Bag-local coordinates inside <g id="blood-bag" transform="translate(1026, 92) rotate(-6)">
// Pouch interior clip rect: x=13, y=26, width=102, height=138 => bottom at y=164
const NOZZLE_X = 31.5;
const NOZZLE_TIP_Y = 40;
const POUCH_BOTTOM_Y = 164;
const STREAM_BASE_HEIGHT = POUCH_BOTTOM_Y - NOZZLE_TIP_Y; // 124
const LIQUID_CREST_OFFSET = 46; // Wave crest y in data-liquid="level" local space
const LIQUID_FULL_TRAVEL = 128; // At level=0, wave trough (40+128=168) sits cleanly below y=164

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t) {
  const k = 1 - clamp01(t);
  return 1 - k * k * k;
}

function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Natural hand-squeeze envelope in [0, 1] with subtle anticipation and organic settle.
 */
function squeezeEnvelope(u) {
  if (u <= 0 || u >= 1) return 0;
  if (u < 0.12) return -0.06 * Math.sin((u / 0.12) * Math.PI);
  if (u < 0.44) return easeOutCubic((u - 0.12) / 0.32);
  if (u < 0.54) return 1 - 0.04 * ((u - 0.44) / 0.10);
  return 0.96 * (1 - easeInOutCubic((u - 0.54) / 0.46));
}

/**
 * Smooth monotonic blood-front progress [0, 1] from needle to left inlet port.
 */
function flowProgress(t) {
  if (t <= FLOW_START) return 0;
  if (t >= FLOW_END) return 1;
  const u = (t - FLOW_START) / (FLOW_END - FLOW_START);
  const base = easeInOutCubic(u);
  const wave = 0.015 * Math.sin(u * Math.PI * 6) * Math.min(1, u * 4) * Math.min(1, (1 - u) * 4);
  return clamp01(base + wave);
}

/**
 * Monotonic filling curve [0, 1] over FILL_DURATION tied gently to rhythmic squeezes.
 * Each squeeze adds a small smooth surge; level never drops.
 */
function fillProgressWithSurges(u) {
  const cycles = FILL_DURATION / FILL_SQUEEZE_PERIOD;
  // Slightly steeper base rise plus smooth monotonic pulse integral: u - k * sin(2*pi*cycles*u)
  const clamped = clamp01(u);
  const k = 0.009; // small guaranteed-monotonic surge (2*pi*cycles*k < 1)
  return clamp01(clamped - k * Math.sin(2 * Math.PI * cycles * clamped));
}

/**
 * Build the layered inline SVG markup matching the Stitch Normal donor art.
 * Arm extends straight up along the forearm angle to y=-240 so it is always hidden behind the TopBar.
 */
export function buildDonorHeroSvgMarkup(logoUrl) {
  return `
    <svg class="bp-r02-hero__svg" viewBox="0 0 1280 330" preserveAspectRatio="xMidYMid meet" aria-hidden="true" role="presentation" style="overflow: visible;">
      <defs>
        <linearGradient id="ndArmSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FAD4B8"></stop>
          <stop offset="55%" stop-color="#F1B58E"></stop>
          <stop offset="100%" stop-color="#DD9568"></stop>
        </linearGradient>
        <linearGradient id="ndArmShade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#E7A278"></stop>
          <stop offset="100%" stop-color="#C77B50"></stop>
        </linearGradient>
        <linearGradient id="ndPalmCrease" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C6784C" stop-opacity="0.45"></stop>
          <stop offset="100%" stop-color="#B86B41" stop-opacity="0.18"></stop>
        </linearGradient>
        <linearGradient id="ndSkinHighlight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFE4CE" stop-opacity="0.55"></stop>
          <stop offset="100%" stop-color="#F7C29F" stop-opacity="0"></stop>
        </linearGradient>
        <linearGradient id="ndBallGrad" x1="0.18" y1="0.08" x2="0.82" y2="0.95">
          <stop offset="0%" stop-color="#E8243F"></stop>
          <stop offset="52%" stop-color="#BD001C"></stop>
          <stop offset="100%" stop-color="#6F091B"></stop>
        </linearGradient>
        <linearGradient id="ndLiquidGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#6A0819"></stop>
          <stop offset="20%" stop-color="#B1001A"></stop>
          <stop offset="50%" stop-color="#D7142F"></stop>
          <stop offset="80%" stop-color="#A80018"></stop>
          <stop offset="100%" stop-color="#660718"></stop>
        </linearGradient>
        <linearGradient id="ndLiquidVert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E31D38" stop-opacity="0.32"></stop>
          <stop offset="45%" stop-color="#9A0018" stop-opacity="0.08"></stop>
          <stop offset="100%" stop-color="#4A0410" stop-opacity="0.42"></stop>
        </linearGradient>
        <linearGradient id="ndBagPouch" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"></stop>
          <stop offset="100%" stop-color="#E2E8F0" stop-opacity="0.84"></stop>
        </linearGradient>
        <linearGradient id="ndTubeEmpty" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E2E8F0" stop-opacity="0.85"></stop>
          <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.7"></stop>
        </linearGradient>
        <linearGradient id="ndStreamGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#7A0C20"></stop>
          <stop offset="45%" stop-color="#D91632"></stop>
          <stop offset="100%" stop-color="#7A0C20"></stop>
        </linearGradient>
        <linearGradient id="ndFadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style="stop-color: var(--bg); stop-opacity: 0"></stop>
          <stop offset="72%" style="stop-color: var(--bg); stop-opacity: 0.55"></stop>
          <stop offset="100%" style="stop-color: var(--bg); stop-opacity: 1"></stop>
        </linearGradient>
        <clipPath id="nd-bag-blood-clip">
          <rect x="13" y="26" width="102" height="138" rx="14"></rect>
        </clipPath>
      </defs>

      <!-- Soft grounded blush aura & contact shadows (hand shadow directly under cupped palm) -->
      <ellipse cx="1095" cy="194" rx="108" ry="96" fill="#C30121" opacity="0.08"></ellipse>
      <ellipse cx="865" cy="200" rx="135" ry="78" fill="#C30121" opacity="0.05"></ellipse>
      <ellipse cx="590" cy="240" rx="46" ry="9" fill="#7A0C20" opacity="0.11"></ellipse>
      <ellipse cx="835" cy="264" rx="106" ry="11" fill="#7A0C20" opacity="0.07"></ellipse>
      <ellipse cx="1100" cy="280" rx="62" ry="12" fill="#66081F" opacity="0.10"></ellipse>

      <!-- LAYER: arm (continuous anatomical tapered forearm: wider elbow top -> smooth narrow wrist -> cupped palm) -->
      <g data-layer="arm" id="donor-arm-base">
        <path
          d="M742 -96
             C716 -46, 686 18, 650 92
             C636 121, 628 144, 617 156
             C608 164, 594 164, 581 164
             C566 164, 554 176, 552 193
             C550 212, 560 227, 577 232
             C594 236, 613 231, 625 216
             C636 203, 641 187, 649 169
             C659 148, 673 122, 690 92
             C724 32, 762 -30, 796 -68
             Z"
          fill="url(#ndArmSkin)"
          stroke="#C87E55"
          stroke-width="1.35"
          stroke-linejoin="round"
        ></path>
        <!-- Soft anatomical forearm light ridge (inner elbow highlight) -->
        <path
          d="M752 -72 C718 -10, 682 58, 644 134"
          fill="none"
          stroke="url(#ndSkinHighlight)"
          stroke-width="10"
          stroke-linecap="round"
        ></path>
        <!-- Subtle inner forearm muscle contour & vein shadow -->
        <path
          d="M768 -48 C734 10, 698 76, 656 150"
          fill="none"
          stroke="url(#ndArmShade)"
          stroke-width="2"
          stroke-linecap="round"
          opacity="0.38"
        ></path>
        <!-- Soft palm hollow shading behind heart ball -->
        <path
          d="M562 194 C562 214, 578 227, 598 225 C616 223, 628 208, 629 190 C620 202, 606 211, 588 210 C576 209, 567 203, 562 194 Z"
          fill="url(#ndPalmCrease)"
        ></path>
        <!-- Subtle wrist & palm crease lines -->
        <path d="M618 164 Q628 169 637 177" fill="none" stroke="#C1754A" stroke-width="1.15" stroke-linecap="round" opacity="0.35"></path>
        <path d="M608 176 Q620 183 628 195" fill="none" stroke="#C1754A" stroke-width="1" stroke-linecap="round" opacity="0.28"></path>
      </g>

      <!-- LAYER: ball (heart-shaped stress ball seated INSIDE the cupped palm) -->
      <g data-layer="ball" id="heart-stress-ball" style="transform-box: fill-box; transform-origin: 50% 62%;">
        <path d="M589 175 C580 162, 561 167, 561 184 C561 200, 580 213, 593 220 C606 213, 625 200, 625 184 C625 167, 606 162, 597 175 C594 179, 592 179, 589 175 Z" fill="url(#ndBallGrad)" stroke="#6F091B" stroke-width="1.3"></path>
        <path d="M571 177 C574 171, 581 171, 585 176" fill="none" stroke="#FFA6B2" stroke-width="2.2" stroke-linecap="round" opacity="0.82"></path>
        <circle cx="570" cy="186" r="1.8" fill="#FFD3D9" opacity="0.55"></circle>
      </g>

      <!-- LAYER: fingers (1 thumb + 4 joined, tapered fingers with 2 soft joint bends; rotate from MCP knuckles) -->
      <g data-layer="fingers" id="donor-hand-squeeze">
        <!-- Seamless fill-only palm skin bridge behind finger bases (no hard dark seam line) -->
        <path
          d="M554 196
             C555 215, 567 229, 586 232
             C605 234, 621 223, 626 206
             C622 214, 614 218, 603 219
             C586 221, 568 214, 558 202
             Z"
          fill="url(#ndArmSkin)"
          stroke="none"
        ></path>

        <!-- Thumb (opposing from upper-left palm / thenar base across left lobe of heart) -->
        <g data-finger="thumb" style="transform-origin: 560px 186px;">
          <path
            d="M556 189
               C555 179, 561 172, 570 173
               C576 174, 580 178, 580 183
               C580 187, 576 190, 571 190
               C567 190, 565 192, 564 196
               Z"
            fill="url(#ndArmSkin)"
            stroke="#C87E55"
            stroke-width="1.25"
            stroke-linejoin="round"
          ></path>
          <path d="M566 179 Q569 182 567 186" fill="none" stroke="#C1754A" stroke-width="0.95" stroke-linecap="round" opacity="0.42"></path>
          <ellipse cx="574.5" cy="180.5" rx="2.6" ry="1.8" transform="rotate(-12 574.5 180.5)" fill="#FFE7D6" opacity="0.72"></ellipse>
        </g>

        <!-- Index finger (leftmost, medium-short, 2 soft joint bends up around front of heart) -->
        <g data-finger="f1" style="transform-origin: 568px 220px;">
          <path
            d="M562 216
               C560 209, 561 200, 564 194
               C566 190, 570 188, 573 190
               C576 192, 576 197, 574 202
               C572 208, 573 215, 574 222
               C570 224, 564 222, 562 216 Z"
            fill="url(#ndArmSkin)"
            stroke="#C87E55"
            stroke-width="1.2"
            stroke-linejoin="round"
          ></path>
          <path d="M564.5 204 Q568 205 572 203.5" fill="none" stroke="#C1754A" stroke-width="0.9" stroke-linecap="round" opacity="0.38"></path>
          <ellipse cx="569" cy="193.5" rx="2.4" ry="1.7" transform="rotate(-10 569 193.5)" fill="#FFE7D6" opacity="0.74"></ellipse>
        </g>

        <!-- Middle finger (longest, curving over center front of heart) -->
        <g data-finger="f2" style="transform-origin: 583px 225px;">
          <path
            d="M575 222
               C574 212, 574 201, 576 193
               C577 188, 581 186, 585 187
               C589 189, 589 194, 588 200
               C586 208, 586 217, 587 226
               C582 228, 577 227, 575 222 Z"
            fill="url(#ndArmSkin)"
            stroke="#C87E55"
            stroke-width="1.2"
            stroke-linejoin="round"
          ></path>
          <path d="M577.5 203 Q582 204 586 202.5" fill="none" stroke="#C1754A" stroke-width="0.9" stroke-linecap="round" opacity="0.38"></path>
          <ellipse cx="582.5" cy="191.5" rx="2.6" ry="1.8" transform="rotate(-5 582.5 191.5)" fill="#FFE7D6" opacity="0.74"></ellipse>
        </g>

        <!-- Ring finger (slightly shorter than middle) -->
        <g data-finger="f3" style="transform-origin: 597px 223px;">
          <path
            d="M589 221
               C588 212, 589 203, 591 196
               C592 192, 596 190, 599 192
               C602 194, 603 199, 601 205
               C600 211, 600 218, 600 224
               C596 226, 591 225, 589 221 Z"
            fill="url(#ndArmSkin)"
            stroke="#C87E55"
            stroke-width="1.2"
            stroke-linejoin="round"
          ></path>
          <path d="M591.5 206 Q595.5 207 599.5 205.5" fill="none" stroke="#C1754A" stroke-width="0.9" stroke-linecap="round" opacity="0.38"></path>
          <ellipse cx="596" cy="195.8" rx="2.4" ry="1.6" transform="rotate(4 596 195.8)" fill="#FFE7D6" opacity="0.72"></ellipse>
        </g>

        <!-- Pinky finger (shortest, tapering softly on lower-right edge of heart) -->
        <g data-finger="f4" style="transform-origin: 610px 218px;">
          <path
            d="M602 217
               C602 210, 604 203, 606 199
               C607 195, 611 194, 613.5 196.5
               C616 199, 616 204, 614 209
               C613 213, 612 217, 612 220
               C608 222, 604 221, 602 217 Z"
            fill="url(#ndArmSkin)"
            stroke="#C87E55"
            stroke-width="1.2"
            stroke-linejoin="round"
          ></path>
          <path d="M604.5 207 Q608 208 611.5 207" fill="none" stroke="#C1754A" stroke-width="0.85" stroke-linecap="round" opacity="0.36"></path>
          <ellipse cx="610" cy="199.5" rx="2.0" ry="1.4" transform="rotate(10 610 199.5)" fill="#FFE7D6" opacity="0.70"></ellipse>
        </g>

        <!-- Soft subtle squeeze arcs (opacity-only feedback) -->
        <g data-layer="pressure-arcs" opacity="0" fill="none" stroke="#C4001D" stroke-linecap="round">
          <path d="M546 190 Q542 201 548 212" stroke-width="1.6" opacity="0.5"></path>
          <path d="M540 194 Q537 202 542 210" stroke-width="1.25" opacity="0.32"></path>
        </g>
      </g>

      <!-- LAYER: tube (empty translucent medical tubing rail entering left inlet port) -->
      <g data-layer="tube" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="${TUBE_PATH_D}" stroke="#7A0C20" stroke-width="8" opacity="0.08" transform="translate(0, 3)"></path>
        <path d="${TUBE_PATH_D}" stroke="#CBD5E1" stroke-width="6.4" opacity="0.88"></path>
        <path d="${TUBE_PATH_D}" stroke="url(#ndTubeEmpty)" stroke-width="4.4"></path>
      </g>

      <!-- LAYER: blood-in-tube (dark edge + rich crimson core + soft glint + traveling pulse) -->
      <g data-layer="blood-in-tube" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path data-flow="edge" d="${TUBE_PATH_D}" stroke="#730A1C" stroke-width="5.6"></path>
        <path data-flow="core" d="${TUBE_PATH_D}" stroke="#C80420" stroke-width="3.9"></path>
        <path data-flow="glint" d="${TUBE_PATH_D}" stroke="#FF9BA7" stroke-width="1.25" opacity="0.58"></path>
        <path data-flow="pulse" d="${TUBE_PATH_D}" stroke="#FFD8DD" stroke-width="2.6" opacity="0"></path>
      </g>

      <!-- LAYER: needle (vein puncture, adhesive tape, needle shaft, blue hub & inline sleeve) -->
      <g data-layer="needle">
        <g transform="translate(662, 114) rotate(29)">
          <path d="M-1 -31 Q1 -23, 0 -19" fill="none" stroke="#64748B" stroke-width="1.6" stroke-linecap="round" opacity="0.28"></path>
          <ellipse cx="0" cy="-20" rx="2.8" ry="1.6" fill="#7A0C20" opacity="0.34"></ellipse>
          <rect x="-17" y="-17" width="34" height="8.5" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9" opacity="0.92"></rect>
          <path d="M-1.3 -11 L-0.6 -20.5 L0.6 -20.5 L1.3 -11 Z" fill="#E2E8F0" stroke="#334155" stroke-width="0.85"></path>
          <line x1="-0.2" y1="-12" x2="-0.2" y2="-20" stroke="#FFFFFF" stroke-width="0.75"></line>
          <rect x="-17" y="2" width="34" height="8.5" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9" opacity="0.84"></rect>
          <rect x="-4" y="-12" width="8" height="15" rx="2.5" fill="#1D63B8" stroke="#14498C" stroke-width="1.15"></rect>
          <rect x="-1.8" y="-9.5" width="2" height="10" rx="1" fill="#93C5FD" opacity="0.74"></rect>
        </g>
        <g transform="translate(634, 200) rotate(18)">
          <rect x="-4.5" y="-13" width="9" height="26" rx="3" fill="#1D63B8" stroke="#14498C" stroke-width="1.2"></rect>
          <rect x="-2" y="-10" width="2" height="20" rx="1" fill="#60A5FA" opacity="0.68"></rect>
        </g>
      </g>

      <!-- Bag assembly (ports + nozzle + pouch + stream + liquid + drop + label in strict Z-order) -->
      <g id="blood-bag" transform="translate(1026, 92) rotate(-6)">
        <!-- LAYER: bag (top ports + outer clear pouch) -->
        <g data-layer="bag">
          <!-- Left inlet port (tube visibly enters top here) -->
          <rect x="24" y="0" width="15" height="26" rx="3" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2"></rect>
          <!-- Animated inner blood channel inside left port (turns red when blood arrives) -->
          <rect data-bag="port-fill" x="28.3" y="0.8" width="6.4" height="26" rx="1.5" fill="url(#ndBallGrad)" opacity="0"></rect>
          <line x1="27" y1="6" x2="36" y2="6" stroke="#94A3B8" stroke-width="1.1" opacity="0.65"></line>
          <line x1="27" y1="11" x2="36" y2="11" stroke="#94A3B8" stroke-width="1.1" opacity="0.65"></line>
          <line x1="27" y1="16" x2="36" y2="16" stroke="#94A3B8" stroke-width="1.1" opacity="0.65"></line>

          <!-- Center & right ports -->
          <rect x="57" y="4" width="13" height="22" rx="2.5" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.2"></rect>
          <rect x="89" y="0" width="15" height="26" rx="3" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2"></rect>
          <line x1="92" y1="6" x2="101" y2="6" stroke="#94A3B8" stroke-width="1.2"></line>
          <line x1="92" y1="11" x2="101" y2="11" stroke="#94A3B8" stroke-width="1.2"></line>
          <line x1="92" y1="16" x2="101" y2="16" stroke="#94A3B8" stroke-width="1.2"></line>

          <!-- Clear outer plastic pouch -->
          <rect x="4" y="22" width="120" height="160" rx="20" fill="url(#ndBagPouch)" stroke="#CBD5E1" stroke-width="1.8"></rect>
          <rect x="47" y="168" width="34" height="6" rx="3" style="fill: var(--bg)" stroke="#CBD5E1" stroke-width="1.1"></rect>

          <!-- LAYER: short internal inlet nozzle inside pouch under left port (tip at 31.5, 40) -->
          <g data-layer="nozzle">
            <path d="M26.5 22 L36.5 22 L34 39.5 L29 39.5 Z" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"></path>
            <path data-bag="nozzle-fill" d="M28.6 22 L34.4 22 L33.1 39.5 L29.9 39.5 Z" fill="url(#ndBallGrad)" opacity="0"></path>
            <!-- Small crimson meniscus bead sitting right at nozzle tip -->
            <ellipse data-bag="nozzle-tip" cx="${NOZZLE_X}" cy="${NOZZLE_TIP_Y}" rx="2.6" ry="1.8" fill="#B9001B" opacity="0" style="transform-box: fill-box; transform-origin: center top;"></ellipse>
          </g>
        </g>

        <!-- LAYER: stream (anchored strictly at nozzle tip 31.5,40; scaleY keeps bottom locked to liquid surface) -->
        <g data-layer="stream" clip-path="url(#nd-bag-blood-clip)">
          <g data-bag="stream" opacity="0" style="transform-origin: 31.5px 40px; transform: scale(1, 0);">
            <rect x="29.9" y="${NOZZLE_TIP_Y}" width="3.2" height="${STREAM_BASE_HEIGHT}" rx="1.6" fill="url(#ndStreamGrad)"></rect>
            <rect x="30.6" y="${NOZZLE_TIP_Y}" width="0.9" height="${STREAM_BASE_HEIGHT}" fill="#FFA3AE" opacity="0.55"></rect>
          </g>
        </g>

        <!-- LAYER: liquid (clipped inside pouch; translated vertically for level & horizontally for gentle wave) -->
        <g data-layer="liquid" clip-path="url(#nd-bag-blood-clip)">
          <g data-liquid="level" transform="translate(0, 128)">
            <g data-liquid="wave" transform="translate(0, 0)">
              <path d="M-90 46 Q-65 40, -40 46 T10 46 T60 46 T110 46 T160 46 T210 46 L210 215 L-90 215 Z" fill="url(#ndLiquidGrad)"></path>
              <path d="M-90 46 Q-65 40, -40 46 T10 46 T60 46 T110 46 T160 46 T210 46 L210 215 L-90 215 Z" fill="url(#ndLiquidVert)"></path>
              <path d="M-90 46.5 Q-65 40.5, -40 46.5 T10 46.5 T60 46.5 T110 46.5 T160 46.5 T210 46.5" fill="none" stroke="#FF9BA7" stroke-width="1.6" opacity="0.52"></path>
            </g>
            <!-- Concentric ripple right where stream/drop lands -->
            <ellipse data-liquid="ripple" cx="${NOZZLE_X}" cy="48" rx="4.5" ry="1.8" fill="none" stroke="#FFD6DC" stroke-width="1.35" opacity="0" style="transform-box: fill-box; transform-origin: center;"></ellipse>
          </g>
        </g>

        <!-- LAYER: drop (always starts cleanly at exact nozzle tip 31.5, 40) -->
        <g data-layer="drop" clip-path="url(#nd-bag-blood-clip)">
          <g data-drop="bead" opacity="0" transform="translate(${NOZZLE_X}, ${NOZZLE_TIP_Y})" style="transform-box: fill-box; transform-origin: 50% 0%;">
            <path d="M0 -1 C1.4 2, 4.4 5.5, 4.4 8.5 A4.4 4.4 0 1 1 -4.4 8.5 C-4.4 5.5, -1.4 2, 0 -1 Z" fill="url(#ndBallGrad)"></path>
            <ellipse cx="-1.3" cy="7.6" rx="1.05" ry="1.8" fill="#FFD3D9" opacity="0.68"></ellipse>
          </g>
        </g>

        <!-- Bag pouch specular glass glint (above liquid, beneath label) -->
        <path d="M20 56 C18 86, 18 120, 22 148" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.34" pointer-events="none"></path>

        <!-- LAYER: label (always readable in front of stream, drop & liquid) -->
        <g data-layer="label">
          <rect x="24" y="68" width="80" height="75" rx="4.5" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.1"></rect>
          <foreignObject x="27" y="75" width="30" height="30">
            <img xmlns="http://www.w3.org/1999/xhtml" src="${logoUrl}" alt="BP" style="width:100%;height:100%;object-fit:contain;display:block;" />
          </foreignObject>
          <text x="80" y="101" text-anchor="middle" font-family="inherit" font-size="23" font-weight="800" fill="#1E1919">A+</text>
          <g fill="#1E1919" transform="translate(31, 113)">
            <rect x="0" y="0" width="2" height="10.5"></rect>
            <rect x="3.5" y="0" width="1.1" height="10.5"></rect>
            <rect x="6.5" y="0" width="2.6" height="10.5"></rect>
            <rect x="11" y="0" width="1.3" height="10.5"></rect>
            <rect x="14" y="0" width="2.2" height="10.5"></rect>
            <rect x="18" y="0" width="1.1" height="10.5"></rect>
            <rect x="20.5" y="0" width="2.8" height="10.5"></rect>
            <rect x="25" y="0" width="1.3" height="10.5"></rect>
            <rect x="28" y="0" width="1.8" height="10.5"></rect>
            <rect x="31.5" y="0" width="1.1" height="10.5"></rect>
            <rect x="34.5" y="0" width="2.5" height="10.5"></rect>
            <rect x="39" y="0" width="1.3" height="10.5"></rect>
            <rect x="42" y="0" width="2.2" height="10.5"></rect>
            <rect x="46" y="0" width="1.1" height="10.5"></rect>
            <rect x="49" y="0" width="2.6" height="10.5"></rect>
            <rect x="53.5" y="0" width="1.3" height="10.5"></rect>
            <rect x="56.5" y="0" width="2.2" height="10.5"></rect>
            <rect x="60.5" y="0" width="1.2" height="10.5"></rect>
            <rect x="63.5" y="0" width="2" height="10.5"></rect>
          </g>
          <rect x="31" y="129" width="26" height="2.6" rx="1.3" fill="#CBD5E1"></rect>
          <rect x="61" y="129" width="34" height="2.6" rx="1.3" fill="#CBD5E1"></rect>
          <rect x="31" y="134.5" width="38" height="2.2" rx="1.1" fill="#E2E8F0"></rect>
          <rect x="73" y="134.5" width="22" height="2.2" rx="1.1" fill="#E2E8F0"></rect>
        </g>
      </g>

      <!-- Soft bottom fade blended seamlessly into var(--bg) -->
      <rect class="bp-r02-hero__fade-bottom" x="0" y="298" width="1280" height="32" fill="url(#ndFadeBottom)"></rect>
    </svg>
  `;
}

/**
 * Initialize time-based animation for the R02 donor hero SVG.
 * Returns a cleanup function cancelling timers, rAF, observers, and listeners.
 */
export function initDonorHeroAnimation(heroBand) {
  const svg = heroBand.querySelector('.bp-r02-hero__svg');
  if (!svg) return () => {};

  const ballEl = svg.querySelector('[data-layer="ball"]');
  const thumbEl = svg.querySelector('[data-finger="thumb"]');
  const f1El = svg.querySelector('[data-finger="f1"]');
  const f2El = svg.querySelector('[data-finger="f2"]');
  const f3El = svg.querySelector('[data-finger="f3"]');
  const f4El = svg.querySelector('[data-finger="f4"]');
  const pressureEl = svg.querySelector('[data-layer="pressure-arcs"]');

  const flowEdge = svg.querySelector('[data-flow="edge"]');
  const flowCore = svg.querySelector('[data-flow="core"]');
  const flowGlint = svg.querySelector('[data-flow="glint"]');
  const flowPulse = svg.querySelector('[data-flow="pulse"]');

  const portFillEl = svg.querySelector('[data-bag="port-fill"]');
  const nozzleFillEl = svg.querySelector('[data-bag="nozzle-fill"]');
  const nozzleTipEl = svg.querySelector('[data-bag="nozzle-tip"]');
  const streamEl = svg.querySelector('[data-bag="stream"]');

  const liquidLevelEl = svg.querySelector('[data-liquid="level"]');
  const liquidWaveEl = svg.querySelector('[data-liquid="wave"]');
  const rippleEl = svg.querySelector('[data-liquid="ripple"]');
  const dropEl = svg.querySelector('[data-drop="bead"]');

  const totalLen = flowCore ? flowCore.getTotalLength() : 1350;
  const pulseLen = Math.max(58, totalLen * 0.085);

  [flowEdge, flowCore, flowGlint].forEach((p) => {
    if (!p) return;
    p.style.strokeDasharray = `${totalLen} ${totalLen}`;
    p.style.strokeDashoffset = `${totalLen}`;
  });
  if (flowPulse) {
    flowPulse.style.strokeDasharray = `${pulseLen} ${totalLen + pulseLen}`;
    flowPulse.style.strokeDashoffset = `${pulseLen}`;
  }

  function applySqueeze(s) {
    // Whole hand and forearm NEVER slide or scale — only individual digits curl from their MCP knuckles.
    if (ballEl) {
      const sx = 1 - 0.068 * s;
      const sy = 1 - 0.032 * s;
      ballEl.style.transform = `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }
    if (thumbEl) {
      thumbEl.style.transform = `rotate(${(7.5 * s).toFixed(2)}deg)`;
    }
    if (f1El) {
      f1El.style.transform = `rotate(${(5.5 * s).toFixed(2)}deg)`;
    }
    if (f2El) {
      f2El.style.transform = `rotate(${(3.8 * s).toFixed(2)}deg)`;
    }
    if (f3El) {
      f3El.style.transform = `rotate(${(-2.8 * s).toFixed(2)}deg)`;
    }
    if (f4El) {
      f4El.style.transform = `rotate(${(-4.8 * s).toFixed(2)}deg)`;
    }
    if (pressureEl) {
      pressureEl.style.opacity = `${Math.max(0, s * 0.85).toFixed(3)}`;
    }
  }

  function applyTubeFlow(progress) {
    const offset = totalLen * (1 - clamp01(progress));
    if (flowEdge) flowEdge.style.strokeDashoffset = `${offset.toFixed(2)}`;
    if (flowCore) flowCore.style.strokeDashoffset = `${offset.toFixed(2)}`;
    if (flowGlint) flowGlint.style.strokeDashoffset = `${offset.toFixed(2)}`;
  }

  function applyBagLevel(level, waveX, waveAmpScale) {
    const y = LIQUID_FULL_TRAVEL * (1 - clamp01(level));
    if (liquidLevelEl) {
      liquidLevelEl.setAttribute('transform', `translate(0, ${y.toFixed(2)})`);
    }
    if (liquidWaveEl) {
      liquidWaveEl.style.transform = `translate(${waveX.toFixed(2)}px, 0px) scaleY(${(0.7 + 0.3 * waveAmpScale).toFixed(3)})`;
    }
  }

  function applyPortAndStream(portAlpha, streamOpacity, streamWidthScale, streamHeightRatio, tipAlpha) {
    if (portFillEl) portFillEl.style.opacity = `${portAlpha.toFixed(3)}`;
    if (nozzleFillEl) nozzleFillEl.style.opacity = `${portAlpha.toFixed(3)}`;
    if (nozzleTipEl) nozzleTipEl.style.opacity = `${tipAlpha.toFixed(3)}`;
    if (streamEl) {
      streamEl.style.opacity = `${streamOpacity.toFixed(3)}`;
      streamEl.style.transform = `scale(${streamWidthScale.toFixed(3)}, ${clamp01(streamHeightRatio).toFixed(4)})`;
    }
  }

  function renderReducedStatic() {
    applySqueeze(0);
    applyTubeFlow(1);
    applyBagLevel(TARGET_PHASE1_LEVEL, 0, 0.35);
    applyPortAndStream(1, 0, 1, 0, 0);
    if (flowPulse) flowPulse.style.opacity = '0';
    if (dropEl) dropEl.style.opacity = '0';
    if (rippleEl) rippleEl.style.opacity = '0';
  }

  function renderAtTime(t) {
    // 1. Squeeze strength: 3 initial pumps -> rhythmic gentle fill pumps -> calm Phase 2 loop pump
    let s = 0;
    let fillSurge = 0;
    if (t >= PHASE1_IDLE_END && t < PHASE1_IDLE_END + INITIAL_SQUEEZE_COUNT * SQUEEZE_DUR) {
      const idx = Math.floor((t - PHASE1_IDLE_END) / SQUEEZE_DUR);
      const u = (t - PHASE1_IDLE_END - idx * SQUEEZE_DUR) / SQUEEZE_DUR;
      s = squeezeEnvelope(u);
    } else if (t >= FILL_START && t < FILL_END) {
      const cycleT = (t - FILL_START) % FILL_SQUEEZE_PERIOD;
      if (cycleT < 0.78) {
        s = 0.62 * squeezeEnvelope(cycleT / 0.78);
        fillSurge = Math.max(0, s);
      }
    } else if (t >= FILL_END) {
      const loopT = (t - FILL_END) % LOOP_PERIOD;
      if (loopT < 0.72) {
        s = 0.65 * squeezeEnvelope(loopT / 0.72);
      }
    }
    applySqueeze(s);

    // 2. Tube flow (0 -> 1 over 0.55..3.60 s, then stays full)
    const fp = t < FLOW_END ? flowProgress(t) : 1;
    applyTubeFlow(fp);

    // 3. Port fill, internal nozzle, stream, liquid level, drop & ripple
    let portAlpha = 0;
    let streamOpacity = 0;
    let streamWidth = 1;
    let streamRatio = 0;
    let tipAlpha = 0;
    let level = 0;
    let waveAmp = 0.35;
    let dropVisible = false;
    let dropY = NOZZLE_TIP_Y;
    let dropScale = 1;
    let rippleProgress = -1;
    let pulseAlpha = 0;
    let pulseOffset = pulseLen;

    if (t >= FLOW_END && t < PORT_FILL_END) {
      // Port turns red -> internal nozzle fills -> meniscus swells at tip
      const pu = (t - FLOW_END) / (PORT_FILL_END - FLOW_END);
      portAlpha = easeOutCubic(pu);
      tipAlpha = easeOutCubic(Math.max(0, (pu - 0.35) / 0.65));
    } else if (t >= PORT_FILL_END && t < STREAM_DROP_END) {
      // Thin stream shoots straight down from nozzle tip to bottom of empty pouch
      const su = (t - PORT_FILL_END) / (STREAM_DROP_END - PORT_FILL_END);
      portAlpha = 1;
      tipAlpha = 1;
      streamOpacity = 0.94;
      streamWidth = 0.85 + 0.15 * su;
      streamRatio = su * su; // natural gravity acceleration down to pouch bottom
    } else if (t >= STREAM_DROP_END && t < FILL_END) {
      // Slow ~25 s filling tied to rhythmic squeezes; stream always ends on exact liquid surface
      const u = (t - FILL_START) / FILL_DURATION;
      portAlpha = 1;
      tipAlpha = 1;
      level = TARGET_PHASE1_LEVEL * fillProgressWithSurges(u);

      // Exact surface Y in bag-local space (matches wave crest top)
      const surfaceY = Math.min(POUCH_BOTTOM_Y, LIQUID_CREST_OFFSET + LIQUID_FULL_TRAVEL * (1 - level));
      streamRatio = clamp01((surfaceY - NOZZLE_TIP_Y) / STREAM_BASE_HEIGHT);

      // Stream stays steady with gentle surge during each squeeze, then tapers softly in last 0.6 s
      const taper = u > 0.975 ? (1 - (u - 0.975) / 0.025) : 1;
      streamOpacity = 0.92 * taper;
      streamWidth = 0.88 + 0.50 * fillSurge;
      waveAmp = 0.55 + 0.45 * fillSurge;

      // Initial ripple as first stream hits pouch bottom, then subtle ripple per squeeze surge
      if (t < FILL_START + 0.70) {
        rippleProgress = (t - FILL_START) / 0.70;
      } else {
        const cycleT = (t - FILL_START) % FILL_SQUEEZE_PERIOD;
        if (cycleT >= 0.25 && cycleT < 1.15) {
          rippleProgress = (cycleT - 0.25) / 0.90;
        }
        // Subtle pulse along tube during each filling squeeze
        if (cycleT >= 0.05 && cycleT < 1.55) {
          const pp = (cycleT - 0.05) / 1.50;
          pulseOffset = pulseLen - pp * (totalLen + pulseLen);
          pulseAlpha = 0.48 * Math.sin(pp * Math.PI);
        }
      }
    } else if (t >= FILL_END) {
      // Phase 2: Endless calm loop — 1 drop every 3.6 s emerging from nozzle tip, max 80%
      portAlpha = 1;
      tipAlpha = 0.95;

      const sinceLoop = t - FILL_END;
      const cycleIndex = Math.floor(sinceLoop / LOOP_PERIOD);
      const loopT = sinceLoop - cycleIndex * LOOP_PERIOD;

      const settledBefore = Math.min(MAX_LOOP_LEVEL, TARGET_PHASE1_LEVEL + cycleIndex * LEVEL_STEP_PER_DROP);
      const settledAfter = Math.min(MAX_LOOP_LEVEL, settledBefore + LEVEL_STEP_PER_DROP);

      if (loopT >= 0.15 && loopT <= 1.80) {
        const pu = (loopT - 0.15) / 1.65;
        pulseOffset = pulseLen - pu * (totalLen + pulseLen);
        pulseAlpha = 0.52 * Math.sin(pu * Math.PI);
      }

      const surfaceY = LIQUID_CREST_OFFSET + LIQUID_FULL_TRAVEL * (1 - settledBefore);
      const fallDist = Math.max(6, surfaceY - NOZZLE_TIP_Y - 4);

      if (loopT >= 1.70 && loopT < 2.15) {
        // Drop forms strictly attached at nozzle tip (31.5, 40)
        const fu = (loopT - 1.70) / 0.45;
        dropVisible = true;
        dropScale = 0.2 + 0.8 * easeOutCubic(fu);
        dropY = NOZZLE_TIP_Y;
      } else if (loopT >= 2.15 && loopT < 2.65) {
        // Drop detaches & falls under gravity straight down to liquid surface
        const du = (loopT - 2.15) / 0.50;
        dropVisible = true;
        dropScale = 1;
        dropY = NOZZLE_TIP_Y + fallDist * (du * du);
      }

      if (loopT >= 2.65 && loopT < 3.35) {
        rippleProgress = (loopT - 2.65) / 0.70;
        level = settledBefore + (settledAfter - settledBefore) * easeOutCubic(Math.min(1, rippleProgress * 1.4));
        waveAmp = 0.42 + 0.42 * Math.sin((1 - rippleProgress) * Math.PI);
      } else if (loopT >= 3.35) {
        level = settledAfter;
        waveAmp = 0.35;
      } else {
        level = settledBefore;
        waveAmp = 0.35;
      }
    }

    if (flowPulse) {
      flowPulse.style.opacity = `${pulseAlpha.toFixed(3)}`;
      flowPulse.style.strokeDashoffset = `${pulseOffset.toFixed(2)}`;
    }

    applyPortAndStream(portAlpha, streamOpacity, streamWidth, streamRatio, tipAlpha);

    const waveX = ((t * 26) % 100) - 50;
    applyBagLevel(level, waveX, waveAmp);

    if (dropEl) {
      if (dropVisible) {
        dropEl.style.opacity = '1';
        dropEl.setAttribute('transform', `translate(${NOZZLE_X}, ${dropY.toFixed(2)}) scale(${dropScale.toFixed(3)})`);
      } else {
        dropEl.style.opacity = '0';
      }
    }

    if (rippleEl) {
      if (rippleProgress >= 0 && rippleProgress <= 1) {
        const sx = 1 + 4.0 * easeOutCubic(rippleProgress);
        const sy = 1 + 1.4 * easeOutCubic(rippleProgress);
        rippleEl.style.opacity = `${(0.75 * (1 - rippleProgress)).toFixed(3)}`;
        rippleEl.style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      } else {
        rippleEl.style.opacity = '0';
      }
    }
  }

  // Responsive viewBox so phone 390px scales the full arm + heart + bag cleanly
  const phoneMq = window.matchMedia('(max-width: 60rem)');
  const applyViewBox = () => {
    svg.setAttribute('viewBox', phoneMq.matches ? '520 0 655 305' : '0 0 1280 330');
  };
  applyViewBox();
  if (phoneMq.addEventListener) phoneMq.addEventListener('change', applyViewBox);
  else if (phoneMq.addListener) phoneMq.addListener(applyViewBox);

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rafId = 0;
  let elapsed = 0;
  let lastTs = null;
  let inView = true;
  let tabVisible = !document.hidden;
  let disposed = false;

  function canRun() {
    return !disposed && !mq.matches && inView && tabVisible;
  }

  function tick(ts) {
    if (!canRun()) {
      rafId = 0;
      lastTs = null;
      return;
    }
    if (lastTs === null) {
      lastTs = ts;
    } else {
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
    }
    renderAtTime(elapsed);
    rafId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    if (mq.matches) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTs = null;
      renderReducedStatic();
      return;
    }
    if (canRun() && !rafId) {
      lastTs = null;
      rafId = requestAnimationFrame(tick);
    } else if (!canRun() && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastTs = null;
    }
  }

  if (mq.matches) {
    renderReducedStatic();
  } else {
    renderAtTime(0);
    rafId = requestAnimationFrame(() => {
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncLoop();
      });
    });
  }

  const onVisChange = () => {
    tabVisible = !document.hidden;
    syncLoop();
  };
  document.addEventListener('visibilitychange', onVisChange);

  const onMqChange = () => syncLoop();
  if (mq.addEventListener) mq.addEventListener('change', onMqChange);
  else if (mq.addListener) mq.addListener(onMqChange);

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        syncLoop();
      },
      { threshold: 0.05 },
    );
    io.observe(heroBand);
  }

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    document.removeEventListener('visibilitychange', onVisChange);
    if (mq.removeEventListener) mq.removeEventListener('change', onMqChange);
    else if (mq.removeListener) mq.removeListener(onMqChange);
    if (phoneMq.removeEventListener) phoneMq.removeEventListener('change', applyViewBox);
    else if (phoneMq.removeListener) phoneMq.removeListener(applyViewBox);
    if (io) io.disconnect();
  };

  window.addEventListener('pagehide', cleanup, { once: true });
  return cleanup;
}

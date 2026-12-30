/**
 * Layered inline SVG + time-based rAF animation for the R02 Normal donor hero.
 * Layers: arm, fingers, ball, needle, tube, blood-in-tube, bag, liquid, drop, label.
 *
 * Phase 1 (plays once per page load, ~6.6 s):
 *   0.00 - 0.40 s : Idle (empty tube, empty bag)
 *   0.40 - 2.50 s : 3 natural pump squeezes (0.70 s each)
 *   0.55 - 4.10 s : Smooth rounded blood flow along exact tube path
 *   3.85 - 6.60 s : Bag fills slowly to 65% with gentle settling wave
 * Phase 2 (endless calm loop, every 3.6 s):
 *   1 soft squeeze -> pulse along tube -> 1 drop forms & falls -> tiny ripple.
 *   Level rises slightly per drop, capped at 80%. Never empties during visit.
 *
 * Performance: transform/opacity only (plus stroke-dashoffset on tube & clip-path
 * translate on liquid). Zero animated blur/filters. Pauses off-screen / tab hidden.
 */

const PHASE1_IDLE_END = 0.40;
const SQUEEZE_DUR = 0.70;
const SQUEEZE_COUNT = 3;
const FLOW_START = 0.55;
const FLOW_END = 4.10;
const FILL_START = 3.85;
const FILL_END = 6.60;
const PHASE1_END = 6.60;
const LOOP_PERIOD = 3.60;

const TARGET_PHASE1_LEVEL = 0.65;
const MAX_LOOP_LEVEL = 0.80;
const LEVEL_STEP_PER_DROP = 0.015;

// Tube geometry (single unbroken path from blue IV hub through 2 heart loops to bag inlet)
const TUBE_PATH_D =
  'M662 114 C656 128, 650 144, 646 160 C642 176, 637 188, 634 200 ' +
  'C629 218, 624 238, 623 250 C622 262, 636 262, 646 246 L676 196 ' +
  'C684 182, 696 208, 706 220 C726 242, 774 198, 808 154 ' +
  'C832 122, 828 92, 804 88 C788 85, 779 102, 777 111 ' +
  'C771 95, 756 90, 744 100 C726 114, 742 164, 778 208 ' +
  'C810 248, 870 260, 910 234 C938 216, 936 176, 912 170 ' +
  'C899 167, 892 178, 890 185 C885 174, 872 172, 864 182 ' +
  'C852 196, 872 226, 910 226 C948 226, 962 192, 964 140 ' +
  'C966 84, 998 56, 1028 66 C1048 73, 1058 94, 1062 120';

// Bag interior liquid Y range in bag-local coordinates (clip rect y=42, height=122 => bottom 164, top 42)
// 128 hides even the wave trough (y=40+128=168 > 164) so t=0 is truly 100% empty.
const LIQUID_FULL_TRAVEL = 128;
const DROP_START_Y = 34; // Right below left bag inlet port inside pouch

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
 * Natural hand-squeeze envelope in [0, 1]:
 * tiny anticipation dip, firm smooth close, gentle hold, elastic settle (no cartoon bounce).
 */
function squeezeEnvelope(u) {
  if (u <= 0 || u >= 1) return 0;
  if (u < 0.12) {
    // Subtle anticipation lift
    return -0.06 * Math.sin((u / 0.12) * Math.PI);
  }
  if (u < 0.44) {
    // Firm smooth grip close
    return easeOutCubic((u - 0.12) / 0.32);
  }
  if (u < 0.54) {
    // Brief natural hold at peak pressure
    return 1 - 0.04 * ((u - 0.44) / 0.10);
  }
  // Smooth organic release and settle
  return 0.96 * (1 - easeInOutCubic((u - 0.54) / 0.46));
}

/**
 * Monotonic blood-front progress [0, 1] with gentle acceleration from the 3 pump squeezes.
 */
function flowProgress(t) {
  if (t <= FLOW_START) return 0;
  if (t >= FLOW_END) return 1;
  const u = (t - FLOW_START) / (FLOW_END - FLOW_START);
  const base = easeInOutCubic(u);
  // Subtle surge synchronized to 3 pumps (strictly monotonic via small derivative ripple)
  const wave = 0.018 * Math.sin(u * Math.PI * 6) * (1 - u * 0.4);
  return clamp01(base + wave * Math.min(1, u * 4) * Math.min(1, (1 - u) * 4));
}

/**
 * Build the layered inline SVG markup preserving the exact Stitch Normal donor art.
 * Uses soft vector shadow ellipses instead of expensive feDropShadow / feGaussianBlur filters.
 */
export function buildDonorHeroSvgMarkup(logoUrl) {
  return `
    <svg class="bp-r02-hero__svg" viewBox="0 0 1280 330" preserveAspectRatio="xMidYMid meet" aria-hidden="true" role="presentation">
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
        <linearGradient id="ndSleeveGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF"></stop>
          <stop offset="100%" stop-color="#F2E4E6"></stop>
        </linearGradient>
        <linearGradient id="ndTubeEmpty" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E2E8F0" stop-opacity="0.85"></stop>
          <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.7"></stop>
        </linearGradient>
        <linearGradient id="ndFadeLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style="stop-color: var(--bg); stop-opacity: 1"></stop>
          <stop offset="30%" style="stop-color: var(--bg); stop-opacity: 0.94"></stop>
          <stop offset="40%" style="stop-color: var(--bg); stop-opacity: 0.36"></stop>
          <stop offset="49%" style="stop-color: var(--bg); stop-opacity: 0"></stop>
        </linearGradient>
        <linearGradient id="ndFadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style="stop-color: var(--bg); stop-opacity: 0"></stop>
          <stop offset="72%" style="stop-color: var(--bg); stop-opacity: 0.55"></stop>
          <stop offset="100%" style="stop-color: var(--bg); stop-opacity: 1"></stop>
        </linearGradient>
        <linearGradient id="ndFadeRight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style="stop-color: var(--bg); stop-opacity: 0"></stop>
          <stop offset="100%" style="stop-color: var(--bg); stop-opacity: 1"></stop>
        </linearGradient>
        <clipPath id="nd-bag-blood-clip">
          <rect x="13" y="42" width="102" height="122" rx="14"></rect>
        </clipPath>
      </defs>

      <!-- Soft grounded blush aura & lightweight vector contact shadows (no blur filters) -->
      <ellipse cx="1095" cy="194" rx="108" ry="96" fill="#C30121" opacity="0.08"></ellipse>
      <ellipse cx="865" cy="200" rx="135" ry="78" fill="#C30121" opacity="0.05"></ellipse>
      <ellipse cx="588" cy="252" rx="50" ry="10" fill="#7A0C20" opacity="0.09"></ellipse>
      <ellipse cx="835" cy="264" rx="106" ry="11" fill="#7A0C20" opacity="0.07"></ellipse>
      <ellipse cx="1100" cy="280" rx="62" ry="12" fill="#66081F" opacity="0.10"></ellipse>

      <!-- LAYER: arm (with neat rounded sleeve cuff so the arm never looks sliced off behind TopBar) -->
      <g data-layer="arm" id="donor-arm-base" style="transform-box: fill-box; transform-origin: 70% 10%;">
        <path d="M686 24 L721 42 L650 178 C644 190, 636 208, 624 224 C608 242, 582 244, 566 230 C553 219, 552 200, 565 183 C577 168, 598 165, 614 154 L686 24 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.3"></path>
        <!-- Subtle forearm shading & vein contour -->
        <path d="M686 60 L630 164" fill="none" stroke="url(#ndArmShade)" stroke-width="2" stroke-linecap="round" opacity="0.45"></path>
        <!-- Rounded crisp short-sleeve cuff terminating cleanly below TopBar -->
        <g transform="translate(703, 33) rotate(28)">
          <rect x="-24" y="-18" width="48" height="22" rx="9" fill="url(#ndSleeveGrad)" stroke="#D9C3C6" stroke-width="1.25"></rect>
          <path d="M-21 1 Q0 6 21 1" fill="none" stroke="#C30121" stroke-width="1.4" opacity="0.35"></path>
        </g>
      </g>

      <!-- LAYER: ball (heart-shaped stress ball inside palm) -->
      <g data-layer="ball" id="heart-stress-ball" style="transform-box: fill-box; transform-origin: 55% 62%;">
        <path d="M588 176 C580 164, 562 168, 562 184 C562 200, 582 213, 594 219 C606 213, 626 200, 626 184 C626 168, 608 164, 600 176 C597 180, 591 180, 588 176 Z" fill="url(#ndBallGrad)" stroke="#6F091B" stroke-width="1.3"></path>
        <!-- Soft glossy highlight on heart lobe -->
        <path d="M572 178 C574 173, 580 173, 584 177" fill="none" stroke="#FFA6B2" stroke-width="2.2" stroke-linecap="round" opacity="0.82"></path>
        <circle cx="571" cy="186" r="1.8" fill="#FFD3D9" opacity="0.55"></circle>
      </g>

      <!-- LAYER: fingers (1 thumb + 4 curled fingers that close naturally onto the heart) -->
      <g data-layer="fingers" id="donor-hand-squeeze">
        <g data-finger="thumb" style="transform-box: fill-box; transform-origin: 20% 70%;">
          <path d="M568 184 C558 186, 551 194, 553 202 C555 209, 564 210, 571 204 C576 199, 576 190, 573 185 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.3"></path>
        </g>
        <g data-finger="curl" style="transform-box: fill-box; transform-origin: 50% 95%;">
          <path d="M563 206 C560 214, 563 223, 570 225 C576 227, 581 221, 581 212 C581 206, 577 201, 572 201 C567 201, 564 203, 563 206 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
          <path d="M577 208 C575 217, 578 228, 585 230 C591 231, 596 224, 596 214 C596 207, 592 203, 586 203 C581 203, 578 205, 577 208 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
          <path d="M591 206 C589 215, 592 225, 599 227 C605 228, 610 221, 610 212 C610 205, 606 201, 600 201 C595 201, 592 203, 591 206 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
          <path d="M604 202 C602 210, 605 219, 611 220 C617 221, 621 215, 621 207 C621 201, 617 197, 612 197 C608 197, 605 199, 604 202 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
          <ellipse cx="572" cy="206" rx="2.4" ry="1.6" fill="#FFE7D6" opacity="0.72"></ellipse>
          <ellipse cx="586" cy="208" rx="2.5" ry="1.7" fill="#FFE7D6" opacity="0.72"></ellipse>
          <ellipse cx="600" cy="206" rx="2.4" ry="1.6" fill="#FFE7D6" opacity="0.72"></ellipse>
          <ellipse cx="612" cy="202" rx="2.2" ry="1.5" fill="#FFE7D6" opacity="0.72"></ellipse>
        </g>
        <!-- Subtle squeeze pressure cue arcs (opacity-driven) -->
        <g data-layer="pressure-arcs" opacity="0" fill="none" stroke="#C4001D" stroke-linecap="round">
          <path d="M546 193 Q542 203 548 213" stroke-width="1.6" opacity="0.55"></path>
          <path d="M540 197 Q537 204 542 211" stroke-width="1.3" opacity="0.34"></path>
        </g>
      </g>

      <!-- LAYER: tube (empty translucent medical tubing rail + shadow) -->
      <g data-layer="tube" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="${TUBE_PATH_D}" stroke="#7A0C20" stroke-width="8" opacity="0.08" transform="translate(0, 3)"></path>
        <path d="${TUBE_PATH_D}" stroke="#CBD5E1" stroke-width="6.4" opacity="0.88"></path>
        <path d="${TUBE_PATH_D}" stroke="url(#ndTubeEmpty)" stroke-width="4.4"></path>
      </g>

      <!-- LAYER: blood-in-tube (dark edge + rich crimson core + soft specular glint + loop pulse) -->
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

      <!-- Bag assembly (top ports + outer pouch + liquid + drop + label layered in strict Z-order) -->
      <g id="blood-bag" transform="translate(1026, 92) rotate(-6)">
        <!-- LAYER: bag (ports + clear outer pouch) -->
        <g data-layer="bag">
          <rect x="24" y="0" width="15" height="26" rx="3" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2"></rect>
          <line x1="27" y1="6" x2="36" y2="6" stroke="#94A3B8" stroke-width="1.2"></line>
          <line x1="27" y1="11" x2="36" y2="11" stroke="#94A3B8" stroke-width="1.2"></line>
          <line x1="27" y1="16" x2="36" y2="16" stroke="#94A3B8" stroke-width="1.2"></line>

          <rect x="57" y="4" width="13" height="22" rx="2.5" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.2"></rect>
          <rect x="89" y="0" width="15" height="26" rx="3" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1.2"></rect>
          <line x1="92" y1="6" x2="101" y2="6" stroke="#94A3B8" stroke-width="1.2"></line>
          <line x1="92" y1="11" x2="101" y2="11" stroke="#94A3B8" stroke-width="1.2"></line>
          <line x1="92" y1="16" x2="101" y2="16" stroke="#94A3B8" stroke-width="1.2"></line>

          <rect x="4" y="22" width="120" height="160" rx="20" fill="url(#ndBagPouch)" stroke="#CBD5E1" stroke-width="1.8"></rect>
          <rect x="47" y="168" width="34" height="6" rx="3" style="fill: var(--bg)" stroke="#CBD5E1" stroke-width="1.1"></rect>
        </g>

        <!-- LAYER: liquid (clipped inside pouch; translated vertically for level & horizontally for gentle wave) -->
        <g data-layer="liquid" clip-path="url(#nd-bag-blood-clip)">
          <g data-liquid="level" transform="translate(0, 120)">
            <!-- Wider repeating sinusoidal wave crest translated via transform: translateX(...) -->
            <g data-liquid="wave" transform="translate(0, 0)">
              <path d="M-90 46 Q-65 40, -40 46 T10 46 T60 46 T110 46 T160 46 T210 46 L210 215 L-90 215 Z" fill="url(#ndLiquidGrad)"></path>
              <path d="M-90 46 Q-65 40, -40 46 T10 46 T60 46 T110 46 T160 46 T210 46 L210 215 L-90 215 Z" fill="url(#ndLiquidVert)"></path>
              <path d="M-90 46.5 Q-65 40.5, -40 46.5 T10 46.5 T60 46.5 T110 46.5 T160 46.5 T210 46.5" fill="none" stroke="#FF9BA7" stroke-width="1.6" opacity="0.52"></path>
            </g>
            <!-- Tiny concentric ripple at left inlet landing spot -->
            <ellipse data-liquid="ripple" cx="32" cy="48" rx="4" ry="1.6" fill="none" stroke="#FFD6DC" stroke-width="1.3" opacity="0" style="transform-box: fill-box; transform-origin: center;"></ellipse>
          </g>
        </g>

        <!-- LAYER: drop (single drop forming at bag inlet & falling inside pouch) -->
        <g data-layer="drop" clip-path="url(#nd-bag-blood-clip)">
          <g data-drop="bead" opacity="0" transform="translate(32, 34)" style="transform-box: fill-box; transform-origin: 50% 0%;">
            <path d="M0 -5 C1.5 -1, 4.6 3, 4.6 6.2 A4.6 4.6 0 1 1 -4.6 6.2 C-4.6 3, -1.5 -1, 0 -5 Z" fill="url(#ndBallGrad)"></path>
            <ellipse cx="-1.4" cy="5.2" rx="1.1" ry="1.9" fill="#FFD3D9" opacity="0.65"></ellipse>
          </g>
        </g>

        <!-- Bag pouch specular glass glint (above liquid, beneath label edge) -->
        <path d="M20 56 C18 86, 18 120, 22 148" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.34" pointer-events="none"></path>

        <!-- LAYER: label (always crisp and readable above liquid & drop) -->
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

      <!-- Soft left & bottom fades blended cleanly (no vertical right seam over blush glow) -->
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

  const armEl = svg.querySelector('[data-layer="arm"]');
  const ballEl = svg.querySelector('[data-layer="ball"]');
  const thumbEl = svg.querySelector('[data-finger="thumb"]');
  const curlEl = svg.querySelector('[data-finger="curl"]');
  const pressureEl = svg.querySelector('[data-layer="pressure-arcs"]');

  const flowEdge = svg.querySelector('[data-flow="edge"]');
  const flowCore = svg.querySelector('[data-flow="core"]');
  const flowGlint = svg.querySelector('[data-flow="glint"]');
  const flowPulse = svg.querySelector('[data-flow="pulse"]');

  const liquidLevelEl = svg.querySelector('[data-liquid="level"]');
  const liquidWaveEl = svg.querySelector('[data-liquid="wave"]');
  const rippleEl = svg.querySelector('[data-liquid="ripple"]');
  const dropEl = svg.querySelector('[data-drop="bead"]');

  const totalLen = flowCore ? flowCore.getTotalLength() : 900;
  const pulseLen = Math.max(54, totalLen * 0.08);

  [flowEdge, flowCore, flowGlint].forEach((p) => {
    if (!p) return;
    p.style.strokeDasharray = `${totalLen} ${totalLen}`;
    p.style.strokeDashoffset = `${totalLen}`;
  });
  if (flowPulse) {
    flowPulse.style.strokeDasharray = `${pulseLen} ${totalLen + pulseLen}`;
    flowPulse.style.strokeDashoffset = `${pulseLen}`;
  }

  function applySqueeze(strength) {
    // Clamp minor negative anticipation softly
    const s = strength;
    if (ballEl) {
      const sx = 1 - 0.075 * s;
      const sy = 1 + 0.045 * s;
      ballEl.style.transform = `translate(${(0.8 * s).toFixed(2)}px, ${(1.2 * s).toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
    }
    if (thumbEl) {
      thumbEl.style.transform = `translate(${(2.4 * s).toFixed(2)}px, ${(-1.1 * s).toFixed(2)}px) rotate(${(-7 * s).toFixed(2)}deg)`;
    }
    if (curlEl) {
      curlEl.style.transform = `translate(0px, ${(-3.4 * s).toFixed(2)}px) scaleY(${(1 - 0.06 * s).toFixed(4)})`;
    }
    if (armEl) {
      armEl.style.transform = `translate(${(-0.5 * s).toFixed(2)}px, ${(0.9 * s).toFixed(2)}px) rotate(${(-0.55 * s).toFixed(3)}deg)`;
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

  function renderReducedStatic() {
    applySqueeze(0);
    applyTubeFlow(1);
    applyBagLevel(TARGET_PHASE1_LEVEL, 0, 0.35);
    if (flowPulse) flowPulse.style.opacity = '0';
    if (dropEl) dropEl.style.opacity = '0';
    if (rippleEl) rippleEl.style.opacity = '0';
  }

  function renderAtTime(t) {
    // 1. Squeeze strength
    let s = 0;
    if (t >= PHASE1_IDLE_END && t < PHASE1_IDLE_END + SQUEEZE_COUNT * SQUEEZE_DUR) {
      const idx = Math.floor((t - PHASE1_IDLE_END) / SQUEEZE_DUR);
      const u = ((t - PHASE1_IDLE_END) - idx * SQUEEZE_DUR) / SQUEEZE_DUR;
      s = squeezeEnvelope(u);
    } else if (t >= PHASE1_END) {
      const loopT = (t - PHASE1_END) % LOOP_PERIOD;
      if (loopT < 0.72) {
        s = 0.68 * squeezeEnvelope(loopT / 0.72);
      }
    }
    applySqueeze(s);

    // 2. Blood in tube (Phase 1 fill -> stays full in Phase 2)
    const fp = t < PHASE1_END ? flowProgress(t) : 1;
    applyTubeFlow(fp);

    // 3. Bag fill level (0 -> 65% in Phase 1, then gently rises toward 80% cap in Phase 2)
    let level = 0;
    let waveAmp = 0.35;
    let dropVisible = false;
    let dropY = DROP_START_Y;
    let dropScale = 1;
    let rippleProgress = -1;

    if (t >= FILL_START && t < PHASE1_END) {
      const u = (t - FILL_START) / (FILL_END - FILL_START);
      // Smooth progressive curve pushed gently by the 3 squeezes
      const base = easeOutCubic(u);
      const lift = 0.015 * Math.sin(u * Math.PI * 4) * (1 - u);
      level = TARGET_PHASE1_LEVEL * clamp01(base + lift);
      waveAmp = 1.0 - 0.55 * u;
    } else if (t >= PHASE1_END) {
      const sinceLoop = t - PHASE1_END;
      const cycleIndex = Math.floor(sinceLoop / LOOP_PERIOD);
      const loopT = sinceLoop - cycleIndex * LOOP_PERIOD;

      const settledBefore = Math.min(MAX_LOOP_LEVEL, TARGET_PHASE1_LEVEL + cycleIndex * LEVEL_STEP_PER_DROP);
      const settledAfter = Math.min(MAX_LOOP_LEVEL, settledBefore + LEVEL_STEP_PER_DROP);

      // Gentle tube pulse travels from needle to bag inlet (0.15 -> 1.85 s)
      if (flowPulse) {
        if (loopT >= 0.15 && loopT <= 1.85) {
          const pu = (loopT - 0.15) / 1.70;
          const off = pulseLen - pu * (totalLen + pulseLen);
          flowPulse.style.strokeDashoffset = `${off.toFixed(2)}`;
          const fade = Math.sin(pu * Math.PI);
          flowPulse.style.opacity = `${(0.55 * fade).toFixed(3)}`;
        } else {
          flowPulse.style.opacity = '0';
        }
      }

      // Liquid target surface Y (in bag-local coordinates) for drop landing
      const surfaceY = 46 + LIQUID_FULL_TRAVEL * (1 - settledBefore);
      const fallDist = Math.max(8, surfaceY - DROP_START_Y);

      // Drop forms at inlet (1.75 -> 2.15 s), falls smoothly (2.15 -> 2.65 s), hits surface at 2.65 s
      if (loopT >= 1.75 && loopT < 2.15) {
        const fu = (loopT - 1.75) / 0.40;
        dropVisible = true;
        dropScale = 0.25 + 0.75 * easeOutCubic(fu);
        dropY = DROP_START_Y;
      } else if (loopT >= 2.15 && loopT < 2.65) {
        const du = (loopT - 2.15) / 0.50;
        dropVisible = true;
        dropScale = 1;
        dropY = DROP_START_Y + fallDist * (du * du); // natural gravity accel
      }

      if (loopT >= 2.65 && loopT < 3.35) {
        rippleProgress = (loopT - 2.65) / 0.70;
        level = settledBefore + (settledAfter - settledBefore) * easeOutCubic(Math.min(1, rippleProgress * 1.4));
        waveAmp = 0.42 + 0.45 * Math.sin((1 - rippleProgress) * Math.PI);
      } else if (loopT >= 3.35) {
        level = settledAfter;
        waveAmp = 0.35;
      } else {
        level = settledBefore;
        waveAmp = 0.35;
      }
    } else if (flowPulse) {
      flowPulse.style.opacity = '0';
    }

    // Gentle continuous wave drift using transform: translateX (repeating period = 100px)
    const waveX = ((t * 28) % 100) - 50;
    applyBagLevel(level, waveX, waveAmp);

    // Apply drop transform & opacity
    if (dropEl) {
      if (dropVisible) {
        dropEl.style.opacity = '1';
        dropEl.setAttribute('transform', `translate(32, ${dropY.toFixed(2)}) scale(${dropScale.toFixed(3)})`);
      } else {
        dropEl.style.opacity = '0';
      }
    }

    // Apply surface ripple transform & opacity
    if (rippleEl) {
      if (rippleProgress >= 0 && rippleProgress <= 1) {
        const sx = 1 + 4.2 * easeOutCubic(rippleProgress);
        const sy = 1 + 1.5 * easeOutCubic(rippleProgress);
        rippleEl.style.opacity = `${(0.75 * (1 - rippleProgress)).toFixed(3)}`;
        rippleEl.style.transform = `scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
      } else {
        rippleEl.style.opacity = '0';
      }
    }
  }

  // Keep responsive viewBox so phone 390px shows the full arm+heart+bag crisply without wasting height
  const phoneMq = window.matchMedia('(max-width: 60rem)');
  const applyViewBox = () => {
    svg.setAttribute('viewBox', phoneMq.matches ? '520 0 655 305' : '0 0 1280 330');
  };
  applyViewBox();
  if (phoneMq.addEventListener) phoneMq.addEventListener('change', applyViewBox);
  else if (phoneMq.addListener) phoneMq.addListener(applyViewBox);

  // Reduced motion handling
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

  // Initial state: empty tube + empty bag (or 65% static if reduced motion)
  if (mq.matches) {
    renderReducedStatic();
  } else {
    renderAtTime(0);
    // Start smoothly after first paint so the form is usable immediately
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

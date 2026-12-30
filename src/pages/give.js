/**
 * R02 Normal donor page (give.html) — exact Stitch desktop/mobile layout:
 * Full-bleed blush-rose hero with donor arm/heart/double-heart-tube/A+ blood bag SVG,
 * 2-column layout (4 numbered sections inside left card + sticky right stepper sidebar).
 * Mocked submit adapter only (never calls production API).
 */
import logoUrl from '../assets/img/launcher_icon_transparent.png';
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { bootPage } from '../shared/pageBoot.js';
import { createButton } from '../shared/Button.js';
import { getLang } from '../shared/i18n.js';
import { createCallout } from '../shared/ui.js';
import { openBecomeDonorModal } from '../shared/becomeDonorModal.js';

const DIVISIONS = ['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const SVG_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  personFill: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4.2 3.6-7 8-7s8 2.8 8 7z"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-2.5h6L17 8h3a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9.5A1.5 1.5 0 0 1 4 8z"/><circle cx="12" cy="13.5" r="3.2"/></svg>',
  gallery: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-4.5-4.5L7 20"/></svg>',
  errorCircle: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16.2" r="0.6" fill="currentColor" stroke="none"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5.1"/></svg>',
  radioUnchecked: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="9"/></svg>',
  checkMini: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>',
};

function resolveInitialDistrict() {
  try {
    const q = (new URLSearchParams(window.location.search).get('district') || '').trim().toLowerCase();
    if (!q) return null;
    return DISTRICTS.find((d) => d.id === q || d.nameEn.toLowerCase() === q) || null;
  } catch {
    return null;
  }
}

async function mockSubmitDonorAccount(payload) {
  await new Promise((r) => setTimeout(r, 600));
  return { ok: true, id: `demo-${Date.now()}`, ...payload };
}

function stitchDonorHeroSvg() {
  return `
    <svg viewBox="0 0 1280 330" preserveAspectRatio="xMidYMid meet" class="bp-r02-hero__svg" aria-hidden="true">
      <defs>
        <linearGradient id="ndArmSkin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FAD4B8"></stop>
          <stop offset="55%" stop-color="#F1B58E"></stop>
          <stop offset="100%" stop-color="#DD9568"></stop>
        </linearGradient>
        <linearGradient id="ndBloodGrad" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="#E11D38"></stop>
          <stop offset="55%" stop-color="#B9001B"></stop>
          <stop offset="100%" stop-color="#7A0C20"></stop>
        </linearGradient>
        <linearGradient id="ndBagPouch" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.94"></stop>
          <stop offset="100%" stop-color="#E2E8F0" stop-opacity="0.88"></stop>
        </linearGradient>
        <linearGradient id="ndFadeLeft" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style="stop-color: var(--bg); stop-opacity: 1"></stop>
          <stop offset="32%" style="stop-color: var(--bg); stop-opacity: 0.96"></stop>
          <stop offset="42%" style="stop-color: var(--bg); stop-opacity: 0.40"></stop>
          <stop offset="50%" style="stop-color: var(--bg); stop-opacity: 0"></stop>
        </linearGradient>
        <linearGradient id="ndFadeBottom" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style="stop-color: var(--bg); stop-opacity: 0"></stop>
          <stop offset="65%" style="stop-color: var(--bg); stop-opacity: 0.65"></stop>
          <stop offset="100%" style="stop-color: var(--bg); stop-opacity: 1"></stop>
        </linearGradient>
        <linearGradient id="ndFadeRight" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style="stop-color: var(--bg); stop-opacity: 0"></stop>
          <stop offset="100%" style="stop-color: var(--bg); stop-opacity: 1"></stop>
        </linearGradient>
        <linearGradient id="ndTopbarCast" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#66081F" stop-opacity="0.26"></stop>
          <stop offset="45%" stop-color="#66081F" stop-opacity="0.10"></stop>
          <stop offset="100%" stop-color="#66081F" stop-opacity="0"></stop>
        </linearGradient>
        <filter id="ndSoftShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#7A0C20" flood-opacity="0.13"></feDropShadow>
        </filter>
        <filter id="ndGroundBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8"></feGaussianBlur>
        </filter>
        <clipPath id="forearm-cast-clip">
          <path d="M688 8 L722 26 L650 166 C644 178, 636 196, 624 212 C608 230, 582 232, 566 218 C553 207, 552 188, 565 171 C577 156, 598 153, 614 142 L688 8 Z"></path>
        </clipPath>
        <clipPath id="bag-blood-clip">
          <rect x="13" y="42" width="102" height="122" rx="14"></rect>
        </clipPath>
      </defs>

      <ellipse cx="1095" cy="182" rx="108" ry="96" fill="#C30121" opacity="0.08"></ellipse>
      <ellipse cx="865" cy="188" rx="135" ry="78" fill="#C30121" opacity="0.05"></ellipse>

      <ellipse cx="588" cy="240" rx="52" ry="11" fill="#7A0C20" opacity="0.11" filter="url(#ndGroundBlur)"></ellipse>
      <ellipse cx="835" cy="252" rx="108" ry="12" fill="#7A0C20" opacity="0.09" filter="url(#ndGroundBlur)"></ellipse>
      <ellipse cx="1100" cy="268" rx="64" ry="13" fill="#66081F" opacity="0.13" filter="url(#ndGroundBlur)"></ellipse>

      <g id="donor-arm-base" filter="url(#ndSoftShadow)">
        <path d="M688 8 L722 26 L650 166 C644 178, 636 196, 624 212 C608 230, 582 232, 566 218 C553 207, 552 188, 565 171 C577 156, 598 153, 614 142 L688 8 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.3"></path>
        <path d="M686 48 L630 152" fill="none" stroke="#DC9369" stroke-width="1.8" stroke-linecap="round" opacity="0.45"></path>
        <rect x="640" y="52" width="90" height="32" fill="url(#ndTopbarCast)" clip-path="url(#forearm-cast-clip)"></rect>
      </g>

      <g id="heart-stress-ball" filter="url(#ndSoftShadow)">
        <path d="M588 164 C580 152, 562 156, 562 172 C562 188, 582 201, 594 207 C606 201, 626 188, 626 172 C626 156, 608 152, 600 164 C597 168, 591 168, 588 164 Z" fill="url(#ndBloodGrad)" stroke="#7A0C20" stroke-width="1.3"></path>
        <path d="M572 166 C574 161, 580 161, 584 165" fill="none" stroke="#FFA3AE" stroke-width="2.2" stroke-linecap="round" opacity="0.78"></path>
      </g>

      <g id="donor-hand-squeeze">
        <path d="M568 172 C558 174, 551 182, 553 190 C555 197, 564 198, 571 192 C576 187, 576 178, 573 173 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.3"></path>
        <path d="M563 194 C560 202, 563 211, 570 213 C576 215, 581 209, 581 200 C581 194, 577 189, 572 189 C567 189, 564 191, 563 194 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
        <path d="M577 196 C575 205, 578 216, 585 218 C591 219, 596 212, 596 202 C596 195, 592 191, 586 191 C581 191, 578 193, 577 196 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
        <path d="M591 194 C589 203, 592 213, 599 215 C605 216, 610 209, 610 200 C610 193, 606 189, 600 189 C595 189, 592 191, 591 194 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
        <path d="M604 190 C602 198, 605 207, 611 208 C617 209, 621 203, 621 195 C621 189, 617 185, 612 185 C608 185, 605 187, 604 190 Z" fill="url(#ndArmSkin)" stroke="#CC8258" stroke-width="1.25"></path>
        <ellipse cx="572" cy="194" rx="2.4" ry="1.6" fill="#FFE7D6" opacity="0.72"></ellipse>
        <ellipse cx="586" cy="196" rx="2.5" ry="1.7" fill="#FFE7D6" opacity="0.72"></ellipse>
        <ellipse cx="600" cy="194" rx="2.4" ry="1.6" fill="#FFE7D6" opacity="0.72"></ellipse>
        <ellipse cx="612" cy="190" rx="2.2" ry="1.5" fill="#FFE7D6" opacity="0.72"></ellipse>
        <path d="M546 181 Q542 191 548 201" fill="none" stroke="#C4001D" stroke-width="1.6" stroke-linecap="round" opacity="0.45"></path>
        <path d="M540 185 Q537 192 542 199" fill="none" stroke="#C4001D" stroke-width="1.3" stroke-linecap="round" opacity="0.28"></path>
      </g>

      <g transform="translate(662, 102) rotate(29)">
        <path d="M-1 -31 Q1 -23, 0 -19" fill="none" stroke="#64748B" stroke-width="1.6" stroke-linecap="round" opacity="0.26"></path>
        <ellipse cx="0" cy="-20" rx="2.8" ry="1.6" fill="#7A0C20" opacity="0.34"></ellipse>
        <rect x="-17" y="-17" width="34" height="8.5" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9" opacity="0.9"></rect>
        <path d="M-1.3 -11 L-0.6 -20.5 L0.6 -20.5 L1.3 -11 Z" fill="#E2E8F0" stroke="#334155" stroke-width="0.85"></path>
        <line x1="-0.2" y1="-12" x2="-0.2" y2="-20" stroke="#FFFFFF" stroke-width="0.75"></line>
      </g>

      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M662 102 C656 116, 650 132, 646 148 C642 164, 637 176, 634 188 C629 206, 624 226, 623 238 C622 250, 636 250, 646 234 L676 184 C684 170, 696 196, 706 208 C726 230, 774 186, 808 142 C832 110, 828 80, 804 76 C788 73, 779 90, 777 99 C771 83, 756 78, 744 88 C726 102, 742 152, 778 196 C810 236, 870 248, 910 222 C938 204, 936 164, 912 158 C899 155, 892 166, 890 173 C885 162, 872 160, 864 170 C852 184, 872 214, 910 214 C948 214, 962 180, 964 128 C966 72, 998 44, 1028 54 C1048 61, 1058 82, 1062 108" stroke="#7A0C20" stroke-width="7.5" opacity="0.10" transform="translate(0, 3)"></path>
        <path id="blood-pipe" d="M662 102 C656 116, 650 132, 646 148 C642 164, 637 176, 634 188 C629 206, 624 226, 623 238 C622 250, 636 250, 646 234 L676 184 C684 170, 696 196, 706 208 C726 230, 774 186, 808 142 C832 110, 828 80, 804 76 C788 73, 779 90, 777 99 C771 83, 756 78, 744 88 C726 102, 742 152, 778 196 C810 236, 870 248, 910 222 C938 204, 936 164, 912 158 C899 155, 892 166, 890 173 C885 162, 872 160, 864 170 C852 184, 872 214, 910 214 C948 214, 962 180, 964 128 C966 72, 998 44, 1028 54 C1048 61, 1058 82, 1062 108" stroke="#C4001D" stroke-width="5"></path>
        <path d="M662 102 C656 116, 650 132, 646 148 C642 164, 637 176, 634 188 C629 206, 624 226, 623 238 C622 250, 636 250, 646 234 L676 184 C684 170, 696 196, 706 208 C726 230, 774 186, 808 142 C832 110, 828 80, 804 76 C788 73, 779 90, 777 99 C771 83, 756 78, 744 88 C726 102, 742 152, 778 196 C810 236, 870 248, 910 222 C938 204, 936 164, 912 158 C899 155, 892 166, 890 173 C885 162, 872 160, 864 170 C852 184, 872 214, 910 214 C948 214, 962 180, 964 128 C966 72, 998 44, 1028 54 C1048 61, 1058 82, 1062 108" stroke="#FF8A98" stroke-width="1.3" opacity="0.55"></path>
        <path class="bp-r02-pipe-flow" d="M662 102 C656 116, 650 132, 646 148 C642 164, 637 176, 634 188 C629 206, 624 226, 623 238 C622 250, 636 250, 646 234 L676 184 C684 170, 696 196, 706 208 C726 230, 774 186, 808 142 C832 110, 828 80, 804 76 C788 73, 779 90, 777 99 C771 83, 756 78, 744 88 C726 102, 742 152, 778 196 C810 236, 870 248, 910 222 C938 204, 936 164, 912 158 C899 155, 892 166, 890 173 C885 162, 872 160, 864 170 C852 184, 872 214, 910 214 C948 214, 962 180, 964 128 C966 72, 998 44, 1028 54 C1048 61, 1058 82, 1062 108" stroke="#FFE4E6" stroke-width="2" stroke-dasharray="10 22" opacity="0.4"></path>
      </g>

      <g transform="translate(662, 102) rotate(29)">
        <rect x="-17" y="2" width="34" height="8.5" rx="1.6" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="0.9" opacity="0.82"></rect>
        <rect x="-4" y="-12" width="8" height="15" rx="2.5" fill="#1D63B8" stroke="#14498C" stroke-width="1.15"></rect>
        <rect x="-1.8" y="-9.5" width="2" height="10" rx="1" fill="#93C5FD" opacity="0.72"></rect>
      </g>

      <g transform="translate(634, 188) rotate(18)">
        <rect x="-4.5" y="-13" width="9" height="26" rx="3" fill="#1D63B8" stroke="#14498C" stroke-width="1.2"></rect>
        <rect x="-2" y="-10" width="2" height="20" rx="1" fill="#60A5FA" opacity="0.65"></rect>
      </g>

      <g id="blood-bag" transform="translate(1026, 80) rotate(-6)" filter="url(#ndSoftShadow)">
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

        <g clip-path="url(#bag-blood-clip)">
          <path d="M10 66 C24 58, 38 70, 50 62 C62 54, 76 60, 90 56 C102 52, 112 58, 118 66 L118 175 L10 175 Z" fill="url(#ndBloodGrad)"></path>
        </g>

        <path d="M20 56 C18 86, 18 120, 22 148" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.30"></path>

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

      <rect x="0" y="0" width="580" height="330" fill="url(#ndFadeLeft)"></rect>
      <rect x="0" y="278" width="1280" height="52" fill="url(#ndFadeBottom)"></rect>
      <rect x="1220" y="0" width="60" height="330" fill="url(#ndFadeRight)"></rect>
    </svg>
  `;
}

function makeLabeledInput({ id, label, type = 'text', placeholder = '', value = '', options = null, rightIcon = null }) {
  const wrap = document.createElement('div');
  wrap.className = 'bp-r02-field';
  const lbl = document.createElement('label');
  lbl.className = 'bp-r02-label';
  lbl.htmlFor = id;
  lbl.textContent = label;

  const inputWrap = document.createElement('div');
  inputWrap.className = 'bp-r02-input-wrap';

  let input;
  if (options) {
    input = document.createElement('select');
    input.id = id;
    input.className = 'bp-r02-input bp-r02-select';
    options.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      input.appendChild(opt);
    });
    if (value) input.value = value;
  } else {
    input = document.createElement('input');
    input.id = id;
    input.type = type;
    input.className = 'bp-r02-input';
    input.placeholder = placeholder;
    if (value) input.value = value;
  }
  inputWrap.appendChild(input);

  let iconEl = null;
  if (rightIcon) {
    iconEl = document.createElement('span');
    iconEl.className = 'bp-r02-input-icon';
    iconEl.innerHTML = rightIcon;
    iconEl.hidden = true;
    inputWrap.appendChild(iconEl);
  }

  const msg = document.createElement('span');
  msg.className = 'bp-r02-msg';
  msg.setAttribute('aria-live', 'polite');
  wrap.append(lbl, inputWrap, msg);
  return { el: wrap, input, msg, iconEl };
}

function makeCustomCheckBox(checked = false) {
  const box = document.createElement('span');
  box.className = `bp-r02-round-check${checked ? ' is-checked' : ''}`;
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = checked ? SVG_ICONS.checkMini : '';
  return box;
}

function renderGive(main) {
  const shell = main.closest('.bp-shell');
  if (shell) shell.classList.add('bp-page-give');

  const bn = getLang() === 'bn';
  const initialDist = resolveInitialDistrict();

  // 1. Full-bleed blush-rose Hero Band tucked behind transparent TopBar
  const heroBand = document.createElement('section');
  heroBand.className = 'bp-r02-hero';
  heroBand.setAttribute('aria-labelledby', 'r02-hero-title');

  const heroGlow = document.createElement('div');
  heroGlow.className = 'bp-r02-hero__glow';
  heroGlow.setAttribute('aria-hidden', 'true');

  const heroArtWrap = document.createElement('div');
  heroArtWrap.className = 'bp-r02-hero__art-wrap';
  heroArtWrap.setAttribute('aria-hidden', 'true');
  heroArtWrap.innerHTML = stitchDonorHeroSvg();

  const heroInner = document.createElement('div');
  heroInner.className = 'bp-r02-hero__inner';

  const crumbRow = document.createElement('div');
  crumbRow.className = 'bp-r02-crumb-row';

  const backBtn = document.createElement('a');
  backBtn.className = 'bp-breadcrumb__back bp-r02-back';
  backBtn.href = ROUTES.home;
  backBtn.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
  backBtn.innerHTML = SVG_ICONS.back;

  const crumb = document.createElement('nav');
  crumb.className = 'bp-r02-crumb';
  crumb.setAttribute('aria-label', 'Breadcrumb');
  const cBack = document.createElement('a');
  cBack.className = 'bp-breadcrumb__link';
  cBack.href = ROUTES.home;
  cBack.textContent = bn ? 'ফিরে যান' : 'Back';
  const s1 = document.createElement('span');
  s1.className = 'bp-breadcrumb__sep';
  s1.textContent = '/';
  const cBecome = document.createElement('button');
  cBecome.type = 'button';
  cBecome.className = 'bp-breadcrumb__link bp-r02-crumb-btn';
  cBecome.textContent = bn ? 'রক্তদাতা হোন' : 'Become a donor';
  cBecome.addEventListener('click', () => openBecomeDonorModal(cBecome));
  const s2 = document.createElement('span');
  s2.className = 'bp-breadcrumb__sep';
  s2.textContent = '/';
  const cCurr = document.createElement('span');
  cCurr.className = 'bp-breadcrumb__curr';
  cCurr.setAttribute('aria-current', 'page');
  cCurr.textContent = bn ? 'সাধারণ রক্তদাতা' : 'Normal donor';
  crumb.append(cBack, s1, cBecome, s2, cCurr);
  crumbRow.append(backBtn, crumb);

  const heroCopy = document.createElement('div');
  heroCopy.className = 'bp-r02-hero__copy';
  const h1 = document.createElement('h1');
  h1.id = 'r02-hero-title';
  h1.className = 'bp-r02-hero__title';
  h1.textContent = bn ? 'সাধারণ রক্তদাতা' : 'Normal donor';
  const lead = document.createElement('p');
  lead.className = 'bp-r02-hero__lead';
  lead.textContent = bn
    ? 'একটি সহজ নিবন্ধন আপনাকে কাছের জরুরি রক্তের প্রয়োজনে খুঁজে পেতে সাহায্য করে।'
    : 'One quiet registration puts you on the map for someone nearby when every minute counts.';
  heroCopy.append(h1, lead);

  heroInner.append(crumbRow, heroCopy);
  heroBand.append(heroGlow, heroArtWrap, heroInner);
  main.appendChild(heroBand);

  // 2. Two-column Layout: Left 4-section white card + Right sticky stepper sidebar
  const layout = document.createElement('div');
  layout.className = 'bp-r02-layout';

  const formCard = document.createElement('form');
  formCard.className = 'bp-r02-card';
  formCard.noValidate = true;

  const stepPills = [];
  const headBadges = [];

  function setStep(num) {
    stepPills.forEach((p, idx) => {
      p.classList.toggle('is-active', idx + 1 === num);
    });
    headBadges.forEach((b, idx) => {
      b.classList.toggle('is-active', idx + 1 === num);
    });
  }

  function makeSectionHead(num, titleText, rightEl = null) {
    const row = document.createElement('div');
    row.className = 'bp-r02-sec-head';
    const left = document.createElement('div');
    left.className = 'bp-r02-sec-title-wrap';
    const badge = document.createElement('span');
    badge.className = `bp-r02-step-num${num === 1 ? ' is-active' : ''}`;
    badge.textContent = String(num);
    headBadges.push(badge);
    const h = document.createElement('h2');
    h.className = 'bp-r02-sec-title';
    h.textContent = titleText;
    left.append(badge, h);
    row.appendChild(left);
    if (rightEl) row.appendChild(rightEl);
    return { row, badge };
  }

  // --- Section 1: Account ---
  const sec1 = document.createElement('section');
  sec1.className = 'bp-r02-sec';
  sec1.id = 'r02-sec-1';
  const s1Head = makeSectionHead(1, bn ? 'অ্যাকাউন্ট' : 'Account');

  const photoBar = document.createElement('div');
  photoBar.className = 'bp-r02-photo-bar';
  const photoLeft = document.createElement('div');
  photoLeft.className = 'bp-r02-photo-bar__left';
  const avatar = document.createElement('span');
  avatar.className = 'bp-r02-photo-avatar';
  avatar.innerHTML = SVG_ICONS.personFill;
  const photoCopy = document.createElement('div');
  const pTitle = document.createElement('strong');
  pTitle.textContent = bn ? 'প্রোফাইল ছবি' : 'Profile photo';
  const pOpt = document.createElement('small');
  pOpt.textContent = bn ? 'ঐচ্ছিক' : 'Optional';
  photoCopy.append(pTitle, pOpt);
  photoLeft.append(avatar, photoCopy);

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.hidden = true;
  fileInput.addEventListener('change', () => {
    const f = fileInput.files && fileInput.files[0];
    if (f) pOpt.textContent = f.name;
  });

  const photoBtns = document.createElement('div');
  photoBtns.className = 'bp-r02-photo-bar__btns';
  const camBtn = document.createElement('button');
  camBtn.type = 'button';
  camBtn.className = 'bp-r02-mini-btn';
  camBtn.innerHTML = `${SVG_ICONS.camera}<span>${bn ? 'ক্যামেরা' : 'Camera'}</span>`;
  camBtn.addEventListener('click', () => { fileInput.setAttribute('capture', 'user'); fileInput.click(); });
  const galBtn = document.createElement('button');
  galBtn.type = 'button';
  galBtn.className = 'bp-r02-mini-btn';
  galBtn.innerHTML = `${SVG_ICONS.gallery}<span>${bn ? 'গ্যালারি' : 'Gallery'}</span>`;
  galBtn.addEventListener('click', () => { fileInput.removeAttribute('capture'); fileInput.click(); });
  photoBtns.append(camBtn, galBtn, fileInput);
  photoBar.append(photoLeft, photoBtns);

  const s1Grid = document.createElement('div');
  s1Grid.className = 'bp-r02-grid-2';
  const nameF = makeLabeledInput({ id: 'r02-name', label: bn ? 'পূর্ণ নাম' : 'Full name', placeholder: bn ? 'আপনার পূর্ণ নাম লিখুন' : 'Enter your full name' });
  const emailF = makeLabeledInput({ id: 'r02-email', label: bn ? 'ইমেইল' : 'Email', type: 'email', placeholder: 'you@example.com' });
  const phoneF = makeLabeledInput({ id: 'r02-phone', label: bn ? 'প্রাথমিক ফোন' : 'Primary phone', type: 'tel', placeholder: '01XXXXXXXXX' });
  const phone2F = makeLabeledInput({ id: 'r02-phone2', label: bn ? 'বিকল্প ফোন (ঐচ্ছিক)' : 'Secondary phone (optional)', type: 'tel', placeholder: '01XXXXXXXXX' });
  const passF = makeLabeledInput({ id: 'r02-pass', label: bn ? 'পাসওয়ার্ড' : 'Password', type: 'password', placeholder: '••••••••' });
  const confF = makeLabeledInput({
    id: 'r02-conf',
    label: bn ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm password',
    type: 'password',
    placeholder: '••••••••',
    rightIcon: SVG_ICONS.errorCircle,
  });
  s1Grid.append(nameF.el, emailF.el, phoneF.el, phone2F.el, passF.el, confF.el);
  sec1.append(s1Head.row, photoBar, s1Grid);
  sec1.addEventListener('focusin', () => setStep(1));

  // --- Section 2: Personal and blood ---
  const sec2 = document.createElement('section');
  sec2.className = 'bp-r02-sec';
  sec2.id = 'r02-sec-2';
  const s2Head = makeSectionHead(2, bn ? 'ব্যক্তিগত ও রক্তের তথ্য' : 'Personal and blood');

  const s2Grid = document.createElement('div');
  s2Grid.className = 'bp-r02-grid-2';
  const ageF = makeLabeledInput({ id: 'r02-age', label: bn ? 'বয়স' : 'Age', type: 'number', placeholder: '18–65' });

  let gender = 'male';
  const genderWrap = document.createElement('div');
  genderWrap.className = 'bp-r02-field';
  const genderLbl = document.createElement('span');
  genderLbl.className = 'bp-r02-label';
  genderLbl.textContent = bn ? 'লিঙ্গ' : 'Gender';
  const genderRow = document.createElement('div');
  genderRow.className = 'bp-r02-pill-pair';
  genderRow.setAttribute('role', 'radiogroup');
  genderRow.setAttribute('aria-label', bn ? 'লিঙ্গ' : 'Gender');
  const gMale = document.createElement('button');
  gMale.type = 'button';
  gMale.className = 'bp-r02-toggle-pill is-selected';
  gMale.setAttribute('aria-pressed', 'true');
  gMale.textContent = bn ? 'পুরুষ' : 'Male';
  const gFemale = document.createElement('button');
  gFemale.type = 'button';
  gFemale.className = 'bp-r02-toggle-pill';
  gFemale.setAttribute('aria-pressed', 'false');
  gFemale.textContent = bn ? 'মহিলা' : 'Female';
  gMale.addEventListener('click', () => {
    gender = 'male';
    gMale.classList.add('is-selected');
    gMale.setAttribute('aria-pressed', 'true');
    gFemale.classList.remove('is-selected');
    gFemale.setAttribute('aria-pressed', 'false');
  });
  gFemale.addEventListener('click', () => {
    gender = 'female';
    gFemale.classList.add('is-selected');
    gFemale.setAttribute('aria-pressed', 'true');
    gMale.classList.remove('is-selected');
    gMale.setAttribute('aria-pressed', 'false');
  });
  genderRow.append(gMale, gFemale);
  genderWrap.append(genderLbl, genderRow);

  const bgOpts = [{ value: '', label: bn ? 'রক্তের গ্রুপ বেছে নিন' : 'Select blood group' }, ...BLOOD_GROUPS.map((g) => ({ value: g, label: g }))];
  const bgF = makeLabeledInput({ id: 'r02-bg', label: bn ? 'রক্তের গ্রুপ' : 'Blood group', options: bgOpts });
  const bgConfF = makeLabeledInput({
    id: 'r02-bg-conf',
    label: bn ? 'রক্তের গ্রুপ নিশ্চিত করুন' : 'Confirm blood group',
    options: [{ value: '', label: bn ? 'রক্তের গ্রুপ নিশ্চিত করুন' : 'Confirm blood group' }, ...BLOOD_GROUPS.map((g) => ({ value: g, label: g }))],
  });

  const lockNote = document.createElement('p');
  lockNote.className = 'bp-r02-lock-note';
  lockNote.innerHTML = `<span class="bp-r02-lock-icon">${SVG_ICONS.lock}</span><span>${bn ? 'সংরক্ষণের পর লক থাকবে। শুধু অ্যাডমিন পরিবর্তন করতে পারবেন।' : 'Locked after saving. Only an admin can change it.'}</span>`;

  s2Grid.append(ageF.el, genderWrap, bgF.el, bgConfF.el);
  sec2.append(s2Head.row, s2Grid, lockNote);
  sec2.addEventListener('focusin', () => setStep(2));

  // --- Section 3: Where you are (Student / Civilian pill toggle) ---
  const sec3 = document.createElement('section');
  sec3.className = 'bp-r02-sec';
  sec3.id = 'r02-sec-3';
  let role = 'civilian';
  const roleSwitch = document.createElement('div');
  roleSwitch.className = 'bp-r02-seg-switch';
  roleSwitch.setAttribute('role', 'tablist');
  const rStu = document.createElement('button');
  rStu.type = 'button';
  rStu.setAttribute('role', 'tab');
  rStu.setAttribute('aria-selected', 'false');
  rStu.className = 'bp-r02-seg-btn';
  rStu.textContent = bn ? 'শিক্ষার্থী' : 'Student';
  const rCiv = document.createElement('button');
  rCiv.type = 'button';
  rCiv.setAttribute('role', 'tab');
  rCiv.setAttribute('aria-selected', 'true');
  rCiv.className = 'bp-r02-seg-btn is-selected';
  rCiv.textContent = bn ? 'সাধারণ' : 'Civilian';
  roleSwitch.append(rStu, rCiv);

  const s3Head = makeSectionHead(3, bn ? 'আপনার অবস্থান' : 'Where you are', roleSwitch);
  const locHost = document.createElement('div');
  locHost.className = 'bp-r02-loc-host';

  const divF = makeLabeledInput({
    id: 'r02-div',
    label: bn ? 'বিভাগ' : 'Division',
    options: DIVISIONS.map((d) => ({ value: d, label: d })),
    value: initialDist ? initialDist.division : 'Dhaka',
  });
  const zilaF = makeLabeledInput({
    id: 'r02-zila',
    label: bn ? 'জেলা' : 'Zila',
    options: DISTRICTS.map((d) => ({ value: d.nameEn, label: bn && d.nameBn ? d.nameBn : d.nameEn })),
    value: initialDist ? initialDist.nameEn : 'Dhaka',
  });
  const upzF = makeLabeledInput({ id: 'r02-upz', label: bn ? 'উপজেলা' : 'Upazila', placeholder: bn ? 'যেমন: মিরপুর' : 'e.g. Mirpur' });
  const villageF = makeLabeledInput({ id: 'r02-village', label: bn ? 'গ্রাম / এলাকা' : 'Village', placeholder: bn ? 'গ্রাম / এলাকা লিখুন' : 'Enter village / area' });

  const stuInstF = makeLabeledInput({ id: 'r02-stu-inst', label: bn ? 'শিক্ষাপ্রতিষ্ঠান' : 'Institute', placeholder: bn ? 'প্রতিষ্ঠানের নাম লিখুন' : 'Enter institute name' });
  const stuDeptF = makeLabeledInput({ id: 'r02-stu-dept', label: bn ? 'বিভাগ' : 'Department', placeholder: bn ? 'বিভাগ লিখুন' : 'Enter department' });
  const stuBatchF = makeLabeledInput({ id: 'r02-stu-batch', label: bn ? 'ব্যাচ' : 'Batch', placeholder: bn ? 'ব্যাচ লিখুন' : 'Enter batch' });
  const stuClassF = makeLabeledInput({ id: 'r02-stu-class', label: bn ? 'শ্রেণি' : 'Class', placeholder: bn ? 'শ্রেণি লিখুন' : 'Enter class' });

  divF.input.addEventListener('change', () => {
    const first = DISTRICTS.find((d) => d.division === divF.input.value);
    if (first) zilaF.input.value = first.nameEn;
  });

  function renderLocFields() {
    locHost.innerHTML = '';
    if (role === 'civilian') {
      const top3 = document.createElement('div');
      top3.className = 'bp-r02-grid-3';
      top3.append(divF.el, zilaF.el, upzF.el);
      locHost.append(top3, villageF.el);
    } else {
      const row1 = document.createElement('div');
      row1.className = 'bp-r02-grid-2';
      row1.append(stuInstF.el, stuDeptF.el);
      const row2 = document.createElement('div');
      row2.className = 'bp-r02-grid-2';
      row2.append(stuBatchF.el, stuClassF.el);
      locHost.append(row1, row2);
    }
  }
  rStu.addEventListener('click', () => {
    role = 'student';
    rStu.classList.add('is-selected');
    rStu.setAttribute('aria-selected', 'true');
    rCiv.classList.remove('is-selected');
    rCiv.setAttribute('aria-selected', 'false');
    renderLocFields();
  });
  rCiv.addEventListener('click', () => {
    role = 'civilian';
    rCiv.classList.add('is-selected');
    rCiv.setAttribute('aria-selected', 'true');
    rStu.classList.remove('is-selected');
    rStu.setAttribute('aria-selected', 'false');
    renderLocFields();
  });
  renderLocFields();
  sec3.append(s3Head.row, locHost);
  sec3.addEventListener('focusin', () => setStep(3));

  // --- Section 4: Donation history and intent ---
  const sec4 = document.createElement('section');
  sec4.className = 'bp-r02-sec';
  sec4.id = 'r02-sec-4';
  const s4Head = makeSectionHead(4, bn ? 'রক্তদানের ইতিহাস ও উদ্দেশ্য' : 'Donation history and intent');

  let neverDonated = false;
  const histGrid = document.createElement('div');
  histGrid.className = 'bp-r02-grid-2';
  const lastDateF = makeLabeledInput({ id: 'r02-last', label: bn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last donation date', type: 'date' });

  const neverCard = document.createElement('button');
  neverCard.type = 'button';
  neverCard.className = 'bp-r02-choice-card bp-r02-choice-card--single';
  neverCard.setAttribute('aria-pressed', 'false');
  const neverCheck = makeCustomCheckBox(false);
  const neverLabel = document.createElement('span');
  neverLabel.textContent = bn ? 'আমি কখনো রক্ত দিইনি' : 'I have never donated';
  neverCard.append(neverCheck, neverLabel);
  neverCard.addEventListener('click', () => {
    neverDonated = !neverDonated;
    neverCard.classList.toggle('is-selected', neverDonated);
    neverCard.setAttribute('aria-pressed', String(neverDonated));
    neverCheck.classList.toggle('is-checked', neverDonated);
    neverCheck.innerHTML = neverDonated ? SVG_ICONS.checkMini : '';
    lastDateF.input.disabled = neverDonated;
    if (neverDonated) lastDateF.input.value = '';
  });
  histGrid.append(lastDateF.el, neverCard);

  let intent = 'both';
  const intentWrap = document.createElement('div');
  intentWrap.className = 'bp-r02-field';
  const intentLbl = document.createElement('span');
  intentLbl.className = 'bp-r02-label';
  intentLbl.textContent = bn ? 'উদ্দেশ্য' : 'Intent';
  const intentGrid = document.createElement('div');
  intentGrid.className = 'bp-r02-grid-2';
  intentGrid.setAttribute('role', 'radiogroup');
  intentGrid.setAttribute('aria-label', bn ? 'উদ্দেশ্য' : 'Intent');

  const intBoth = document.createElement('button');
  intBoth.type = 'button';
  intBoth.className = 'bp-r02-choice-card is-selected';
  intBoth.setAttribute('aria-pressed', 'true');
  const intBothTxt = document.createElement('span');
  intBothTxt.textContent = bn ? 'রক্তদান ও অনুরোধ দুটোই' : 'Donate & Request Blood';
  const intBothIcon = document.createElement('span');
  intBothIcon.className = 'bp-r02-intent-icon is-checked';
  intBothIcon.innerHTML = SVG_ICONS.checkCircle;
  intBoth.append(intBothTxt, intBothIcon);

  const intReq = document.createElement('button');
  intReq.type = 'button';
  intReq.className = 'bp-r02-choice-card';
  intReq.setAttribute('aria-pressed', 'false');
  const intReqTxt = document.createElement('span');
  intReqTxt.textContent = bn ? 'শুধু রক্তের অনুরোধ' : 'Only Request Blood';
  const intReqIcon = document.createElement('span');
  intReqIcon.className = 'bp-r02-intent-icon';
  intReqIcon.innerHTML = SVG_ICONS.radioUnchecked;
  intReq.append(intReqTxt, intReqIcon);

  function setIntent(next) {
    intent = next;
    const isBoth = next === 'both';
    intBoth.classList.toggle('is-selected', isBoth);
    intBoth.setAttribute('aria-pressed', String(isBoth));
    intBothIcon.classList.toggle('is-checked', isBoth);
    intBothIcon.innerHTML = isBoth ? SVG_ICONS.checkCircle : SVG_ICONS.radioUnchecked;

    intReq.classList.toggle('is-selected', !isBoth);
    intReq.setAttribute('aria-pressed', String(!isBoth));
    intReqIcon.classList.toggle('is-checked', !isBoth);
    intReqIcon.innerHTML = !isBoth ? SVG_ICONS.checkCircle : SVG_ICONS.radioUnchecked;
  }
  intBoth.addEventListener('click', () => setIntent('both'));
  intReq.addEventListener('click', () => setIntent('request'));
  intentGrid.append(intBoth, intReq);
  intentWrap.append(intentLbl, intentGrid);

  const agreeWrap = document.createElement('label');
  agreeWrap.className = 'bp-r02-agree-card';
  const agreeCb = document.createElement('input');
  agreeCb.type = 'checkbox';
  agreeCb.className = 'bp-r02-agree-input';
  const agreeVisual = makeCustomCheckBox(false);
  const agreeText = document.createElement('span');
  agreeText.textContent = bn ? 'আমি শর্তাবলী ও গোপনীয়তা নীতিতে সম্মত।' : 'I agree to the Terms and Privacy Policy';
  agreeCb.addEventListener('change', () => {
    agreeVisual.classList.toggle('is-checked', agreeCb.checked);
    agreeVisual.innerHTML = agreeCb.checked ? SVG_ICONS.checkMini : '';
  });
  agreeWrap.append(agreeCb, agreeVisual, agreeText);

  const submitMain = createButton({ label: bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account', variant: 'primary' });
  submitMain.type = 'submit';
  submitMain.classList.add('bp-r02-submit');

  const statusHost = document.createElement('div');
  statusHost.setAttribute('aria-live', 'polite');

  sec4.append(s4Head.row, histGrid, intentWrap, agreeWrap, submitMain, statusHost);
  sec4.addEventListener('focusin', () => setStep(4));

  // Right sticky stepper sidebar
  const sidebar = document.createElement('aside');
  sidebar.className = 'bp-r02-sidebar';
  sidebar.setAttribute('aria-label', bn ? 'ফর্মের ধাপ' : 'Form progress');
  const stepList = document.createElement('ol');
  stepList.className = 'bp-r02-side-list';

  const stepNames = [
    bn ? 'অ্যাকাউন্ট' : 'Account',
    bn ? 'ব্যক্তিগত ও রক্তের তথ্য' : 'Personal and blood',
    bn ? 'আপনার অবস্থান' : 'Where you are',
    bn ? 'রক্তদানের ইতিহাস ও উদ্দেশ্য' : 'Donation history and intent',
  ];
  const sectionsRef = [sec1, sec2, sec3, sec4];
  stepNames.forEach((lbl, idx) => {
    const li = document.createElement('li');
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = `bp-r02-side-step${idx === 0 ? ' is-active' : ''}`;
    pill.innerHTML = `<span class="bp-r02-side-num">${idx + 1}</span><span>${lbl}</span>`;
    pill.addEventListener('click', () => {
      setStep(idx + 1);
      sectionsRef[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    stepPills.push(pill);
    li.appendChild(pill);
    stepList.appendChild(li);
  });

  const submitSide = createButton({ label: bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account', variant: 'primary' });
  submitSide.classList.add('bp-r02-submit');
  submitSide.addEventListener('click', () => formCard.requestSubmit());
  sidebar.append(stepList, submitSide);

  function syncValidation() {
    const p = passF.input.value;
    const c = confF.input.value;
    const mismatch = Boolean(c) && p !== c;
    confF.input.classList.toggle('is-error', mismatch);
    confF.input.setAttribute('aria-invalid', String(mismatch));
    if (confF.iconEl) confF.iconEl.hidden = !mismatch;
    confF.msg.textContent = mismatch ? (bn ? 'পাসওয়ার্ড মেলেনি' : 'Passwords do not match') : '';
    confF.msg.classList.toggle('is-err', mismatch);

    const ready =
      nameF.input.value.trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailF.input.value.trim()) &&
      /^01\d{9}$/.test(phoneF.input.value.replace(/\D/g, '')) &&
      p.length >= 6 && p === c &&
      Boolean(bgF.input.value) && bgF.input.value === bgConfF.input.value &&
      agreeCb.checked;

    submitMain.classList.toggle('is-ready', ready);
    submitSide.classList.toggle('is-ready', ready);
  }
  [nameF.input, emailF.input, phoneF.input, passF.input, confF.input, bgF.input, bgConfF.input, agreeCb].forEach((el) => {
    el.addEventListener('input', syncValidation);
    el.addEventListener('change', syncValidation);
  });
  syncValidation();

  formCard.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    statusHost.innerHTML = '';
    if (!agreeCb.checked || passF.input.value !== confF.input.value || !nameF.input.value.trim()) {
      statusHost.appendChild(createCallout({
        variant: 'warn',
        title: bn ? 'সব আবশ্যিক তথ্য পূরণ করুন' : 'Please complete required fields',
        text: bn ? 'নাম, বৈধ ইমেইল, ১১ ডিজিটের ফোন, মিল থাকা পাসওয়ার্ড, রক্তের গ্রুপ ও সম্মতি দিন।' : 'Enter your name, valid email, 11-digit phone, matching password, blood group, and agree to Terms.',
      }));
      return;
    }
    submitMain.textContent = bn ? 'তৈরি হচ্ছে…' : 'Creating…';
    await mockSubmitDonorAccount({ name: nameF.input.value.trim(), role, intent, district: zilaF.input.value });
    submitMain.textContent = bn ? 'অ্যাকাউন্ট তৈরি করুন' : 'Create account';
    statusHost.appendChild(createCallout({
      title: bn ? 'অ্যাকাউন্ট তৈরি সম্পন্ন (প্রিভিউ)' : 'Account preview complete',
      text: bn
        ? 'রক্তের অনুরোধ ও নোটিফিকেশন BloodPulse অ্যাপ ও ওয়েব অ্যাপে পাবেন।'
        : 'Blood requests and notifications are managed inside the BloodPulse App and Web App.',
    }));
    statusHost.appendChild(createButton({ label: bn ? 'ওয়েব অ্যাপ খুলুন' : 'Open Web App', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }));
  });

  formCard.append(sec1, sec2, sec3, sec4);
  layout.append(formCard, sidebar);
  main.appendChild(layout);
}

bootPage({ activeTab: 'blood', render: renderGive });

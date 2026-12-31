/**
 * Flat-vector "BLOOD CAMPAIGN" hero illustration matching the R11 Stitch reference.
 * Pure inline SVG (zero external assets, aria-hidden decorative art, light & dark friendly).
 */
export function buildCampaignHeroSvg() {
  const wrap = document.createElement('div');
  wrap.className = 'bp-nyv-hero-art';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `<svg viewBox="0 0 560 270" width="560" height="270" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="nyTentRed" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#C8102E"/>
      <stop offset="100%" stop-color="#9B0B24"/>
    </linearGradient>
    <linearGradient id="nySkin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F7C7AE"/>
      <stop offset="100%" stop-color="#EBA98B"/>
    </linearGradient>
    <linearGradient id="nyChair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F7D2D6"/>
      <stop offset="100%" stop-color="#E9B4BC"/>
    </linearGradient>
    <linearGradient id="nyFadeL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#FFF8F7" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#FFF8F7" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- Soft background campus silhouette & trees -->
  <g opacity="0.5">
    <rect x="64" y="64" width="66" height="196" rx="4" fill="#F2D7DA"/>
    <polygon points="97,32 58,66 136,66" fill="#E8C2C7"/>
    <rect x="130" y="96" width="62" height="164" fill="#F5DFE1"/>
    <rect x="84" y="84" width="10" height="18" rx="2" fill="#FFFFFF" opacity="0.65"/>
    <rect x="102" y="84" width="10" height="18" rx="2" fill="#FFFFFF" opacity="0.65"/>
    <rect x="84" y="114" width="10" height="18" rx="2" fill="#FFFFFF" opacity="0.65"/>
    <rect x="102" y="114" width="10" height="18" rx="2" fill="#FFFFFF" opacity="0.65"/>
  </g>

  <!-- Background clock -->
  <circle cx="96" cy="48" r="18" fill="#FFFFFF" stroke="#B78C92" stroke-width="2.5"/>
  <path d="M96 36v12l8 4" stroke="#7A2434" stroke-width="2.2" stroke-linecap="round"/>

  <!-- Left tree -->
  <ellipse cx="48" cy="184" rx="24" ry="26" fill="#ECC9CD"/>
  <rect x="45" y="206" width="6" height="54" rx="3" fill="#C9A2A7"/>

  <!-- Right tree -->
  <ellipse cx="516" cy="186" rx="26" ry="28" fill="#ECC9CD"/>
  <rect x="513" y="210" width="6" height="50" rx="3" fill="#C9A2A7"/>

  <!-- Ground shadow -->
  <rect x="18" y="254" width="524" height="5" rx="2.5" fill="#E5C8CC" opacity="0.75"/>

  <!-- Tent poles -->
  <rect x="182" y="92" width="7" height="162" rx="3" fill="#8C5962"/>
  <rect x="462" y="92" width="7" height="162" rx="3" fill="#8C5962"/>

  <!-- Back tent canopy & striped awning -->
  <polygon points="154,88 214,22 438,22 496,88" fill="#FFFFFF" stroke="#E0C3C7" stroke-width="1.5"/>
  <g>
    <polygon points="164,88 214,24 248,24 214,88" fill="url(#nyTentRed)"/>
    <polygon points="248,24 282,24 264,88 214,88" fill="#FFFDFD"/>
    <polygon points="282,24 316,24 314,88 264,88" fill="url(#nyTentRed)"/>
    <polygon points="316,24 352,24 364,88 314,88" fill="#FFFDFD"/>
    <polygon points="352,24 388,24 414,88 364,88" fill="url(#nyTentRed)"/>
    <polygon points="388,24 424,24 462,88 414,88" fill="#FFFDFD"/>
    <polygon points="424,24 440,24 492,88 462,88" fill="url(#nyTentRed)"/>
  </g>
  <!-- Scalloped valance -->
  <path d="M158 88c0 10 14 14 26 14s26-4 26-14c0 10 14 14 26 14s26-4 26-14c0 10 14 14 26 14s26-4 26-14c0 10 14 14 26 14s26-4 26-14c0 10 14 14 26 14s26-4 26-14c0 10 14 14 26 14s26-4 26-14c0 10 14 14 26 14s22-4 22-14z" fill="#B50E2A"/>

  <!-- Tent Banner -->
  <rect x="242" y="34" width="166" height="28" rx="6" fill="#FFFFFF" stroke="#C8102E" stroke-width="2"/>
  <text x="325" y="53" text-anchor="middle" font-family="Anek Latin, system-ui, sans-serif" font-size="13.5" font-weight="800" letter-spacing="0.8" fill="#A50B25">BLOOD CAMPAIGN</text>

  <!-- Left student holding AB+ bag -->
  <g transform="translate(88, 108)">
    <!-- Legs -->
    <rect x="34" y="102" width="10" height="44" rx="4" fill="#F2E4E4"/>
    <rect x="48" y="102" width="10" height="44" rx="4" fill="#F2E4E4"/>
    <ellipse cx="39" cy="147" rx="8" ry="4" fill="#4B2830"/>
    <ellipse cx="53" cy="147" rx="8" ry="4" fill="#4B2830"/>
    <!-- Skirt -->
    <polygon points="28,74 64,74 70,108 22,108" fill="#6D7D94"/>
    <!-- Shirt & tie -->
    <rect x="30" y="42" width="32" height="36" rx="8" fill="#FFFFFF" stroke="#DFC9CC" stroke-width="1.2"/>
    <polygon points="44,45 48,45 50,64 46,69 42,64" fill="#C8102E"/>
    <!-- Backpack -->
    <rect x="18" y="46" width="15" height="36" rx="6" fill="#B50E2A"/>
    <!-- Hair & Head -->
    <circle cx="46" cy="24" r="16" fill="#4A272D"/>
    <circle cx="47" cy="27" r="12.5" fill="url(#nySkin)"/>
    <circle cx="44" cy="27" r="1.4" fill="#3B1D22"/>
    <circle cx="52" cy="27" r="1.4" fill="#3B1D22"/>
    <path d="M45 32.5c2 2 5 2 6.5 0" stroke="#9D4B43" stroke-width="1.4" stroke-linecap="round"/>
    <!-- Extended arm holding blood bag -->
    <path d="M60 54h18" stroke="url(#nySkin)" stroke-width="7" stroke-linecap="round"/>
    <rect x="76" y="40" width="22" height="32" rx="6" fill="#FFFFFF" stroke="#C8102E" stroke-width="1.8"/>
    <rect x="79" y="50" width="16" height="19" rx="3" fill="#C8102E"/>
    <text x="87" y="63" text-anchor="middle" font-family="Anek Latin, system-ui, sans-serif" font-size="8" font-weight="800" fill="#FFFFFF">AB+</text>
  </g>

  <!-- Center nurse at BloodPulse desk -->
  <g transform="translate(206, 118)">
    <!-- Hair & Head -->
    <circle cx="54" cy="22" r="15" fill="#4A272D"/>
    <circle cx="54" cy="24" r="12" fill="url(#nySkin)"/>
    <circle cx="50" cy="23.5" r="1.3" fill="#3B1D22"/>
    <circle cx="58" cy="23.5" r="1.3" fill="#3B1D22"/>
    <path d="M51 29c1.8 1.6 4.2 1.6 6 0" stroke="#9D4B43" stroke-width="1.4" stroke-linecap="round"/>
    <!-- Nurse scrub -->
    <rect x="36" y="38" width="36" height="44" rx="10" fill="#E8F1FA" stroke="#C1D4E6" stroke-width="1.2"/>
    <path d="M46 42l8 12 8-12" stroke="#C8102E" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <!-- Arm & clipboard/bag -->
    <path d="M68 50h14" stroke="url(#nySkin)" stroke-width="7" stroke-linecap="round"/>
    <rect x="84" y="34" width="22" height="32" rx="6" fill="#FFFFFF" stroke="#C8102E" stroke-width="1.6"/>
    <rect x="87" y="44" width="16" height="18" rx="3" fill="#C8102E"/>
    <text x="95" y="57" text-anchor="middle" font-family="Anek Latin, system-ui, sans-serif" font-size="8" font-weight="800" fill="#FFFFFF">AB+</text>
    <!-- BloodPulse desk -->
    <rect x="4" y="76" width="102" height="60" rx="6" fill="#FFFFFF" stroke="#D9BCC0" stroke-width="2"/>
    <rect x="4" y="76" width="102" height="10" rx="4" fill="#B50E2A"/>
    <!-- Small table badge -->
    <rect x="20" y="96" width="70" height="28" rx="6" fill="#FFF3F4" stroke="#E9C7CC" stroke-width="1.2"/>
    <circle cx="34" cy="110" r="7" fill="#C8102E"/>
    <path d="M34 106.5c0 0-3 3.4-3 5a3 3 0 0 0 6 0c0-1.6-3-5-3-5z" fill="#FFFFFF"/>
    <text x="65" y="113.5" text-anchor="middle" font-family="Anek Latin, system-ui, sans-serif" font-size="8.5" font-weight="800" fill="#4A1A22">BloodPulse</text>
    <!-- Table laptop -->
    <polygon points="18,76 48,76 43,60 22,60" fill="#9AA3B0"/>
  </g>

  <!-- Right donor reclining in chair + IV stand -->
  <g transform="translate(336, 108)">
    <!-- IV Stand -->
    <rect x="114" y="24" width="4" height="122" rx="2" fill="#8C8385"/>
    <rect x="98" y="142" width="36" height="4" rx="2" fill="#8C8385"/>
    <path d="M116 26h-14" stroke="#8C8385" stroke-width="3" stroke-linecap="round"/>
    <!-- Hanging AB+ blood bag -->
    <rect x="91" y="34" width="24" height="36" rx="6" fill="#FFFFFF" stroke="#C8102E" stroke-width="1.8"/>
    <rect x="94" y="45" width="18" height="21" rx="3" fill="#C8102E"/>
    <text x="103" y="59" text-anchor="middle" font-family="Anek Latin, system-ui, sans-serif" font-size="8.5" font-weight="800" fill="#FFFFFF">AB+</text>
    <!-- Tube to donor arm -->
    <path d="M103 70 C103 98, 92 108, 76 102" stroke="#C8102E" stroke-width="2.6" stroke-linecap="round" fill="none"/>

    <!-- Recliner chair base & body -->
    <rect x="26" y="138" width="66" height="8" rx="4" fill="#6F595E"/>
    <rect x="52" y="114" width="14" height="26" rx="3" fill="#8A7075"/>
    <path d="M16 58c0-6 5-10 12-10h12l16 48H96c6 0 10 4 10 10v10H36l-20-58z" fill="url(#nyChair)" stroke="#D9A0A8" stroke-width="1.5"/>

    <!-- Donor character -->
    <circle cx="52" cy="36" r="15" fill="#4A272D"/>
    <circle cx="52" cy="38" r="12.5" fill="url(#nySkin)"/>
    <path d="M46 37c1.4-2 3.2-2 4.6 0M54 37c1.4-2 3.2-2 4.6 0" stroke="#3B1D22" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    <path d="M49 43.5c2 2 5 2 6.5 0" stroke="#9D4B43" stroke-width="1.5" stroke-linecap="round"/>
    <!-- White t-shirt & pants -->
    <path d="M36 52h32l8 42H34z" fill="#FFFFFF" stroke="#E0D2D4" stroke-width="1.2"/>
    <path d="M51 52l4 20" stroke="#C8102E" stroke-width="2" stroke-linecap="round"/>
    <rect x="44" y="64" width="14" height="18" rx="2" fill="#E3EEF9" stroke="#7DA5D4" stroke-width="1.2"/>
    <path d="M36 94h54l10 22H60z" fill="#6E4E55"/>
    <!-- Donor extended arm on armrest -->
    <path d="M62 66c8 12 10 24 22 30" stroke="url(#nySkin)" stroke-width="8" stroke-linecap="round" fill="none"/>
    <rect x="70" y="92" width="10" height="6" rx="2" fill="#FFFFFF" stroke="#C8102E" stroke-width="1"/>
  </g>
</svg>`;
  return wrap;
}

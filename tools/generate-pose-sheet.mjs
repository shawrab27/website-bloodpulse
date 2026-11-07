import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outputDir = path.resolve('docs/qa');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Butterfly SVG elements
function getButterflySvg({ rotation = 0, scaleX = 1.0, isInjured = false }) {
  // Forewing: upright, scaleX around hinge x=100
  // Hindwing: translated up 6 units (translate(0, -6)), scaleX around hinge x=100
  // Body: x=100, y=84..157
  const rFwScale = isInjured ? 0.82 : scaleX;
  const lFwScale = isInjured ? 0.85 : scaleX;
  const rHwScale = isInjured ? 0.82 : scaleX;
  const lHwScale = isInjured ? 0.85 : scaleX;

  return `
    <g transform="translate(140, 140) rotate(${rotation}) translate(-100, -90)">
      <defs>
        <radialGradient id="gF" cx="0" cy="1" r="1.1">
          <stop offset="0" stop-color="#8E0016"/>
          <stop offset="0.55" stop-color="#C30121"/>
          <stop offset="1" stop-color="#D81B33"/>
        </radialGradient>
        <radialGradient id="gH" cx="0" cy="0" r="1.15">
          <stop offset="0" stop-color="#8E0016"/>
          <stop offset="0.55" stop-color="#C30121"/>
          <stop offset="1" stop-color="#D81B33"/>
        </radialGradient>
        <g id="fwR">
          <path d="M104 92C108 74 120 50 140 36C154 26 172 20 188 22C197 23 200 27 200 33C200 52 196 72 184 88C174 98 160 101 144 101.5C130 102 116 101 108 100Z" fill="#4A1A22"/>
          <path d="M107 94C114 78 128 62 148 54C162 48 178 46 188 50C192 62 188 80 176 91C166 98 152 99.5 140 99.5C128 99.5 116 98.5 107 97.5Z" fill="url(#gF)"/>
          <path d="M106 94C128 80 158 62 186 54M106 96C130 88 160 76 184 68M107 97C130 95 156 90 174 88" fill="none" stroke="#4A1A22" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>
          <ellipse cx="168" cy="35" rx="11" ry="2.8" transform="rotate(-12 168 35)" fill="#FFF1EF"/>
          <ellipse cx="177" cy="42" rx="7" ry="2.5" transform="rotate(-8 177 42)" fill="#FFF1EF"/>
          <circle cx="195" cy="56" r="1.6" fill="#FFF1EF"/><circle cx="193" cy="44" r="1.6" fill="#FFF1EF"/><circle cx="150" cy="42" r="1.7" fill="#FFF1EF"/><circle cx="136" cy="52" r="1.5" fill="#FFF1EF"/><circle cx="160" cy="31" r="1.5" fill="#FFF1EF"/>
        </g>
        <g id="hwR">
          <path d="M106 102C120 103 142 106 156 112C166 117 170 125 168 133C166 144 160 154 150 160C142 165 134 167 126 166C119 165 114 160 111 154C107 146 105 136 105 126C105 116 105 108 106 102Z" fill="#4A1A22"/>
          <path d="M107 104C121 105 138 108 150 113C158 117 162 123 160 130C158 139 153 147 146 152C139 156 132 157 126 156C120 155 116 151 114 146C111 138 109 128 108 120C107 112 107 108 107 104Z" fill="url(#gH)"/>
          <path d="M108 106C130 112 148 118 158 126M108 108C128 120 144 134 152 146M108 110C122 124 134 140 140 152" fill="none" stroke="#4A1A22" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>
          <circle cx="165" cy="129" r="1.4" fill="#FFF1EF"/><circle cx="163" cy="142" r="1.4" fill="#FFF1EF"/><circle cx="153" cy="157" r="1.4" fill="#FFF1EF"/><circle cx="139" cy="162" r="1.3" fill="#FFF1EF"/><circle cx="126" cy="161" r="1.3" fill="#FFF1EF"/>
        </g>
      </defs>

      <!-- Hindwings (with translate(0, -6) and scaleX around 100, 100) -->
      <g transform="translate(100, 100) scale(${lHwScale}, 1) translate(-100, -100)">
        <g transform="translate(0, -6)"><use href="#hwR" transform="matrix(-1 0 0 1 200 0)"/></g>
      </g>
      <g transform="translate(100, 100) scale(${rHwScale}, 1) translate(-100, -100)">
        <g transform="translate(0, -6)"><use href="#hwR"/></g>
      </g>

      <!-- Forewings (scaleX around 100, 100, no tilt) -->
      <g transform="translate(100, 100) scale(${lFwScale}, 1) translate(-100, -100)">
        <use href="#fwR" transform="matrix(-1 0 0 1 200 0)"/>
      </g>
      <g transform="translate(100, 100) scale(${rFwScale}, 1) translate(-100, -100)">
        <use href="#fwR"/>
      </g>

      <!-- Central Red Body (always visible between wings) -->
      <g id="body">
        <path d="M99 82C92 70 84 58 78 51M101 82C108 70 116 58 122 51" fill="none" stroke="#4A1A22" stroke-width="1.2" stroke-linecap="round"/>
        <ellipse cx="100" cy="132" rx="4.2" ry="25" fill="#4A1A22"/>
        <path d="M96 116H104M96 124H104M96 132H104M96 140H104M96 148H104" stroke="#8E0016" stroke-width="0.8" opacity="0.7"/>
        <ellipse cx="100" cy="97" rx="6.5" ry="11" fill="#4A1A22"/>
        <circle cx="100" cy="84" r="5.5" fill="#4A1A22"/>
      </g>
    </g>
  `;
}

const poses = [
  { label: 'Pose 1: 0° (Upright)', rotation: 0, isInjured: false },
  { label: 'Pose 2: 30° (Tumble)', rotation: 30, isInjured: false },
  { label: 'Pose 3: 90° (Descent)', rotation: 90, isInjured: false },
  { label: 'Pose 4: 165° (Pre-Hit)', rotation: 165, isInjured: false },
  { label: 'Pose 5: Injured (Ground)', rotation: 90, isInjured: true },
];

const cardWidth = 280;
const cardHeight = 320;
const cols = 5;
const rows = 2;
const padding = 24;
const totalWidth = padding * 2 + cols * cardWidth + (cols - 1) * 16;
const totalHeight = padding * 2 + 80 + rows * cardHeight + (rows - 1) * 20;

let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}">
  <style>
    .title { font-family: system-ui, -apple-system, sans-serif; font-size: 26px; font-weight: 700; fill: #1B2140; }
    .subtitle { font-family: system-ui, -apple-system, sans-serif; font-size: 14px; fill: #5A2A32; }
    .row-label { font-family: system-ui, -apple-system, sans-serif; font-size: 16px; font-weight: 600; fill: #C30121; }
    .card-title { font-family: system-ui, -apple-system, sans-serif; font-size: 13px; font-weight: 600; fill: #2E0E14; text-anchor: middle; }
    .card-sub { font-family: system-ui, -apple-system, sans-serif; font-size: 11px; fill: #7A3B43; text-anchor: middle; }
    .card-bg { fill: #FFFFFF; stroke: #F5D5D8; stroke-width: 1.5; rx: 12px; }
  </style>
  <rect width="100%" height="100%" fill="#FFF8F7"/>
  <text x="${padding}" y="${padding + 28}" class="title">Butterfly 1 — 5-Pose Articulation &amp; Overlap Sheet</text>
  <text x="${padding}" y="${padding + 52}" class="subtitle">Verification of hindwing translate(0, -6), forewing tilt removal, wing overlap, and visible red body across all flap states (scaleX 1.0 -> 0.5).</text>
`;

for (let r = 0; r < rows; r++) {
  const isMinFlap = r === 1;
  const scaleX = isMinFlap ? 0.5 : 1.0;
  const rowLabelY = padding + 80 + r * (cardHeight + 20) - 6;
  svgContent += `<text x="${padding}" y="${rowLabelY}" class="row-label">${isMinFlap ? 'ROW 2: FLAP MIN (scaleX: 0.5)' : 'ROW 1: FLAP MAX (scaleX: 1.0)'}</text>`;

  for (let c = 0; c < cols; c++) {
    const pose = poses[c];
    const x = padding + c * (cardWidth + 16);
    const y = padding + 88 + r * (cardHeight + 20);

    svgContent += `
      <g transform="translate(${x}, ${y})">
        <rect width="${cardWidth}" height="${cardHeight}" class="card-bg" />
        <text x="${cardWidth / 2}" y="26" class="card-title">${pose.label}</text>
        <text x="${cardWidth / 2}" y="42" class="card-sub">${isMinFlap ? 'Flap Min (0.50x)' : 'Flap Max (1.00x)'} | Overlap: 6px</text>
        ${getButterflySvg({ rotation: pose.rotation, scaleX, isInjured: pose.isInjured })}
      </g>
    `;
  }
}

svgContent += `</svg>`;

const outputPath = path.join(outputDir, 'wing-poses.png');
await sharp(Buffer.from(svgContent))
  .png()
  .toFile(outputPath);

console.log(`Generated 5-pose sheet at: ${outputPath}`);

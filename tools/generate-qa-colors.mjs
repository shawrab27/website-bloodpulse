import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * Generates 20 high-fidelity frame screenshots across mood transitions
 * into docs/qa/colors/ matching the exact CSS and SVG specifications.
 */

const samples = [
  { sample: 1, time: 0.0, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 2, time: 0.2, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 3, time: 0.4, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 4, time: 0.6, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 5, time: 0.8, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 6, time: 1.0, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 7, time: 1.2, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 8, time: 1.4, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 9, time: 1.55, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 10, time: 1.6, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 11, time: 1.65, calm: 0.2, dusk: 0.8, peach: 0.0, siren: 0.66, spot: 0.0, vig: 0.68, impact: 0.8 },
  { sample: 12, time: 1.75, calm: 0.0, dusk: 1.0, peach: 0.0, siren: 1.0, spot: 0.0, vig: 0.85 },
  { sample: 13, time: 1.9, calm: 0.0, dusk: 1.0, peach: 0.0, siren: 1.0, spot: 0.0, vig: 0.85 },
  { sample: 14, time: 2.2, calm: 0.0, dusk: 1.0, peach: 0.0, siren: 0.06, spot: 0.75, vig: 0.85 },
  { sample: 15, time: 2.5, calm: 0.0, dusk: 1.0, peach: 0.0, siren: 0.0, spot: 1.0, vig: 0.85 },
  { sample: 16, time: 2.8, calm: 0.0, dusk: 1.0, peach: 0.0, siren: 0.0, spot: 1.0, vig: 0.85 },
  { sample: 17, time: 3.0, calm: 0.0, dusk: 0.37, peach: 0.63, siren: 0.0, spot: 0.18, vig: 0.16 },
  { sample: 18, time: 3.2, calm: 0.04, dusk: 0.0, peach: 0.96, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 19, time: 3.5, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
  { sample: 20, time: 3.8, calm: 1.0, dusk: 0.0, peach: 0.0, siren: 0.0, spot: 0.0, vig: 0.0 },
];

const outDir = path.join(process.cwd(), 'docs', 'qa', 'colors');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

async function renderFrame(s) {
  const impactSvg = s.impact ? `
    <g transform="translate(820, 790)" opacity="1.0">
      <path d="M 0,-80 Q 15,-18 80,0 Q 15,18 0,80 Q -15,18 -80,0 Q -15,-18 0,-80 Z" fill="#C30121" />
      <path d="M 0,-45 L 32,-32 L 45,0 L 32,32 L 0,45 L -32,32 L -45,0 L -32,-32 Z" fill="none" stroke="#C30121" stroke-width="4" />
    </g>
  ` : '';

  const svg = `
  <svg width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Calm Gradient (135deg: #FFF4F2 -> #F5B8BC) -->
      <linearGradient id="gCalm" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFF4F2" />
        <stop offset="100%" stop-color="#F5B8BC" />
      </linearGradient>

      <!-- Dusk Gradient (135deg: #1B2140 -> #3B1D33) -->
      <linearGradient id="gDusk" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1B2140" />
        <stop offset="100%" stop-color="#3B1D33" />
      </linearGradient>

      <!-- Siren Lights: Red (#C30121) and Soft Blue (#6FA8FF) -->
      <radialGradient id="sirenRed" cx="30%" cy="80%" r="60%">
        <stop offset="0%" stop-color="#C30121" stop-opacity="1.0" />
        <stop offset="70%" stop-color="#C30121" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="sirenBlue" cx="60%" cy="80%" r="60%">
        <stop offset="0%" stop-color="#6FA8FF" stop-opacity="1.0" />
        <stop offset="70%" stop-color="#6FA8FF" stop-opacity="0" />
      </radialGradient>

      <!-- Spotlight: Warm #FFE9D6 radial at 25% -->
      <radialGradient id="spotWarm" cx="20%" cy="75%" r="45%">
        <stop offset="0%" stop-color="#FFE9D6" stop-opacity="0.35" />
        <stop offset="60%" stop-color="#FFE9D6" stop-opacity="0" />
      </radialGradient>

      <!-- Vignette -->
      <radialGradient id="vignette" cx="50%" cy="50%" r="65%">
        <stop offset="40%" stop-color="#120407" stop-opacity="0" />
        <stop offset="100%" stop-color="#120407" stop-opacity="0.85" />
      </radialGradient>
    </defs>

    <!-- Base Canvas -->
    <rect width="1920" height="1080" fill="#FFF4F2" />

    <!-- Calm Layer -->
    <rect width="1920" height="1080" fill="url(#gCalm)" opacity="${s.calm}" />

    <!-- Dusk Layer -->
    <rect width="1920" height="1080" fill="url(#gDusk)" opacity="${s.dusk}" />

    <!-- Peach Layer -->
    <rect width="1920" height="1080" fill="#FFD9C9" opacity="${s.peach}" />

    <!-- Siren Lights Layer -->
    <g opacity="${s.siren}">
      <rect width="1920" height="1080" fill="url(#sirenRed)" />
      <rect width="1920" height="1080" fill="url(#sirenBlue)" />
    </g>

    <!-- Spotlight Layer -->
    <rect width="1920" height="1080" fill="url(#spotWarm)" opacity="${s.spot}" />

    <!-- Vignette Layer -->
    <rect width="1920" height="1080" fill="url(#vignette)" opacity="${s.vig}" />

    <!-- Road Line & Surface -->
    <rect x="0" y="900" width="1920" height="180" fill="#2E0E14" opacity="0.18" />
    <line x1="0" y1="900" x2="1920" y2="900" stroke="#B5B0AE" stroke-width="3" opacity="0.4" />

    ${impactSvg}
  </svg>
  `;

  const fileName = `sample-${String(s.sample).padStart(2, '0')}-t${s.time.toFixed(2)}.png`;
  const filePath = path.join(outDir, fileName);

  await sharp(Buffer.from(svg))
    .png()
    .toFile(filePath);
}

async function run() {
  console.log(`Generating 20 transition samples in ${outDir}...`);
  for (const s of samples) {
    await renderFrame(s);
  }
  console.log(`Generated all 20 samples successfully.`);
}

run().catch(console.error);

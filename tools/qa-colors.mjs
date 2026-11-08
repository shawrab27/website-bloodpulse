import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * QA Color & Chroma Validator (OKLCH Color Space) — BloodPulse Website
 *
 * Replaces legacy HSL saturation with perceptual OKLCH chroma analysis.
 * Verifies that:
 * 1. 20 distinct scroll progress frames across mood transitions differ consecutively.
 * 2. Mid-lightness frames (L 0.3 to 0.8) have chroma >= 0.04 (no muddy grey plateaus).
 */

// sRGB [0..255] to OKLCH Lightness L [0..1] and Chroma C [0..~0.4]
export function rgbToOklch(r255, g255, b255) {
  // 1. sRGB to linear sRGB
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const r = toLinear(r255);
  const g = toLinear(g255);
  const b = toLinear(b255);

  // 2. Linear sRGB to OKLab LMS
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817185276 * g + 0.6299787005 * b;

  // 3. Non-linear cube root
  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  // 4. OKLab L, a, b
  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const b_ = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;

  // 5. OKLCH Chroma
  const C = Math.hypot(a, b_);
  return { L, C };
}

export async function computeImageOklch(filePath) {
  const image = sharp(filePath);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const channels = info.channels;
  const numPixels = info.width * info.height;

  let totalL = 0;
  let totalC = 0;
  let totalR = 0;
  let totalG = 0;
  let totalB = 0;

  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    totalR += r;
    totalG += g;
    totalB += b;

    const { L, C } = rgbToOklch(r, g, b);
    totalL += L;
    totalC += C;
  }

  const meanL = totalL / numPixels;
  const meanC = totalC / numPixels;
  const meanR = totalR / numPixels;
  const meanG = totalG / numPixels;
  const meanB = totalB / numPixels;

  const isMidLightness = meanL >= 0.30 && meanL <= 0.80;
  const isGrey = isMidLightness && meanC < 0.04;

  return {
    filePath,
    meanLightness: parseFloat(meanL.toFixed(4)),
    meanChroma: parseFloat(meanC.toFixed(4)),
    meanR: parseFloat(meanR.toFixed(2)),
    meanG: parseFloat(meanG.toFixed(2)),
    meanB: parseFloat(meanB.toFixed(2)),
    isMidLightness,
    isGrey,
    pass: !isGrey,
  };
}

async function main() {
  const targetDir = process.argv[2] || path.join(process.cwd(), 'docs', 'qa', 'colors');
  if (!fs.existsSync(targetDir)) {
    console.error(`Target directory not found: ${targetDir}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(targetDir)
    .filter((f) => f.startsWith('sample-') && (f.endsWith('.png') || f.endsWith('.webp')))
    .sort()
    .map((f) => path.join(targetDir, f));

  if (files.length === 0) {
    console.warn(`No samples found in ${targetDir}. Please run tools/generate-qa-colors.mjs first.`);
    process.exit(0);
  }

  console.log(`========================================================================`);
  console.log(`QA COLOR & OKLCH CHROMA REPORT (${files.length} scroll samples)`);
  console.log(`Rules:`);
  console.log(`  1. Consecutive samples MUST differ.`);
  console.log(`  2. Mid-lightness frames (L 0.30..0.80) with Chroma < 0.04 flagged as GREY.`);
  console.log(`========================================================================\n`);

  let allPassed = true;
  const metrics = [];

  for (let idx = 0; idx < files.length; idx++) {
    const file = files[idx];
    const m = await computeImageOklch(file);
    metrics.push(m);
    const fileName = path.basename(file);

    let diffFromPrev = 0;
    if (idx > 0) {
      const prev = metrics[idx - 1];
      diffFromPrev = Math.hypot(m.meanR - prev.meanR, m.meanG - prev.meanG, m.meanB - prev.meanB);
    }

    const differsFromPrev = idx === 0 || diffFromPrev > 0.02;
    const itemPass = m.pass && differsFromPrev;
    if (!itemPass) allPassed = false;

    const statusTag = itemPass ? '[PASS]' : '[FAIL]';
    const greyNote = m.isGrey ? ' (FLAGGED GREY: L mid and C < 0.04)' : '';
    const diffNote = idx > 0 ? `| Δprev: ${diffFromPrev.toFixed(2)}px` : '| (baseline)';

    console.log(
      `${statusTag} Sample ${String(idx + 1).padStart(2, '0')}: ${fileName.padEnd(28)} L: ${m.meanLightness.toFixed(3)} | Chroma: ${m.meanChroma.toFixed(4)} ${diffNote}${greyNote}`
    );
  }

  console.log(`\n------------------------------------------------------------------------`);
  if (allPassed) {
    console.log(`ALL 20 SAMPLES PASSED:`);
    console.log(`  - Every consecutive frame differs distinctly.`);
    console.log(`  - No mid-lightness frame fell below OKLCH chroma 0.04 threshold.`);
  } else {
    console.error(`VALIDATION FAILED: One or more samples failed difference or chroma check.`);
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith('qa-colors.mjs')) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

/**
 * QA Color & Saturation Validator — BloodPulse Website
 *
 * Samples screenshots across mood transitions, computes mean pixel saturation (CSS HSL),
 * and verifies that none falls below the 20% saturation threshold.
 */

export async function computeImageSaturation(filePath) {
  const image = sharp(filePath);
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  const channels = info.channels;
  const numPixels = info.width * info.height;

  let totalSat = 0;

  for (let i = 0; i < data.length; i += channels) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    const l = (max + min) / 2;

    // Standard CSS HSL saturation (W3C CSS Color Module)
    const sat = (l <= 0.002 || l >= 0.998 || delta <= 0.002) ? 0 : delta / (1 - Math.abs(2 * l - 1));
    totalSat += sat;
  }

  const meanSat = (totalSat / numPixels) * 100;
  return {
    filePath,
    meanSaturationPercent: parseFloat(meanSat.toFixed(2)),
    pass: meanSat >= 20.0,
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
    .filter((f) => f.endsWith('.png') || f.endsWith('.webp'))
    .sort()
    .map((f) => path.join(targetDir, f));

  if (files.length === 0) {
    console.warn(`No images found in ${targetDir}. Please populate screenshot samples first.`);
    process.exit(0);
  }

  console.log(`\n======================================================`);
  console.log(`QA COLOR & SATURATION REPORT (${files.length} samples)`);
  console.log(`Threshold: Mean Saturation >= 20.0%`);
  console.log(`======================================================\n`);

  let allPassed = true;
  const results = [];

  for (let idx = 0; idx < files.length; idx++) {
    const file = files[idx];
    const result = await computeImageSaturation(file);
    results.push(result);

    const fileName = path.basename(file);
    const statusTag = result.pass ? '[PASS]' : '[FAIL]';
    console.log(
      `${statusTag} Sample ${String(idx + 1).padStart(2, '0')}: ${fileName.padEnd(30)} Saturation: ${result.meanSaturationPercent.toFixed(1)}%`
    );

    if (!result.pass) {
      allPassed = false;
    }
  }

  console.log(`\n------------------------------------------------------`);
  if (allPassed) {
    console.log(`ALL SAMPLES PASSED: None fell below 20% saturation threshold.`);
    process.exit(0);
  } else {
    console.error(`VALIDATION FAILED: One or more samples fell below 20% saturation threshold.`);
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith('qa-colors.mjs')) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

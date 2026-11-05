import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const inputDir = path.resolve('src/assets/img/stitch-ref');
const outputDir = path.resolve('src/assets/screens/placeholder');
const screensDir = path.resolve('src/assets/screens');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Also ensure real bloodhub screen is in src/assets/screens/screen-bloodhub.webp
const realBloodhubSrc = path.resolve('src/assets/img/screen-bloodhub.webp');
const realBloodhubDest = path.resolve(screensDir, 'screen-bloodhub.webp');
if (fs.existsSync(realBloodhubSrc) && !fs.existsSync(realBloodhubDest)) {
  fs.copyFileSync(realBloodhubSrc, realBloodhubDest);
  console.log(`Copied real screen: screen-bloodhub.webp (${(fs.statSync(realBloodhubDest).size / 1024).toFixed(1)} KB)`);
}

const files = fs.readdirSync(inputDir).filter(f => f.endsWith('.png'));

console.log(`Converting ${files.length} PNGs from stitch-ref to WebP in ${outputDir}...`);

for (const file of files) {
  const baseName = path.basename(file, '.png');
  const inputFilePath = path.join(inputDir, file);
  const outputFilePath = path.join(outputDir, `${baseName}.webp`);

  const metadata = await sharp(inputFilePath).metadata();
  console.log(`\nProcessing ${file} (${metadata.width}x${metadata.height}, ${(fs.statSync(inputFilePath).size / 1024).toFixed(1)} KB)`);

  let width = metadata.width;
  if (width > 585) {
    width = 585;
  }

  let quality = 80;
  let buffer = await sharp(inputFilePath)
    .resize(width ? { width } : undefined)
    .webp({ quality })
    .toBuffer();

  while (buffer.length > 200 * 1024 && quality > 40) {
    quality -= 5;
    buffer = await sharp(inputFilePath)
      .resize(width ? { width } : undefined)
      .webp({ quality })
      .toBuffer();
  }

  fs.writeFileSync(outputFilePath, buffer);
  const finalKb = (buffer.length / 1024).toFixed(1);
  console.log(`  -> Saved ${baseName}.webp: width=${width}, quality=${quality}, size=${finalKb} KB (<= 200 KB: ${buffer.length <= 200 * 1024})`);
}

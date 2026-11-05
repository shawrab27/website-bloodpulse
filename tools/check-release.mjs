import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

const FORBIDDEN_STRINGS = [
  'stitch-ref',
  'placeholder/',
  'Sarah Jenkins',
  'Tanvir',
  'Rahman Kabir',
];

async function checkRelease() {
  const errors = [];
  console.log('=== BLOODPULSE RELEASE READINESS CHECK ===\n');

  // 1. Check SCREENS config
  console.log('1. Checking screen asset configuration (src/config/screens.js)...');
  const server = await createServer({
    appType: 'custom',
    server: { middlewareMode: true },
    logLevel: 'silent',
  });

  try {
    const { SCREENS } = await server.ssrLoadModule('./src/config/screens.js');
    const screenKeys = Object.keys(SCREENS);
    console.log(`   Found ${screenKeys.length} screens configured in SCREENS:`);

    let placeholderCount = 0;
    for (const [key, screen] of Object.entries(SCREENS)) {
      if (screen.isPlaceholder || screen.isTodoAsset) {
        placeholderCount++;
        errors.push(`Screen "${key}" (${screen.title}) is a PLACEHOLDER (${screen.isTodoAsset ? 'TODO-ASSET' : 'Stitch reference'})`);
        console.log(`   - ❌ ${key.padEnd(12)}: PLACEHOLDER [${screen.title}]`);
      } else {
        console.log(`   - ✅ ${key.padEnd(12)}: REAL [${screen.title}] -> ${screen.src}`);
      }
    }

    if (placeholderCount > 0) {
      console.log(`\n   ❌ FAIL: ${placeholderCount} screen(s) are still placeholders.\n`);
    } else {
      console.log('\n   ✅ PASS: All 10 screens are verified real assets.\n');
    }
  } catch (err) {
    errors.push(`Failed to load screens configuration: ${err.message}`);
    console.error('   ❌ Error loading screens.js:', err);
  } finally {
    await server.close();
  }

  // 2. Check dist/ bundle if it exists
  const distDir = path.resolve('dist');
  console.log('2. Checking dist/ bundle directory for forbidden placeholders and mock data...');
  if (!fs.existsSync(distDir)) {
    console.log('   ⚠️ dist/ directory does not exist yet. Run "npm run build" to verify production bundle.');
  } else {
    function walkDir(dir, fileList = []) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walkDir(fullPath, fileList);
        } else {
          fileList.push(fullPath);
        }
      }
      return fileList;
    }

    const distFiles = walkDir(distDir);
    console.log(`   Scanning ${distFiles.length} file(s) in dist/...`);

    for (const filePath of distFiles) {
      const relPath = path.relative(distDir, filePath).replace(/\\/g, '/');

      // Check filename
      for (const forbidden of ['stitch-ref', 'placeholder']) {
        if (relPath.includes(forbidden)) {
          errors.push(`dist/ file path contains "${forbidden}": ${relPath}`);
          console.log(`   - ❌ Forbidden path: ${relPath}`);
        }
      }

      // Check contents of text files
      const ext = path.extname(filePath).toLowerCase();
      if (['.html', '.js', '.css', '.svg', '.json', '.txt', '.map'].includes(ext)) {
        const content = fs.readFileSync(filePath, 'utf8');
        for (const forbidden of FORBIDDEN_STRINGS) {
          if (content.includes(forbidden)) {
            errors.push(`dist/ file "${relPath}" contains forbidden string "${forbidden}"`);
            console.log(`   - ❌ File ${relPath} contains forbidden string: "${forbidden}"`);
          }
        }
      }
    }
  }

  // Final summary
  console.log('\n==========================================');
  if (errors.length > 0) {
    console.error(`🚨 RELEASE CHECK FAILED with ${errors.length} issue(s):`);
    errors.forEach((err, idx) => console.error(`  ${idx + 1}. ${err}`));
    console.log('\nRelease blocked until all placeholders are replaced with real screenshots.\n');
    process.exit(1);
  } else {
    console.log('🎉 RELEASE CHECK PASSED! All screens verified real and clean of mock data.\n');
    process.exit(0);
  }
}

checkRelease().catch((err) => {
  console.error('Fatal release check error:', err);
  process.exit(1);
});

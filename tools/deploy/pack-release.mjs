import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PACKAGE_JSON_PATH = path.join(ROOT_DIR, 'package.json');

// Parse CLI flags
const args = process.argv.slice(2);
const skipReleaseCheck = args.includes('--skip-release-check');
const targetDistArg = args.find(a => a.startsWith('--dist='))?.split('=')[1];
const activeDistDir = targetDistArg ? path.resolve(ROOT_DIR, targetDistArg) : DIST_DIR;

console.log('========================================================================');
console.log('            BloodPulse Release Packaging Pipeline                       ');
console.log('========================================================================');

if (skipReleaseCheck) {
  console.warn('\n!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
  console.warn(' [CRITICAL WARNING] --skip-release-check flag enabled!');
  console.warn(' Bypassing check:release validation. This is NOT recommended for production.');
  console.warn('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!\n');
}

// -----------------------------------------------------------------------------
// Step 1: Verify dist directory exists
// -----------------------------------------------------------------------------
console.log(`[*] Step 1: Verifying distribution directory at ${path.relative(ROOT_DIR, activeDistDir)}...`);
if (!fs.existsSync(activeDistDir) || !fs.statSync(activeDistDir).isDirectory()) {
  console.error(`[-] ERROR: Distribution directory does not exist: ${activeDistDir}`);
  console.error('    Please build the project first by running: npm run build');
  process.exit(1);
}
console.log('[+] Distribution directory confirmed.');

// -----------------------------------------------------------------------------
// Step 2: Check for npm run check:release
// -----------------------------------------------------------------------------
console.log('[*] Step 2: Checking release validation script in package.json...');
if (!skipReleaseCheck) {
  let pkgJson = {};
  if (fs.existsSync(PACKAGE_JSON_PATH)) {
    try {
      pkgJson = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
    } catch (err) {
      console.error('[-] ERROR reading package.json:', err.message);
      process.exit(1);
    }
  }

  const hasCheckReleaseScript = Boolean(pkgJson.scripts && pkgJson.scripts['check:release']);

  if (hasCheckReleaseScript) {
    console.log('[*] Executing `npm run check:release`...');
    try {
      execSync('npm run check:release', {
        cwd: ROOT_DIR,
        stdio: 'inherit',
        env: { ...process.env }
      });
      console.log('[+] `npm run check:release` passed successfully.');
    } catch (err) {
      console.error('\n[-] RELEASE CHECK FAILED! Stopping release packaging.');
      console.error('    Reason: `npm run check:release` exited with an error code.');
      process.exit(1);
    }
  } else {
    console.log('\n========================================================================');
    console.log(' [WARNING] check:release NOT RUN');
    console.log(' The "check:release" script is not defined in package.json on this branch.');
    console.log(' Proceeding with built-in release scanner and forbidden string checks...');
    console.log('========================================================================\n');
  }
}

// -----------------------------------------------------------------------------
// Step 3: Scan dist/ for forbidden strings and disallowed files
// -----------------------------------------------------------------------------
console.log('[*] Step 3: Scanning distribution files for forbidden strings & artifacts...');

const FORBIDDEN_STRINGS = [
  'stitch-ref',
  'placeholder/',
  'Sarah Jenkins',
  'Tanvir',
  'Rahman Kabir',
  'tools/data'
];

function getAllFiles(dir, fileList = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getAllFiles(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

const allDistFiles = getAllFiles(activeDistDir);
const violations = [];

for (const filePath of allDistFiles) {
  const relPath = path.relative(activeDistDir, filePath).replace(/\\/g, '/');
  const baseName = path.basename(filePath);

  // 1. Check for forbidden file extensions / patterns (.map files, .env files)
  if (baseName.endsWith('.map')) {
    violations.push({
      file: relPath,
      rule: 'Disallowed .map source map file in production build',
      detail: `Filename: ${baseName}`
    });
  }

  if (baseName.startsWith('.env') || baseName.includes('.env')) {
    violations.push({
      file: relPath,
      rule: 'Disallowed .env configuration file in production build',
      detail: `Filename: ${baseName}`
    });
  }

  // 2. Scan file content (skip large binaries > 10MB or non-text if not necessary)
  const ext = path.extname(filePath).toLowerCase();
  const textExtensions = ['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml', '.webmanifest'];

  if (textExtensions.includes(ext) || ext === '') {
    const content = fs.readFileSync(filePath, 'utf8');

    // Forbidden strings scan
    for (const forbidden of FORBIDDEN_STRINGS) {
      if (content.includes(forbidden)) {
        // Find line numbers
        const lines = content.split('\n');
        const matchedLines = [];
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].includes(forbidden)) {
            matchedLines.push(i + 1);
            if (matchedLines.length >= 3) break;
          }
        }
        violations.push({
          file: relPath,
          rule: `Found forbidden string: "${forbidden}"`,
          detail: `Line(s): ${matchedLines.join(', ')}`
        });
      }
    }

    // Check for raw .env references inside code
    const envMatch = content.match(/(\.env(?:\.[a-zA-Z0-9_-]+)?)/);
    if (envMatch) {
      violations.push({
        file: relPath,
        rule: `Found reference to environment file: "${envMatch[1]}"`,
        detail: `Pattern matched: ${envMatch[1]}`
      });
    }
  }
}

if (violations.length > 0) {
  console.error('\n[-] FORBIDDEN ARTIFACTS / STRINGS DETECTED IN DIST:');
  for (const v of violations) {
    console.error(`    - [${v.file}] ${v.rule} (${v.detail})`);
  }
  console.error('\n[-] Release packaging ABORTED due to verification failures.');
  process.exit(1);
}
console.log(`[+] Passed artifact scan: 0 forbidden strings or files across ${allDistFiles.length} files.`);

// -----------------------------------------------------------------------------
// Step 4: Generate dist-manifest.json
// -----------------------------------------------------------------------------
console.log('[*] Step 4: Generating dist-manifest.json...');

function computeSha256(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

const manifestEntries = [];
for (const filePath of allDistFiles) {
  const relPath = path.relative(activeDistDir, filePath).replace(/\\/g, '/');
  const stat = fs.statSync(filePath);
  const hash = computeSha256(filePath);
  manifestEntries.push({
    path: relPath,
    bytes: stat.size,
    sha256: hash
  });
}

// Sort manifest alphabetically by path for determinism
manifestEntries.sort((a, b) => a.path.localeCompare(b.path));

const manifestPayload = {
  version: '0.1.0',
  generatedAt: new Date().toISOString(),
  totalFiles: manifestEntries.length,
  totalBytes: manifestEntries.reduce((sum, item) => sum + item.bytes, 0),
  files: manifestEntries
};

// Write manifest inside dist so it travels inside the archive
const distManifestPath = path.join(activeDistDir, 'dist-manifest.json');
fs.writeFileSync(distManifestPath, JSON.stringify(manifestPayload, null, 2), 'utf8');

// Also write manifest in project root / build output
const rootManifestPath = path.join(ROOT_DIR, 'dist-manifest.json');
fs.writeFileSync(rootManifestPath, JSON.stringify(manifestPayload, null, 2), 'utf8');
console.log(`[+] dist-manifest.json created with ${manifestEntries.length} file entries.`);

// -----------------------------------------------------------------------------
// Step 5: Create release archive with system tar
// -----------------------------------------------------------------------------
const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
const archiveName = `release-${timestamp}.tar.gz`;
const archivePath = path.join(ROOT_DIR, archiveName);
const checksumPath = path.join(ROOT_DIR, `${archiveName}.sha256`);

console.log(`[*] Step 5: Creating archive ${archiveName} using system tar...`);
try {
  // Use system tar cross-platform: -czf <archive> -C <distDir> .
  execSync(`tar -czf "${archivePath}" -C "${activeDistDir}" .`, {
    cwd: ROOT_DIR,
    stdio: 'inherit'
  });
} catch (err) {
  console.error('[-] Failed to create release archive with tar:', err.message);
  process.exit(1);
}

const archiveStat = fs.statSync(archivePath);
const archiveHash = computeSha256(archivePath);
console.log(`[+] Archive created successfully: ${(archiveStat.size / 1024).toFixed(2)} KB (${archiveStat.size} bytes)`);

// -----------------------------------------------------------------------------
// Step 6: Write sha256 checksum file
// -----------------------------------------------------------------------------
console.log(`[*] Step 6: Writing archive checksum to ${path.basename(checksumPath)}...`);
const checksumContent = `${archiveHash}  ${archiveName}\n`;
fs.writeFileSync(checksumPath, checksumContent, 'utf8');
console.log(`[+] Checksum file generated.`);

console.log('\n========================================================================');
console.log(' [SUCCESS] RELEASE PACK READY FOR DEPLOYMENT');
console.log(` Archive:  ${archiveName} (${(archiveStat.size / 1024).toFixed(2)} KB)`);
console.log(` SHA-256:  ${archiveHash}`);
console.log(` Checksum: ${path.basename(checksumPath)}`);
console.log('========================================================================\n');

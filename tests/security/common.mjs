import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

export const ROOT_DIR = process.cwd();

export function getAllFiles(dir, filter = () => true) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...getAllFiles(fullPath, filter));
    } else if (filter(fullPath, entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

export function getDistFiles() {
  const distDir = path.join(ROOT_DIR, 'dist');
  if (!fs.existsSync(distDir)) {
    // Attempt build if dist not found
    try {
      execSync('npm run build', { stdio: 'ignore' });
    } catch (e) {}
  }
  return getAllFiles(distDir);
}

export function getSrcFiles() {
  return getAllFiles(path.join(ROOT_DIR, 'src'), (f) => f.endsWith('.js') || f.endsWith('.css') || f.endsWith('.svg'));
}

export function getDeployConfigText() {
  // Check deploy/ directory first, fallback to docs/DEPLOYMENT.md
  const deployDir = path.join(ROOT_DIR, 'deploy');
  if (fs.existsSync(deployDir)) {
    const confFiles = getAllFiles(deployDir, (f) => f.endsWith('.conf') || f.endsWith('.nginx'));
    if (confFiles.length > 0) {
      return confFiles.map((f) => fs.readFileSync(f, 'utf-8')).join('\n');
    }
  }
  const deploymentDoc = path.join(ROOT_DIR, 'docs', 'DEPLOYMENT.md');
  if (fs.existsSync(deploymentDoc)) {
    return fs.readFileSync(deploymentDoc, 'utf-8');
  }
  return '';
}

export function renderTable(rows) {
  const headers = ['ID', 'Check Name', 'Type', 'Status', 'Details'];
  const colWidths = [4, 26, 12, 8, 65];

  const line = '+' + colWidths.map((w) => '-'.repeat(w + 2)).join('+') + '+';
  const formatRow = (cols) =>
    '| ' +
    cols
      .map((c, i) => {
        const text = String(c || '');
        const pad = colWidths[i] - text.length;
        return pad > 0 ? text + ' '.repeat(pad) : text.slice(0, colWidths[i]);
      })
      .join(' | ') +
    ' |';

  const output = [];
  output.push(line);
  output.push(formatRow(headers));
  output.push(line);
  for (const row of rows) {
    output.push(formatRow([row.id, row.name, row.type, row.status, row.details]));
  }
  output.push(line);
  return output.join('\n');
}

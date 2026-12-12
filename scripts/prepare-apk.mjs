import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'www');

const INCLUDE_FILES = ['index.html', 'manifest.json', 'sw.js'];
const INCLUDE_DIRS = ['styles', 'src', 'assets'];

function copyRecursive(srcPath, destPath) {
  const stat = fs.statSync(srcPath);
  if (stat.isDirectory()) {
    fs.mkdirSync(destPath, { recursive: true });
    for (const entry of fs.readdirSync(srcPath)) {
      if (entry === '.gitkeep') continue;
      copyRecursive(path.join(srcPath, entry), path.join(destPath, entry));
    }
    return;
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

for (const file of INCLUDE_FILES) {
  const fullSrc = path.join(ROOT, file);
  if (fs.existsSync(fullSrc)) {
    copyRecursive(fullSrc, path.join(OUT_DIR, file));
  }
}

for (const dir of INCLUDE_DIRS) {
  const fullSrc = path.join(ROOT, dir);
  if (fs.existsSync(fullSrc)) {
    copyRecursive(fullSrc, path.join(OUT_DIR, dir));
  }
}

console.log('EMOPI web bundle generado en ./www listo para Capacitor / APK.');

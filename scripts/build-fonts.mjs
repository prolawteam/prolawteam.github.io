import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { FONT_FILES, collectFontCharSets } from './typography-config.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(projectRoot, 'docs');
const srcFontDir = path.join(projectRoot, 'scripts', 'fonts-src');
const outFontDir = path.join(docsDir, 'fonts');

function listHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...listHtmlFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) results.push(full);
  }
  return results.sort();
}

async function main() {
  if (!fs.existsSync(docsDir)) {
    throw new Error('docs/ not found. Run astro build before building font subsets.');
  }

  const htmlFiles = listHtmlFiles(docsDir);
  const htmlDocuments = htmlFiles.map((f) => fs.readFileSync(f, 'utf8'));
  const { serifChars, numericChars } = collectFontCharSets(htmlDocuments);

  fs.mkdirSync(outFontDir, { recursive: true });

  const shsOptions = {
    targetFormat: 'woff2',
    keepFeatures: ['kern', 'ccmp', 'locl'],
  };
  const enOptions = {
    targetFormat: 'woff2',
    keepFeatures: ['kern', 'liga', 'calt', 'lnum', 'tnum'],
  };

  const jobs = [
    {
      out: 'prolaw-serif-500.woff2',
      src: 'SourceHanSerifCN-Medium.otf',
      text: serifChars,
      options: shsOptions,
    },
    {
      out: 'prolaw-serif-600.woff2',
      src: 'SourceHanSerifCN-SemiBold.otf',
      text: serifChars,
      options: shsOptions,
    },
    {
      out: 'prolaw-serif-en.woff2',
      src: 'SourceSerif4.ttf',
      text: numericChars,
      options: enOptions,
    },
  ];

  for (const job of jobs) {
    const master = fs.readFileSync(path.join(srcFontDir, job.src));
    const buffer = await subsetFont(master, job.text, job.options);
    if (!buffer || buffer.length < 10000) {
      throw new Error(`Generated font subset looks invalid: ${job.out}`);
    }
    fs.writeFileSync(path.join(outFontDir, job.out), buffer);
  }

  for (const lic of ['LICENSE-SourceHanSerif-OFL.txt', 'LICENSE-SourceSerif4-OFL.txt']) {
    fs.copyFileSync(path.join(srcFontDir, lic), path.join(outFontDir, lic));
  }

  const serifCount = Array.from(serifChars).length;
  const numericCount = Array.from(numericChars).length;
  console.log(`[fonts] Built ${FONT_FILES.length} self-hosted WOFF2 subsets from ${htmlFiles.length} HTML pages.`);
  console.log(`[fonts] Character coverage: serif=${serifCount} code points, numeric=${numericCount} code points.`);
  for (const f of FONT_FILES) {
    const size = fs.statSync(path.join(outFontDir, f.name)).size;
    console.log(`[fonts]   ${f.name}: ${(size / 1024).toFixed(1)} KB (${f.role})`);
  }
}

main().catch((err) => {
  console.error('[fonts] FAILED:', err);
  process.exit(1);
});

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FONT_FILES,
  extractBlocksByClasses,
  stripTags,
} from './typography-config.mjs';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(projectRoot, 'docs');
const srcDir = path.join(projectRoot, 'src');

const errors = [];

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, exts, out);
    else if (entry.isFile() && exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

function rel(p) {
  return path.relative(projectRoot, p);
}

// 1. Required publishing artifacts (protects GitHub Pages /docs publishing).
for (const f of ['CNAME', '.nojekyll', 'llms.txt', 'sitemap.xml', 'rss.xml', 'index.html']) {
  if (!fs.existsSync(path.join(docsDir, f))) {
    errors.push(`Missing required publishing artifact: docs/${f}`);
  }
}
if (fs.existsSync(path.join(docsDir, 'CNAME'))) {
  const cname = fs.readFileSync(path.join(docsDir, 'CNAME'), 'utf8').trim();
  if (cname !== 'prolaw.top') errors.push(`Unexpected docs/CNAME value: ${cname}`);
}

// 2. Generated self-hosted font files and license files.
const fontDir = path.join(docsDir, 'fonts');
for (const f of FONT_FILES) {
  const p = path.join(fontDir, f.name);
  if (!fs.existsSync(p) || fs.statSync(p).size < 10000) {
    errors.push(`Missing or invalid font subset: docs/fonts/${f.name}`);
  }
}
for (const lic of ['LICENSE-SourceHanSerif-OFL.txt', 'LICENSE-SourceSerif4-OFL.txt']) {
  if (!fs.existsSync(path.join(fontDir, lic))) {
    errors.push(`Missing OFL license in build output: docs/fonts/${lic}`);
  }
}

// 3. Bundled CSS must reference the self-hosted ProLaw font families and font URLs.
const astroDir = path.join(docsDir, '_astro');
const cssFiles = fs.existsSync(astroDir) ? walk(astroDir, ['.css']) : [];
const bundledCss = cssFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
if (!bundledCss.includes('ProLaw Serif')) {
  errors.push('Bundled CSS does not reference "ProLaw Serif".');
}
if (!bundledCss.includes('/fonts/prolaw-serif-600.woff2')) {
  errors.push('Bundled CSS does not reference /fonts/prolaw-serif-600.woff2.');
}

// 4. Article prose checks: zero unparsed ** markers, zero inline style attributes, Markdown mirror present.
const articleHtmlFiles = walk(path.join(docsDir, 'blog'), ['index.html']).filter(
  (p) => path.basename(path.dirname(p)) !== 'blog',
);
let checkedArticles = 0;
for (const file of articleHtmlFiles) {
  const slug = path.basename(path.dirname(file));
  if (slug === 'blog' || file.endsWith('docs/blog/index.html')) continue;
  checkedArticles += 1;
  const html = fs.readFileSync(file, 'utf8');
  const proseBlocks = extractBlocksByClasses(html, ['prose']);
  if (!proseBlocks.length) {
    errors.push(`Missing .prose container in ${rel(file)}`);
    continue;
  }
  for (const block of proseBlocks) {
    if (/\sstyle\s*=/i.test(block.inner)) {
      const m = block.inner.match(/.{0,30}\sstyle\s*=\s*"[^"]*".{0,30}/i);
      errors.push(`Inline style= found inside .prose of ${slug}: ${m ? m[0] : ''}`);
    }
    const noCode = block.inner
      .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/gi, '')
      .replace(/<code\b[^>]*>[\s\S]*?<\/code>/gi, '');
    const visibleText = stripTags(noCode);
    const starCount = (visibleText.match(/\*\*/g) ?? []).length;
    if (starCount > 0) {
      const idx = visibleText.indexOf('**');
      const snippet = visibleText.slice(Math.max(0, idx - 20), idx + 40);
      errors.push(`Unparsed "**" (${starCount} occurrences) in visible prose of ${slug}: ...${snippet}...`);
    }
  }
  const mdMirror = path.join(docsDir, 'blog', slug, 'index.md');
  if (!fs.existsSync(mdMirror)) {
    errors.push(`Missing Markdown mirror for ${slug} (docs/blog/${slug}/index.md)`);
  }
}

// 5. Source lint: font-family in components/CSS must use --font-* tokens (except monospace code).
const sourceFiles = walk(srcDir, ['.css', '.astro']);
const tokenFile = path.join(srcDir, 'styles', 'tokens.css');
for (const file of sourceFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if (/Baskerville/i.test(content)) {
    errors.push(`Deprecated Baskerville reference found in ${rel(file)}`);
  }
  if (path.resolve(file) === path.resolve(tokenFile)) continue;
  const famRe = /font-family\s*:\s*([^;}]+)/g;
  let m;
  while ((m = famRe.exec(content)) !== null) {
    const value = m[1].trim();
    const allowed = value.includes('var(--font-') || value.includes('ui-monospace') || value === 'inherit';
    if (!allowed) {
      errors.push(`Hardcoded font-family outside tokens.css in ${rel(file)}: ${value}`);
    }
  }
}

if (errors.length) {
  console.error(`[verify] FAILED with ${errors.length} issue(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `[verify] OK: ${checkedArticles} articles checked (0 literal ** outside code, 0 inline styles in prose, Markdown mirrors present), ` +
    `${sourceFiles.length} source files font-lint clean, ${FONT_FILES.length} WOFF2 subsets + OFL licenses present.`,
);

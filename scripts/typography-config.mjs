// Shared typography configuration and HTML text helpers.
// Used by build-fonts.mjs and verify-typography.mjs. See TYPOGRAPHY.md.

export const SERIF_CLASS_NAMES = [
  'brand__name',
  'brand__seal',
  'hero__title',
  'hero__statement',
  'hero__seal',
  'hero__portrait-caption',
  'trust-value',
  'article-nav__title',
];

export const NUMERIC_CLASS_NAMES = [
  'hero__luxury-edition',
  'section-heading__eyebrow',
  'practice-card__number',
  'skill-card__number',
  'post-card__date',
  'site-footer__email',
  'site-footer__eyebrow',
  'timeline__label--year',
  'brand__latin',
];

export const FONT_FILES = [
  { name: 'prolaw-serif-500.woff2', role: 'ProLaw Serif 500 (Source Han Serif CN Medium subset)' },
  { name: 'prolaw-serif-600.woff2', role: 'ProLaw Serif 600 (Source Han Serif CN SemiBold subset)' },
  { name: 'prolaw-serif-en.woff2', role: 'ProLaw Serif En (Source Serif 4 variable subset)' },
];

export function decodeEntities(text) {
  const named = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
  };
  return text
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&[a-zA-Z]+;|&#39;/g, (m) => named[m] ?? m);
}

export function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ''));
}

// Extract the outer HTML of elements carrying one of the given exact class tokens,
// respecting nested tags of the same element name.
export function extractBlocksByClasses(html, classNames) {
  const wanted = new Set(classNames);
  const blocks = [];
  const tagOpen = /<([a-zA-Z][\w:-]*)\b[^>]*\bclass\s*=\s*"([^"]*)"[^>]*>/g;
  let m;
  while ((m = tagOpen.exec(html)) !== null) {
    const tag = m[1];
    const classes = m[2].split(/\s+/);
    if (!classes.some((c) => wanted.has(c))) continue;
    // Skip void elements.
    if (/^(img|br|hr|meta|link|input|source)$/i.test(tag)) continue;
    const innerStart = m.index + m[0].length;
    const scan = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
    scan.lastIndex = innerStart;
    let depth = 1;
    let t;
    while ((t = scan.exec(html)) !== null) {
      if (t[0].startsWith('</')) depth -= 1;
      else if (!/\/>$/.test(t[0])) depth += 1;
      if (depth === 0) {
        blocks.push({
          outer: html.slice(m.index, scan.lastIndex),
          inner: html.slice(innerStart, t.index),
          tag,
          classes,
        });
        tagOpen.lastIndex = scan.lastIndex;
        break;
      }
    }
  }
  return blocks;
}

function rangeChars(start, end) {
  const out = [];
  for (let cp = start; cp <= end; cp += 1) out.push(String.fromCodePoint(cp));
  return out.join('');
}

// Punctuation, numbers, symbols and Latin characters always kept in the serif subsets
// so mixed-language headings and punctuation never fall back to system fonts.
const BASE_SYMBOLS =
  rangeChars(0x20, 0xff) +
  rangeChars(0x2000, 0x206f) +
  rangeChars(0x2190, 0x21ff) +
  rangeChars(0x3000, 0x303f) +
  rangeChars(0xff00, 0xff60) +
  '©®™°±×÷§¶•…‰€';

function uniqueSortedChars(text) {
  return [...new Set(Array.from(text))].sort().join('');
}

export function collectFontCharSets(htmlDocuments) {
  let serifRaw = BASE_SYMBOLS;
  let numericRaw = BASE_SYMBOLS + serifRaw;

  for (const html of htmlDocuments) {
    const clean = html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

    const headings = clean.match(/<h[1-4]\b[^>]*>[\s\S]*?<\/h[1-4]>/gi) ?? [];
    for (const h of headings) {
      const text = stripTags(h);
      serifRaw += text;
      numericRaw += text;
    }

    const quotes = clean.match(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>/gi) ?? [];
    for (const q of quotes) {
      const text = stripTags(q);
      serifRaw += text;
      numericRaw += text;
    }

    for (const b of extractBlocksByClasses(clean, SERIF_CLASS_NAMES)) {
      const text = stripTags(b.inner);
      serifRaw += text;
      numericRaw += text;
    }

    for (const b of extractBlocksByClasses(clean, NUMERIC_CLASS_NAMES)) {
      numericRaw += stripTags(b.inner);
    }
  }

  return {
    serifChars: uniqueSortedChars(serifRaw),
    numericChars: uniqueSortedChars(numericRaw),
  };
}

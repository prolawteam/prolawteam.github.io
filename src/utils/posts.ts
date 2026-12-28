import type { CollectionEntry } from 'astro:content';

export type BlogEntry = CollectionEntry<'blog'>;

export function displayAuthor(author: string): string {
  return author === 'Fan' ? '张凡' : author;
}

export function isLegacyArchive(entry: BlogEntry): boolean {
  return displayAuthor(entry.data.author) === '张凡';
}

export function toDateInputValue(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDate(date: Date): string {
  return toDateInputValue(date).replace(/-/g, '.');
}

function stripMarkup(raw: string): string {
  return raw
    .replace(/<img[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getPostDescription(entry: BlogEntry): string {
  const cleaned = entry.data.description ? stripMarkup(entry.data.description) : '';
  const hasCjk = /[一-龥]/.test(cleaned);
  if (cleaned.length >= 16 && hasCjk && !cleaned.startsWith('http')) {
    return cleaned;
  }
  return stripMarkup(entry.body ?? '').slice(0, 120);
}

export function sortPosts(posts: BlogEntry[]): BlogEntry[] {
  return [...posts].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

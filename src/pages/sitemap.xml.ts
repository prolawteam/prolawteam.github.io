import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { sortPosts, toDateInputValue } from '../utils/posts';

function escapeXml(value: string): string {
  return value.replace(/[<>&'\"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char] ?? char);
}

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://prolaw.top');
  const posts = sortPosts(await getCollection('blog', ({ data }) => data.draft !== true));
  const latest = posts[0] ? toDateInputValue(posts[0].data.date) : undefined;
  const pages = [
    { path: '/', lastmod: latest },
    { path: '/blog/', lastmod: latest },
    ...posts.map((post) => ({ path: `/blog/${post.id}/`, lastmod: toDateInputValue(post.data.date) })),
  ];
  const urls = pages.map((page) => [
    '<url>',
    `<loc>${escapeXml(new URL(page.path, origin).href)}</loc>`,
    page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : '',
    '</url>',
  ].join('')).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

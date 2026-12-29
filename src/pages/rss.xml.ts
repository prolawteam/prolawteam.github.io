import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getPostDescription, sortPosts } from '../utils/posts';
import { SITE } from '../data/site';

function escapeXml(value: string): string {
  return value.replace(/[<>&'\"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char] ?? char);
}

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://prolaw.top');
  const posts = sortPosts(await getCollection('blog', ({ data }) => data.draft !== true));
  const items = posts.map((post) => {
    const url = new URL(`/blog/${post.id}/`, origin).href;
    return [
      '<item>',
      `<title>${escapeXml(post.data.title)}</title>`,
      `<link>${escapeXml(url)}</link>`,
      `<guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `<pubDate>${post.data.date.toUTCString()}</pubDate>`,
      `<dc:creator>${escapeXml(post.data.author)}</dc:creator>`,
      `<description>${escapeXml(getPostDescription(post))}</description>`,
      '</item>',
    ].join('');
  }).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(`${SITE.teamName}｜实务文章`)}</title>
    <link>${escapeXml(new URL('/blog/', origin).href)}</link>
    <description>${escapeXml(SITE.homeDescription)}</description>
    <language>zh-CN</language>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};

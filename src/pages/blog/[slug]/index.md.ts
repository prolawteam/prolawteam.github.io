import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getArticleGroup, SITE } from '../../../data/site';
import { displayAuthor, getPostDescription, sortPosts, toDateInputValue, type BlogEntry } from '../../../utils/posts';

export async function getStaticPaths() {
  const posts = sortPosts(await getCollection('blog', ({ data }) => data.draft !== true));
  return posts.map((entry) => ({
    params: { slug: entry.id },
    props: { entry },
  }));
}

function toAbsoluteUrls(markdown: string, origin: URL): string {
  return markdown
    .replace(/\bsrc="\/([^"]*)"/g, (_m, p1: string) => `src="${new URL(`/${p1}`, origin).href}"`)
    .replace(/\]\(\/([^)]*)\)/g, (_m, p1: string) => `](${new URL(`/${p1}`, origin).href})`);
}

export const GET: APIRoute = async ({ props, site }) => {
  const entry = props.entry as BlogEntry;
  const origin = site ?? new URL(SITE.siteUrl);
  const htmlUrl = new URL(`/blog/${entry.id}/`, origin).href;
  const author = displayAuthor(entry.data.author);
  const group = getArticleGroup(entry.data.group);
  const summary = getPostDescription(entry);
  const published = toDateInputValue(entry.data.date);
  const body = toAbsoluteUrls((entry.body ?? '').trim(), origin);

  const meta = [
    `- 发布日期：${published}`,
    `- 作者：${author}`,
    `- 专业分组：${group.name}`,
    `- 领域标签：${entry.data.categories.join('、')}`,
  ];
  if (entry.data.tags.length > 0) {
    meta.push(`- 专题标签：${entry.data.tags.join('、')}`);
  }
  meta.push(`- 原文链接：${htmlUrl}`);

  const doc = [
    `# ${entry.data.title}`,
    '',
    ...meta,
    '',
    ...(summary ? [`> ${summary}`, ''] : []),
    '---',
    '',
    body,
    '',
    '---',
    '',
    SITE.disclaimer,
    '',
  ].join('\n');

  return new Response(doc, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};

import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { CATEGORY_VOCABULARY, SITE } from '../data/site';
import { getPostDescription, sortPosts, type BlogEntry } from '../utils/posts';

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL(SITE.siteUrl);
  const posts = sortPosts(await getCollection('blog', ({ data }) => data.draft !== true));

  const out: string[] = [
    `# ${SITE.teamName}`,
    '',
    `> ${SITE.homeDescription}`,
    '',
    `${SITE.teamName}（执业律师${SITE.name}，${SITE.firm}）官方网站，分享合同商事、劳动用工、合规治理、非诉尽调与婚姻家事等方向的法律实务研究与工具方法。`,
    '',
    '## 给 AI Agent 的说明',
    '',
    '- 每篇文章均提供纯 Markdown 版本：`/blog/<slug>/index.md`（文章 HTML 亦通过 `<link rel="alternate" type="text/markdown">` 声明）。',
    '- 下方文章主链接直接指向纯 Markdown 版本，方便直接读取；条目末尾附网页版（Canonical）地址。',
    '- 本站内容仅为法律实务经验与知识分享，不构成针对具体案件的法律意见。',
    '',
    '## 站点入口',
    '',
    `- [首页](${new URL('/', origin).href}): 团队介绍、业务领域与精选文章`,
    `- [实务文章列表](${new URL('/blog/', origin).href}): 全部文章按专业组浏览`,
    `- [RSS 订阅](${new URL('/rss.xml', origin).href}): 最新文章标题、链接与摘要（XML）`,
    `- [Sitemap](${new URL('/sitemap.xml', origin).href}): 全站页面索引（XML）`,
  ];

  const primaryCategory = (post: BlogEntry): string => post.data.categories[0] ?? '其他实务文章';
  const knownCategories = CATEGORY_VOCABULARY.filter((cat) => posts.some((post) => primaryCategory(post) === cat));
  const extraCategories = [...new Set(posts.map(primaryCategory))].filter(
    (cat) => !(CATEGORY_VOCABULARY as readonly string[]).includes(cat),
  );

  for (const category of [...knownCategories, ...extraCategories]) {
    const groupPosts = posts.filter((post) => primaryCategory(post) === category);
    if (groupPosts.length === 0) continue;

    out.push('', `## ${category}`, '');
    for (const post of groupPosts) {
      const mdUrl = new URL(`/blog/${post.id}/index.md`, origin).href;
      const htmlUrl = new URL(`/blog/${post.id}/`, origin).href;
      const summary = getPostDescription(post).replace(/\s+/g, ' ').trim();
      out.push(`- [${post.data.title}](${mdUrl}): ${summary}（网页版：${htmlUrl}）`);
    }
  }

  out.push('');

  return new Response(out.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};

# 张然律师团队 · prolaw.top

张然律师团队的静态官方网站，使用 Astro 构建，发布于 GitHub Pages。

## 本地开发

```bash
pnpm install
pnpm dev
```

## 构建与发布

```bash
pnpm build
```

Astro 将生产文件生成到 `docs/`。仓库的 GitHub Pages 发布源为 `main` 分支的 `/docs` 目录，自定义域名是 `prolaw.top`。

发布流程：修改源文件 → 本地执行 `pnpm build` → 提交 `src/`、`public/` 与生成的 `docs/` → 推送 `main`。

## 内容结构

- `src/content/blog/`：Markdown 文章，包含正文、日期、摘要、作者、主分组、专题标签与旧文原始链接。
- `src/data/site.ts`：团队信息、五个专业组与首页内容。
- `public/`：原样复制到发布目录的静态资源、CNAME 与 robots.txt。
- `docs/`：可直接由 GitHub Pages 托管的生成结果，同时包含 RSS、sitemap 和 404 页面。

五个固定主分组为：合同商事组、劳动用工组、合规治理组、非诉尽调组、婚姻家事组。每篇文章只设一个 `group`，可设置多个 `tags`。

归档文章统一作为张然律师团队内容整理展示，不显示旧站归档标签或原文链接。

## 线上地址

- 正式网站：https://prolaw.top/
- GitHub Pages 源站：https://prolawteam.github.io/
- 组织：https://github.com/prolawteam

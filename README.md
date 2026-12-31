# 张然律师团队 · prolaw.top

张然律师团队的静态官方网站，使用 Astro 构建，发布于 GitHub Pages。

## 许可证（License）

Copyright (c) 2026 张然律师团队 (Zhang Ran Law Team)。本仓库采用分轨许可（详见 [`NOTICE`](./NOTICE)）：

| 资产范围 | 许可证 | 许可证文件 |
| --- | --- | --- |
| **代码**：除下方内容资产外的所有源代码、页面模板代码、组件、样式、配置与构建脚本 | [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) | [`LICENSE`](./LICENSE) |
| **内容**：`src/content/` 文章文稿及其网页正文 / `.md` / 摘要衍生文本，以及 `public/images/posts/` 文章配图 | [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.zh-hans)（英文法律正文见 `LICENSE-CONTENT`） | [`LICENSE-CONTENT`](./LICENSE-CONTENT) |

- 文章内容可在遵守「署名（BY）· 非商业性使用（NC）· 禁止演绎（ND）」的前提下原样转载，并注明「张然律师团队」及原文链接。
- 超出上述范围的使用（如商业使用、翻译、改编）请联系作者获取单独许可：`zhangran@prolaw.top`。
- 第三方开源依赖适用其各自许可证；文章中引用的第三方作品权利归原权利人所有。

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

发布流程：修改源文件 →（首次或依赖变化时）`pnpm install` → 本地执行 `pnpm build`（自动生成字体子集并运行排版门禁校验）→ 提交 `src/`、`scripts/`、`public/`、`package.json`、`pnpm-lock.yaml` 与生成的 `docs/` → 推送 `main`。

**排版与内容强制规范**：字体分工、字重、颜色对比度、粗体标点写法、提示框写法与 SIL OFL 字体许可要求见 [TYPOGRAPHY.md](./TYPOGRAPHY.md)。`pnpm build` 会在出现未解析的 `**`、内联样式或硬编码字体时自动失败。

## 内容结构

- `src/content/blog/`：Markdown 文章，包含正文、日期、摘要、作者、主分组、专题标签与旧文原始链接。
- `src/data/site.ts`：团队信息、五个专业组与首页内容。
- `public/`：原样复制到发布目录的静态资源、CNAME 与 robots.txt。
- `docs/`：可直接由 GitHub Pages 托管的生成结果，同时包含 RSS、sitemap、llms.txt、每篇文章的纯 Markdown 镜像（`/blog/<slug>/index.md`）和 404 页面。

## AI Agent 友好输出

- `src/pages/llms.txt.ts`：构建时生成 `/llms.txt`，按主题分类列出文章标题、纯 Markdown 链接、摘要与网页版地址。
- `src/pages/blog/[slug]/index.md.ts`：构建时为每篇文章生成 `/blog/<slug>/index.md`（含元信息与绝对路径图片），并在文章 HTML `<head>` 输出 `<link rel="alternate" type="text/markdown">`。

五个固定主分组为：合同商事组、劳动用工组、合规治理组、非诉尽调组、婚姻家事组。每篇文章只设一个 `group`，可设置多个 `tags`。

归档文章统一作为张然律师团队内容整理展示，不显示旧站归档标签或原文链接。

## 线上地址

- 正式网站：https://prolaw.top/
- GitHub Pages 源站：https://prolawteam.github.io/
- 组织：https://github.com/prolawteam

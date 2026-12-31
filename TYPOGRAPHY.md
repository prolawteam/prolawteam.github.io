# 网站排版、字体与内容样式规范（`theme-c`）

本文是 `prolaw.top`（`theme-c`：墨绿＋香槟金＋暖米白）的唯一排版标准。**所有上线变更必须通过 `pnpm build` 自动生成的门禁校验**，不要手改 `docs/` 里的产物。

---

## 1. 标准工作流与强制门禁

```bash
pnpm install        # 首次拉取或锁文件变化时执行
pnpm build          # 依次执行：astro build → 字体子集生成 → 排版门禁校验
pnpm verify         # 单独重跑排版门禁（针对当前 docs/ 与 src/）
```

`pnpm build` 的完整链路：

1. `astro build`：清空并重新生成 `docs/`（含 HTML、`llms.txt`、RSS、sitemap、每篇 `.md` 镜像）。
2. `node scripts/build-fonts.mjs`：扫描所有构建后 HTML 中的标题与展示型元素文本，从 `scripts/fonts-src/` 的本地母字体离线切出 WOFF2 子集到 `docs/fonts/`，并复制 OFL 许可证。
3. `node scripts/verify-typography.mjs`：任何一项不达标即**报错退出（exit 1）**，阻断发布：
   - 所有文章 `.prose` 可见正文（代码块除外）**0 个字面量 `**`**；
   - 所有文章 `.prose` 内 **0 个 `style=` 内联样式**；
   - `src/` 下（除 `tokens.css` 与代码等宽字体规则外）**不得硬编码 `font-family`**，不得重新引入 `Baskerville`；
   - `docs/` 必须包含 `CNAME`（值严格为 `prolaw.top`）、`.nojekyll`、`llms.txt`、sitemap、RSS、3 份 WOFF2 字体子集与 OFL 许可证、每篇文章的 `index.md` 镜像；
   - 打包后的 CSS 必须正确引用 `ProLaw Serif` 与字体文件路径。

**提交纪律**：GitHub Pages 直接从 `main` 分支的 `/docs` 目录发布。每次上线必须把**源码（`src/`、`scripts/`、`package.json`、`pnpm-lock.yaml` 等）与本次重新生成的 `docs/` 一起提交推送**，不允许只提交其中一边，也不允许在 GitHub 网页上直接改 `docs/`。

---

## 2. 字体分工与字重标准

字体文件自托管在站内 `/fonts/`，不请求任何第三方字体 CDN（保障国内加载速度，避免访客 IP 出境合规风险）。

| 角色 | CSS 变量 / 字体族 | 字体来源 | 允许字重 | 典型用途 |
|---|---|---|---|---|
| 中文展示与标题 | `--font-display`（`ProLaw Serif`） | 思源宋体 Source Han Serif CN 子集（自托管） | **600（SemiBold，默认）**、**500（Medium，仅限副标与引用块）** | `h1`–`h4`、人名大标、数据带数值、卡片标题、页脚标题、`blockquote`（500） |
| 纯西文眉标 / 序号 / 日期 | `--font-numeric`（`ProLaw Serif En`） | Source Serif 4 可变字体子集（自托管） | **600（眉标）**、**500（序号与日期）** | `.section-heading__eyebrow`、`.hero__luxury-edition`、`.practice-card__number`、`.post-card__date`、页脚邮箱 |
| 正文 / 导航 / 按钮 / 标签 | `--font-body`（系统无衬线栈） | 访客本机黑体（苹方 / 微软雅黑 / Noto Sans） | **400（正文）**、**500（界面标签）** | 正文段落、列表、导航、按钮、说明文字 |

**为什么不使用 `font-weight: 500` 搭配系统宋体**：macOS 的 Songti SC 只有 Regular（400）和 Bold（700），写 500 会掉回细体 Regular；Windows 会掉到没有粗体的 SimSun。自托管思源宋体后，**500 对应真 Medium、600 对应真 SemiBold**，不要再给宋体标题写 400 或 700。

### 核心参数（已在 `luxury.css` 末尾「Theme C typography standard」与 `prose.css` 固化）

- 全局 `body.theme-c`：开启 `text-autospace: normal`（中西文自动留白，不支持的老浏览器自动忽略）。
- 中文标题：字重 600；正文中 `h1`–`h4` 与文章卡片标题开启 `text-wrap: balance`（避免短尾孤字换行）。
- 英文眉标：`font-size: 12px`、`letter-spacing: .14em`、`font-weight: 600`、`font-variant-numeric: lining-nums`（移动端 `.hero__luxury-edition` 最低 11px，不要缩到 9px）。
- 序号与日期：使用 `--font-numeric`，字重 500，开启 `lining-nums` 等高数字。

---

## 3. 后期改代码 / 加组件的规则

1. **标题必须用 `h1`–`h4` 语义标签**：字体子集脚本会自动抓取所有 `<h1>`–`<h4>` 和 `<blockquote>` 的文字生成子集。不要拿 `<div>` 或 `<p>` 冒充大标题。
2. **`font-family` 只能写变量**：除 `tokens.css` 里的字体变量定义和代码的 `ui-monospace` 栈外，任何 `.astro` / `.css` 都写 `font-family: var(--font-display)`、`var(--font-body)` 或 `var(--font-numeric)`。写死 `Georgia`、`Songti SC` 等会直接触发构建失败。
3. **新增非标题类（非 `h1`–`h4`、非 `blockquote`）的宋体或数字样式元素时**：
   - 如果用的是 `--font-display` 或 `--font-numeric`，必须把它的 class 名同步加进 `scripts/typography-config.mjs` 里的 `SERIF_CLASS_NAMES` 或 `NUMERIC_CLASS_NAMES`（数组只填纯 class 名，不带点号）。这样它的全部汉字与符号才会被切进 WOFF2，避免上线后出现个别字回退成系统宋体。
   - 改完执行 `pnpm build` 并通过浏览器检查确认字体命中 `ProLaw Serif` / `ProLaw Serif En`。
4. **颜色与对比度底线（WCAG AA 普通文字 ≥ 4.5:1）**：
   - 浅色底（`#F5F0E6` / `#FFFCF5`）：正文用 `--ink`，链接与眉标文字用 `--accent`（`#8C652F`），标题用 `--green-deep` / `--green`。
   - 深绿底（`#183E35` / `#102D27`）：文字用 `--gold-light`（`#D8BE8D`）或浅色 `#F5F0E6` 系。
   - `--gold`（`#B08A50`）与 `rgba(152, 113, 59, ...)` 只用于边框、分隔线、装饰图形，**不要拿来在绿色或米白底上写小字**。

---

## 4. 写文章（`src/content/blog/*.md`）的排版纪律

1. **粗体标签标点外置**：写 `**摘要**：正文` 或 `**摘要：** 正文`（闭合 `**` 后有空格），**不要写 `**摘要：**正文`**。原因是 CommonMark 闭合规则：闭合 `**` 左侧紧贴中文冒号等标点、右侧紧跟汉字或数字时无法闭合，星号会原样显示在网页和 Markdown 镜像里。
2. **强调句末尾句号放外面**：写 `**先说结论**。后面接正文`，不要写 `**先说结论。**后面接正文`。
3. **提示框一律用标准引用块 `>`**：需要突出「先说结论」「口径说明」等段落时，使用 Markdown 原生 `> `（可包含多段与列表，每行前加 `>`）。主题已为 `.prose blockquote` 配好统一的 `--accent` 左边框、`--accent-soft` 底色和思源宋体 Medium 字重。
   - **严禁**直接粘贴 `<div style="border-left:...;background:...">` 旧博客 HTML：它既带死颜色绕开主题变量，又会把内部文字当作 HTML 块阻止 Markdown 粗体解析。构建门禁会直接拒绝带 `style=` 的 `.prose` 内容。
   - 多余的 `<div class="post-content">` 这类纯包裹层不再新增，让 Markdown 直接写在 frontmatter 下方即可。
4. **正文不手写 `<font>`、`<span style="font-family:...">`、行内 `font-size` / `color`**：排版样式统一由 `.prose` 控制，保证 18 篇以上文章跨年份保持一致。

---

## 5. 字体版权合规与许可（OFL 1.1）

- **母字体位置**：`scripts/fonts-src/`
  - `SourceHanSerifCN-Medium.otf`、`SourceHanSerifCN-SemiBold.otf`（Adobe Source Han Serif CN）
  - `SourceSerif4.ttf`（Adobe Source Serif 4 可变字体）
  - 同目录附带官方许可文件 `LICENSE-SourceHanSerif-OFL.txt`、`LICENSE-SourceSerif4-OFL.txt`，构建时自动复制到 `docs/fonts/` 对外公示。
- **许可证类型**：均为 **SIL Open Font License 1.1**，允许免费商用、网页自托管嵌入与子集化。母字体存放在 `scripts/fonts-src/`（不在 `public/` 下），**不会被复制到公开静态目录**，公网只能下载到按页面用字切出的 WOFF2 子集。
- **保留字体名（Reserved Font Name）**：两份 OFL 都声明保留名 `'Source'`。子集属于衍生修改版本，因此 `@font-face` 中统一使用自有字体族名 **`ProLaw Serif`** 和 **`ProLaw Serif En`**。**不要在 CSS 中把这三份 `docs/fonts/` 子集文件的 `font-family` 改回 `Source Han Serif` 或 `Source Serif`**，也不要单独打包售卖字体文件。
- **禁止商用闭源字体文件入仓**：严禁把 `msyh.ttc`（微软雅黑）、`SimSun`（中易宋体）或方正、汉仪等商业字库文件放进 `public/`、`scripts/fonts-src/` 或服务器。CSS 字体栈里写系统字体名称（调用访客自己系统已装的字体）是合法的；上传分发字体文件属于复制与网络传播行为，有侵权风险。
- **更换母字体版本**：从 Adobe 官方 GitHub 仓库（`adobe-fonts/source-han-serif`、`adobe-fonts/source-serif`）下载对应官方发行文件覆盖 `scripts/fonts-src/`，同步更新 OFL 许可证文本，本地执行 `pnpm build` 验证后再推送。

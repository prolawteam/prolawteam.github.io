import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://prolaw.top',
  base: '/',
  output: 'static',
  outDir: 'docs',
  trailingSlash: 'always',
});


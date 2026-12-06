// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkWikilinks from './src/plugins/remark-wikilinks.mjs';
import rehypeWiki from './src/plugins/rehype-wiki.mjs';
import { SITE } from './src/site.config.ts';

// https://astro.build/config
export default defineConfig({
  site: SITE.url,
  base: SITE.base,
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
    processor: unified({
      remarkPlugins: [[remarkWikilinks, { base: SITE.base }]],
      rehypePlugins: [[rehypeWiki, { repo: SITE.repo, branch: SITE.branch, site: SITE.url }]],
      remarkRehype: {
        footnoteLabel: '각주',
        footnoteBackLabel: '본문으로 돌아가기',
        footnoteBackContent: '↑',
      },
    }),
  },
});

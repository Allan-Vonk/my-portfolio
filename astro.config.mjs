import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://allanvonk.nl',
  integrations: [mdx()],
  markdown: { shikiConfig: { theme: 'github-dark' } },
});

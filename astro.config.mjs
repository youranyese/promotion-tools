import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Git Bash 在 Windows 上给出的 cwd 盘符是小写，Astro 的模块元数据按路径大小写匹配，
// 统一成大写盘符，避免构建静默丢失 CSS 或报 "No cached compile metadata"。
const root = process.cwd().replace(/^([a-z]):/, (_, drive) => `${drive.toUpperCase()}:`);

// 免费部署地址：powercalc.youranyese.workers.dev（同时影响 canonical / OG / sitemap）。
export default defineConfig({
  root,
  site: 'https://powercalc.youranyese.workers.dev',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/embed') && !page.includes('/og-card'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});

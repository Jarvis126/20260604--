import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  css: ['remixicon/fonts/remixicon.css', '~/assets/css/tailwind.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  modules: ['shadcn-nuxt', 'motion-v/nuxt'],
  shadcn: {
    prefix: 'Ui',
    componentDir: './components/shadcn',
  },
  typescript: {
    strict: true,
  },
  nitro: {
    // 阶段 4B：轻量数据底座。使用 Nitro 内置 unstorage 文件系统驱动持久化到 .data/db，
    // 无需任何第三方依赖，服务端共享、跨设备可见。后续可平滑迁移到正式数据库。
    storage: {
      db: { driver: 'fs', base: '.data/db' },
    },
    devStorage: {
      db: { driver: 'fs', base: '.data/db' },
    },
  },
  runtimeConfig: {
    supabaseServiceRoleKey: '',
    public: {
      appName: '多品牌代理业务智能成交系统 MVP',
      // 用于 canonical / sitemap 的站点基础地址；上线时通过 NUXT_PUBLIC_SITE_URL 覆盖
      siteUrl: 'https://agentpilot.example.com',
      supabaseUrl: '',
      supabaseAnonKey: '',
    },
  },
})

import { scenarios } from '../../data/scenarios'

export default defineEventHandler((event) => {
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  const now = new Date().toISOString()

  const paths = [
    '/',
    ...scenarios.map((s) => `/scenarios/${s.key}`),
    '/selection',
    '/diagnosis',
  ]

  const urls = paths
    .map((path) => {
      const priority = path === '/' ? '1.0' : '0.8'
      return `  <url>\n    <loc>${siteUrl}${path === '/' ? '' : path}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return xml
})

export default defineEventHandler((event) => {
  const siteUrl = useRuntimeConfig(event).public.siteUrl
  const body = [
    'User-agent: *',
    'Allow: /$',
    'Allow: /scenarios/',
    'Allow: /selection',
    'Allow: /diagnosis',
    // 内部 / 工作台页面不收录
    'Disallow: /login',
    'Disallow: /lead',
    'Disallow: /result',
    'Disallow: /dashboard',
    'Disallow: /sales/',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return body
})

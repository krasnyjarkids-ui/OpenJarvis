import { jsx } from '@app/html-jsx'
import { requireRealUser, requireAccountRole } from '@app/auth'
import JarvisPage from './JarvisPage.vue'

export const indexPageRoute = app.get('/', async (ctx) => {
  requireRealUser(ctx)
  requireAccountRole(ctx, 'Owner')
  return <html lang="ru"><head>
    <title>JARVIS</title>
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#07131f" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
  </head><body style="margin:0;background:#06101a"><JarvisPage /></body></html>
})

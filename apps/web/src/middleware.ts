import { defineMiddleware } from 'astro:middleware'
import { redirects } from './lib/cms'

/** Applies redirects managed in the CMS (old WordPress URLs) before routing. */
export const onRequest = defineMiddleware(async (context, next) => {
  const path = context.url.pathname.replace(/\/?$/, '/')
  const map = await redirects()
  const match = map.get(path)
  if (match) {
    if (match.code === '410') return new Response('Gone', { status: 410 })
    return context.redirect(match.to, Number(match.code) as 301 | 302)
  }
  return next()
})

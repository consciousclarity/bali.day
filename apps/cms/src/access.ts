import type { Access } from 'payload'

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

/** Public sees published items only; editors see everything. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { status: { equals: 'published' } }
}

export const isAdmin: Access = ({ req }) => req.user?.role === 'admin'

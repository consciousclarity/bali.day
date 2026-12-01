/**
 * Minimal Lexical (Payload rich text) -> HTML renderer.
 * Covers what editors use day to day: paragraphs, headings, lists, quotes, links,
 * bold/italic/underline/strikethrough/code. Unknown nodes render their children.
 */

type LexicalNode = {
  type?: string
  tag?: string
  text?: string
  format?: number | string
  listType?: 'bullet' | 'number' | 'check'
  url?: string
  fields?: { url?: string; newTab?: boolean; linkType?: string }
  children?: LexicalNode[]
}

const escape = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const safeUrl = (url: string | undefined): string => {
  if (!url) return '#'
  return /^(https?:|mailto:|tel:|\/|#)/i.test(url.trim()) ? url.trim() : '#'
}

function renderText(node: LexicalNode): string {
  let html = escape(node.text ?? '')
  const format = typeof node.format === 'number' ? node.format : 0
  if (format & 16) html = `<code>${html}</code>`
  if (format & 8) html = `<u>${html}</u>`
  if (format & 4) html = `<s>${html}</s>`
  if (format & 2) html = `<em>${html}</em>`
  if (format & 1) html = `<strong>${html}</strong>`
  return html
}

function renderNode(node: LexicalNode): string {
  const inner = (node.children ?? []).map(renderNode).join('')
  switch (node.type) {
    case 'text':
      return renderText(node)
    case 'linebreak':
      return '<br>'
    case 'paragraph':
      return inner ? `<p>${inner}</p>` : ''
    case 'heading': {
      const tag = /^h[1-6]$/.test(node.tag ?? '') ? node.tag : 'h2'
      return `<${tag}>${inner}</${tag}>`
    }
    case 'quote':
      return `<blockquote>${inner}</blockquote>`
    case 'list': {
      const tag = node.listType === 'number' ? 'ol' : 'ul'
      return `<${tag}>${inner}</${tag}>`
    }
    case 'listitem':
      return `<li>${inner}</li>`
    case 'link':
    case 'autolink': {
      const href = safeUrl(node.fields?.url ?? node.url)
      const external = /^https?:/i.test(href)
      const attrs = external ? ' rel="noopener" target="_blank"' : ''
      return `<a href="${escape(href)}"${attrs}>${inner}</a>`
    }
    case 'horizontalrule':
      return '<hr>'
    default:
      return inner
  }
}

export function richTextToHtml(value: unknown): string {
  const root = (value as { root?: LexicalNode } | null | undefined)?.root
  if (!root) return ''
  return (root.children ?? []).map(renderNode).join('')
}

/** Plain text, e.g. for meta descriptions and FAQ structured data. */
export function richTextToPlain(value: unknown): string {
  const walk = (node: LexicalNode): string =>
    node.type === 'text' ? (node.text ?? '') : (node.children ?? []).map(walk).join(node.type === 'paragraph' ? ' ' : '')
  const root = (value as { root?: LexicalNode } | null | undefined)?.root
  return root ? walk(root).replace(/\s+/g, ' ').trim() : ''
}

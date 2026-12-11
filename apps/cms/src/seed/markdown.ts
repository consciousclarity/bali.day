/**
 * A small Markdown subset -> Lexical (Payload rich text), for content written in the repository:
 * "## " and "### " headings, "- " bullet lists, paragraphs (blank-line separated),
 * **bold**, *italic* and [links](https://…). Numbered lists are deliberately not supported
 * (bali.day shows no counting numbers).
 */

type Node = Record<string, unknown>

const text = (t: string, format = 0): Node => ({ type: 'text', text: t, format, detail: 0, mode: 'normal', style: '', version: 1 })
const block = (type: string, children: Node[], extra: Node = {}): Node => ({ type, children, direction: 'ltr', format: '', indent: 0, version: 1, ...extra })

/** Inline: **bold**, *italic*, [label](url). */
function inline(s: string): Node[] {
  const out: Node[] = []
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[(.+?)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g
  let last = 0
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push(text(s.slice(last, m.index)))
    if (m[1]) out.push(text(m[1], 1))
    else if (m[2]) out.push(text(m[2], 2))
    else if (m[3]) {
      const external = /^https?:/.test(m[4])
      out.push(block('link', [text(m[3])], { fields: { linkType: 'custom', url: m[4], newTab: external } }))
    }
    last = m.index + m[0].length
  }
  if (last < s.length) out.push(text(s.slice(last)))
  return out
}

export function markdownToLexical(md: string): { root: Node } {
  const children: Node[] = []
  const lines = md.trim().split('\n')
  let para: string[] = []
  let items: string[] = []
  const flushPara = () => {
    if (para.length) children.push(block('paragraph', inline(para.join(' ')), { textFormat: 0, textStyle: '' }))
    para = []
  }
  const flushList = () => {
    if (items.length) {
      children.push(block('list', items.map((it, i) => block('listitem', inline(it), { value: i + 1 })), { listType: 'bullet', start: 1, tag: 'ul' }))
    }
    items = []
  }
  for (const raw of lines) {
    const line = raw.trimEnd()
    if (!line.trim()) { flushPara(); flushList(); continue }
    const h = line.match(/^(#{2,3}) (.+)$/)
    if (h) { flushPara(); flushList(); children.push(block('heading', inline(h[2]), { tag: h[1].length === 2 ? 'h2' : 'h3' })); continue }
    const li = line.match(/^- (.+)$/)
    if (li) { flushPara(); items.push(li[1]); continue }
    if (items.length && /^\s{2,}\S/.test(raw)) { items[items.length - 1] += ` ${line.trim()}`; continue }
    flushList()
    para.push(line.trim())
  }
  flushPara()
  flushList()
  return { root: block('root', children) }
}

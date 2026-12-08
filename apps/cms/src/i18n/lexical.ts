/**
 * Rich text (Lexical) <-> translation units. Each block (paragraph, heading, list item) becomes one
 * unit; its text pieces keep their formatting as <s i="0">…</s><s i="1">…</s>. A translator (DeepL,
 * an AI model or a person) translates the text and keeps the <s> tags, so bold, italics and links
 * stay on the right words. Shared by the DeepL task, the export script and the import task.
 */

export type LexNode = { type?: string; text?: string; children?: LexNode[]; [k: string]: unknown }

/** Text leaves per block, in document order (blocks without text are skipped). */
export function blocks(node: LexNode, acc: LexNode[][] = []): LexNode[][] {
  const kids = node.children ?? []
  if (kids.some((c) => c.type === 'text')) {
    const leaves: LexNode[] = []
    const walk = (n: LexNode) => (n.type === 'text' ? leaves.push(n) : (n.children ?? []).forEach(walk))
    kids.forEach(walk)
    if (leaves.some((l) => l.text?.trim())) acc.push(leaves)
  } else kids.forEach((c) => blocks(c, acc))
  return acc
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const unesc = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

export const isLexical = (doc: unknown): doc is { root: LexNode } => !!doc && typeof doc === 'object' && !!(doc as { root?: unknown }).root

/** One string per block: <s i="0">text</s><s i="1">bold text</s>… */
export function lexicalUnits(doc: unknown): string[] {
  if (!isLexical(doc)) return []
  return blocks(doc.root).map((leaves) => leaves.map((l, i) => `<s i="${i}">${esc(l.text ?? '')}</s>`).join(''))
}

/** Plain text of a unit (for checks and counting). */
export const unitText = (u: string) => unesc(u.replace(/<\/?s[^>]*>/g, ''))

/**
 * A copy of the English document with its text replaced by the translated units.
 * Returns ok=false (and changes nothing) if the number of blocks no longer matches.
 * A unit whose <s> tags were lost goes into the block's first piece, keeping that piece's formatting.
 */
export function applyLexicalUnits(doc: unknown, units: string[]): { doc: unknown; ok: boolean; merged: number } {
  if (!isLexical(doc)) return { doc, ok: units.length === 0, merged: 0 }
  const copy = JSON.parse(JSON.stringify(doc)) as { root: LexNode }
  const list = blocks(copy.root)
  if (list.length !== units.length) return { doc, ok: false, merged: 0 }
  let merged = 0
  list.forEach((leaves, u) => {
    const parts = [...units[u].matchAll(/<s i="(\d+)">([\s\S]*?)<\/s>/g)]
    if (parts.length === leaves.length && parts.every((m) => Number(m[1]) < leaves.length)) {
      parts.forEach((m) => (leaves[Number(m[1])].text = unesc(m[2])))
    } else {
      merged++
      leaves[0].text = unitText(units[u])
      for (let k = 1; k < leaves.length; k++) leaves[k].text = ''
    }
  })
  return { doc: copy, ok: true, merged }
}

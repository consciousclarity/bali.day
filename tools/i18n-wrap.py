#!/usr/bin/env python3
"""
Wrap static interface text in Astro templates with t('key', "English").

Usage: python3 tools/i18n-wrap.py <file.astro> [...]
Only the template part is touched (not the frontmatter, <style> or <script>). Text nodes that
contain code-like characters are left alone; review those by hand. Idempotent: text already
inside {t(...)} is not a plain text node any more.
"""
import html, json, re, sys
from pathlib import Path

SCOPES = {
    'pages/index.astro': 'home', 'pages/404.astro': 'notfound', 'pages/search.astro': 'search',
    'pages/tours/index.astro': 'tours', 'pages/tours/[slug].astro': 'tour',
    'pages/destinations/index.astro': 'destinations', 'pages/destinations/[slug].astro': 'destination',
    'pages/events/index.astro': 'events', 'pages/events/[slug].astro': 'event',
    'pages/events/balinese-calendar/index.astro': 'calendar', 'pages/events/balinese-calendar/[slug].astro': 'holyday',
    'pages/events/dewasa-ayu.astro': 'dewasa', 'pages/temples/index.astro': 'temples', 'pages/temples/[slug].astro': 'temple',
    'pages/today/index.astro': 'today', 'pages/plan/index.astro': 'plan',
}
ATTRS = ('title', 'description', 'aria-label', 'placeholder', 'alt', 'lede', 'eyebrow', 'label', 'summary')
CODEY = re.compile(r'[{}`=]|;\s*$|=>|&&|\|\||\?\.|\b[a-z_]\w*\.[a-z_]\w*\b|\breturn\s*\(|^\s*[.,)]|\)\)')
INLINE = r'(?:strong|em|b|i|a|br|code|abbr|span)'
# Block whose content is text plus simple inline markup and no expressions: translated as one unit.
BLOCK = re.compile(r'(<(p|li|dd|dt|h1|h2|h3|figcaption|small|td)\b[^>{}]*>)((?:(?!</?\2\b)[^{}<]|<' + INLINE + r'\b[^>{}]*>|</' + INLINE + r'>)*?<' + INLINE + r'\b(?:(?!</?\2\b)[^{}<]|<' + INLINE + r'\b[^>{}]*>|</' + INLINE + r'>)*)(</\2>)')


def slug(text: str) -> str:
    words = re.findall(r"[a-z0-9]+", text.lower())
    return '-'.join(words[:6]) or 'text'


def scope_for(path: Path) -> str:
    rel = str(path).split('/src/', 1)[-1]
    if rel in SCOPES:
        return SCOPES[rel]
    stem = Path(rel).stem
    return re.sub(r'(?<!^)(?=[A-Z])', '-', stem).lower().replace('site-', '')


def wrap(path: Path) -> int:
    src = path.read_text()
    parts = src.split('---', 2)
    if len(parts) < 3:
        return 0
    front, template = parts[1], parts[2]
    scope = scope_for(path)
    used: dict[str, str] = {}

    def key_for(text: str) -> str:
        k = f'{scope}.{slug(text)}'
        base, n = k, 2
        while k in used and used[k] != text:
            k, n = f'{base}-{n}', n + 1
        used[k] = text
        return k

    def call(text: str) -> str:
        return f"t('{key_for(text)}', {json.dumps(text, ensure_ascii=False)})"

    count = 0
    # Protect <style> and <script> blocks.
    chunks = re.split(r'(<(?:style|script)\b[\s\S]*?</(?:style|script)>)', template)
    for i in range(0, len(chunks), 2):
        seg = chunks[i]

        def text_node(m: re.Match) -> str:
            nonlocal count
            raw = m.group(1)
            core = raw.strip()
            if not core or not re.search(r'[A-Za-z]{2}', core) or CODEY.search(core) or '"' in core and "'" in core:
                return m.group(0)
            lead = raw[: len(raw) - len(raw.lstrip())]
            trail = raw[len(raw.rstrip()):]
            count += 1
            return '>' + lead + '{' + call(html.unescape(re.sub(r'\s+', ' ', core))) + '}' + trail + '<'

        def block(m: re.Match) -> str:
            nonlocal count
            inner = m.group(3)
            text = re.sub(r'<[^>]+>', '', inner)
            outside = re.sub(r'<(\w+)\b[^>]*>[\s\S]*?</\1>', '', inner)  # text not inside an inline element
            if not re.search(r'[A-Za-z]{2}', outside) or not re.search(r'[A-Za-z]{2}', text) or CODEY.search(text) or '"' in inner and "'" in inner:
                return m.group(0)
            count += 1
            html_src = re.sub(r'\s+', ' ', inner).strip()
            kept.append(m.group(1) + '<Fragment set:html={' + call(html_src) + '} />' + m.group(4))
            return f'\x00{len(kept) - 1}\x00'

        kept: list[str] = []
        # Units translated earlier (<Fragment set:html={t(...)} />) must not be touched again.
        seg = re.sub(r'<Fragment set:html=\{t\([^\n]*?\)\} />', lambda m: (kept.append(m.group(0)), f'\x00{len(kept) - 1}\x00')[1], seg)
        seg = BLOCK.sub(block, seg)
        seg = re.sub(r'>([^<>]+)<', text_node, seg)
        seg = re.sub(r'\x00(\d+)\x00', lambda m: kept[int(m.group(1))], seg)

        def attr(m: re.Match) -> str:
            nonlocal count
            name, value = m.group(1), m.group(2)
            if not re.search(r'[A-Za-z]{2}', value) or CODEY.search(value):
                return m.group(0)
            count += 1
            return f' {name}={{{call(html.unescape(value))}}}'

        seg = re.sub(r'\s(' + '|'.join(ATTRS) + r')="([^"]+)"', attr, seg)
        chunks[i] = seg
    template = ''.join(chunks)

    if count and not re.search(r'import \{[^}]*\bt\b[^}]*\} from [\'"][./]+lib/i18n[\'"]', front):
        depth = str(path).split('/src/', 1)[-1].count('/')
        rel = '../' * depth + 'lib/i18n'
        front = front.rstrip('\n') + f"\nimport {{ t }} from '{rel}'\n" if front.strip() else f"\nimport {{ t }} from '{rel}'\n"
    path.write_text('---' + front + '---' + template)
    return count


if __name__ == '__main__':
    total = 0
    for f in sys.argv[1:]:
        n = wrap(Path(f))
        total += n
        print(f'{n:4d}  {f}')
    print(f'{total:4d}  total')

# Translation hand-off for Hermes (geekobot)

Paste the prompt from the chat into Hermes. Hermes reads this file from its own clone of `consciousclarity/bali.day`.

---

You are translating the bali.day website from English into eight languages. bali.day is a Bali travel and culture site with tours, destinations, temples, festivals and practical information for people living in Bali.

Explain what you are doing as you go, in short plain sentences, so I can follow every step.

## Languages, in this order

Each language is finished completely before the next one starts.

| Code | Language | Branch |
|---|---|---|
| `id` | Indonesian: finish what is missing (see below) | `i18n/id` |
| `fr` | French | `i18n/fr` |
| `zh` | Chinese, Simplified (mainland) | `i18n/zh` |
| `ko` | Korean | `i18n/ko` |
| `ja` | Japanese | `i18n/ja` |
| `de` | German | `i18n/de` |
| `ru` | Russian | `i18n/ru` |
| `es` | Spanish | `i18n/es` |

## Limits

- Work only in a fresh clone of `https://github.com/consciousclarity/bali.day`. Use one branch per language, created from the latest `main` when you start that language.
- Change only files in `apps/cms/src/i18n/translations/<code>/`. Never edit `translations/en/` (the source), code, or anything outside the repository.
- Do not merge to `main`, deploy, call the CMS or any API, or install anything beyond what `npx` fetches.
- Do not use any translation service (DeepL, Google Translate…). Translate yourself.
- If you cannot push a branch, stop after the first batch and tell me. Do not ask for a token.

## Setup

```bash
git clone https://github.com/consciousclarity/bali.day.git && cd bali.day
npx --yes tsx tools/i18n-check.mts id   # Node 22+; shows what is done for a language
```

For each language:

```bash
git checkout main && git pull
git checkout -b i18n/<code>
```

## The files

Source (read only): `translations/en/<name>.json`. Target: `translations/<code>/<name>.json`. Every target file already exists: `{}` for strings and `[]` for the others. If `translations/en/pages.json` is still `[]` when you start, pull `main` again later: the guides are exported after they go live.

**`strings.json`** holds the interface texts as a flat map: `{ "key": "English text" }`. In the target, use the same keys and the translated text, and keep the keys sorted.

**`temples`, `categories`, `events`, `pages`, `places`, `tours` and `destinations`** hold arrays of entries (`pages` are the Living in Bali guides; `places` are the written beach, market and park guides, whose names stay as they are):

```json
{ "id": 15, "slug": "sanur-village-festival-2027", "hash": "919abe296a",
  "fields": { "title": "…", "excerpt": "…" },
  "body": ["<s i=\"0\">First paragraph…</s><s i=\"1\">…</s>", "…"] }
```

In the target, write the same `id`, `slug` and `hash`, the translated `fields` (every field the English has), and a `body` array of the same length as the English, with one translated string per English string. Entries without a `body` in English have none in the target. Keep the entries in the same order as the English file, and never add entries that are not in it.

**Order within a language:** `strings`, `categories`, `temples`, `events`, `pages`, `places`, `tours`, then `destinations` (the longest).

**Indonesian is mostly done.** What is missing:
- 11 new entries in `id/events.json` (the 2027 festivals). Keep the 4 already there.
- The `body` of all 115 tours. Their fields are already translated and marked `"bodyLater": true`: keep the fields, add `body`, and remove `bodyLater`.
- All 46 destinations.
- All the guides in `pages`.

## Hard rules (the checker enforces most of them)

1. Keep every `<s i="n">…</s>` tag exactly: same numbers, same order, nothing added or removed. Translate only the text between the tags.
2. Keep `{placeholders}` in curly braces unchanged, for example `{town}` or `{date}`.
3. In `strings.json`, keep any HTML (`<strong>`, `<em>`, `<a …>`) exactly, translating only the text inside it.
4. Keep every number, price, time and distance with the same value. Write it the local way, but always as digits:
   - Indonesian and German: `1.717`
   - French and Russian: `1 717`
   - Chinese, Japanese, Korean and Spanish: `1,717` (Spanish may also use `1717`)

   Keep times as `06:30`, and keep prices in rupiah.
5. Keep these terms in their Latin spelling in every language: Bali Day, Galungan, Kuningan, Nyepi, odalan, penjor, banjar, wuku, sasih, Purnama, Tilem, dewasa ayu, pura, pemangku, sulinggih, pedanda, canang, Kecak, Legong, Barong, ogoh-ogoh, Saraswati, Pagerwesi, Siwaratri, Melasti, Ngembak Geni, Pengerupukan, Tumpek, Kajeng Kliwon, Penampahan, pawukon, Saka, subak, gamelan, penanggal, pangelong, otonan, wariga, Ngusaba. The same goes for the day names (Redite, Soma, Anggara, Buda, Wraspati, Sukra, Saniscara, Umanis, Paing, Pon, Wage, Kliwon) and the prayer names (Imsak, Subuh, Dzuhur, Ashar, Maghrib, Isya).
   - In Chinese, Japanese, Korean and Russian, you may add a local rendering in brackets the first time a term appears in an entry: `Galungan（加隆安节）`, `Galungan（ガルンガン）`, `Galungan(갈룽안)`, `Galungan (Галунган)`.
6. Place names:
   - Indonesian, French, German and Spanish keep them as they are (Ubud, Tirta Empul, Nusa Penida, Pura Besakih).
   - Chinese, Japanese, Korean and Russian use the established local name where one exists, followed by the Latin name in brackets at its first mention in each entry, for example `乌布（Ubud）`, `ウブド（Ubud）`, `우붓(Ubud)` or `Убуд (Ubud)`. Where no local name exists, keep the Latin name.
7. Do not add counting or numbering that the English does not have, such as "1.", "01", "(3 of 10)" or "day 2". This is a design rule for the whole site.
8. Do not add facts, prices, opening hours or claims that are not in the English, and do not drop any. Long marketing intros may be tightened a little, but the meaning of every sentence must survive.
9. Do not change `id`, `slug` or `hash`. Keep the JSON valid UTF-8, with real characters rather than escapes.

## Style per language

- **Indonesian**: natural, warm travel-magazine Bahasa Indonesia, using "Anda". Use "pura" for temple, "sawah terasering" for rice terraces and "melukat" for purification. Match the existing `id/strings.json`.
- **French**: "vous" and natural travel-guide French. Put a non-breaking space before `: ; ? !` and use « guillemets ».
- **Chinese (Simplified)**: mainland usage, clear and friendly travel-guide prose. Use full-width punctuation (，。：；？！（）「」) and no spaces between Chinese characters.
- **Korean**: polite formal style (-습니다/-세요) and natural travel-guide Korean. Use the standard spacing rules.
- **Japanese**: です・ます style, natural travel-guide Japanese, with full-width punctuation (、。「」（）).
- **German**: "Sie", natural travel-guide German, with „Anführungszeichen“. Avoid needless anglicisms.
- **Russian**: lowercase «вы», natural travel-guide Russian, with «ёлочки» quotes. Write "ё" where it belongs.
- **Spanish**: neutral international Spanish using "tú", understandable in Spain and Latin America, with ¿…? and ¡…!.
- **Every language**: interface strings are short labels and buttons, so keep them as short as the English. The tone is factual, with sentence case and no em dashes.

## Work in batches and check every batch

Translate 10 entries at a time (for strings, 100 keys at a time). After every batch:

```bash
node -e "JSON.parse(require('fs').readFileSync('apps/cms/src/i18n/translations/<code>/<name>.json','utf8'))"
npx --yes tsx tools/i18n-check.mts <code> <name>
git add apps/cms/src/i18n/translations/<code> && git commit -m "i18n <code> <name>: <what this batch covered>"
git push -u origin i18n/<code>
```

Fix every **ERROR** before going on. A warning is acceptable only when there is a real reason: a place or brand name that is identical to the English, a number written the local way with the same value, or a term with an added local rendering. Note these reasons for your report.

After each batch, give me one line saying what you finished and what comes next. If you are interrupted, continue from the last pushed batch. The check output shows what is already done.

## When a language is finished

`npx --yes tsx tools/i18n-check.mts <code>` must report `0 errors`, and every file must have all its entries (strings X/X, every collection N/N). Report:

- the language and its branch
- the final check output
- the warnings you left and why
- every passage you were unsure about, as slug plus paragraph number, or key

Then start the next language from a fresh `main`. Do not merge. I review each branch; the deploy imports it with the CMS task `import-translations`, and the language is switched on in the menu.

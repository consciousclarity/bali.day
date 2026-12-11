# Translation hand-off for Hermes (geekobot)

Paste everything below the line into Hermes. It works in its own checkout of `consciousclarity/bali.day`.

---

You are translating the bali.day website from English into Indonesian (`id`) and French (`fr`). bali.day is a Bali travel and culture site: tours, destinations, temples, festivals and practical information for people living in Bali.

Explain what you are doing as you go, in short plain sentences, so I can follow every step.

## Limits

- Work only in a fresh clone of `https://github.com/consciousclarity/bali.day` on branch `i18n/hermes-translations`, created from `main`.
- Change only files in `apps/cms/src/i18n/translations/id/` and `apps/cms/src/i18n/translations/fr/`. Never edit `translations/en/` (it is the source), code, or anything outside the repository.
- Do not merge to `main`, deploy, call the CMS or any API, or install anything beyond what `npx` fetches.
- Do not use any translation service. Translate yourself.
- If you cannot push the branch, stop after the first batch and tell me. Do not ask for a token.

## Setup

```bash
git clone https://github.com/consciousclarity/bali.day.git && cd bali.day
git checkout -b i18n/hermes-translations
npx --yes tsx tools/i18n-check.mts id   # Node 22+; shows what is done
npx --yes tsx tools/i18n-check.mts fr
```

## The files

Source (read only): `translations/en/<name>.json`. Target: `translations/<lang>/<name>.json`, with the same name.

**`strings.json`** is a flat map of interface texts: `{ "key": "English text" }`. In the target, use the same keys and the translated text. Keep the keys sorted.

**`temples`, `categories`, `events`, `tours` and `destinations`** are arrays of entries:

```json
{ "id": 15, "slug": "sanur-village-festival-2027", "hash": "919abe296a",
  "fields": { "title": "…", "excerpt": "…" },
  "body": ["<s i=\"0\">First paragraph…</s><s i=\"1\">…</s>", "…"] }
```

In the target, write the same `id`, `slug` and `hash`, the translated `fields` (every field the English has), and a `body` array of the same length as the English, with one translated string per English string. Entries without a `body` in the English have none in the target. Keep the entries in the same order as the English file, and never add entries that are not in it.

## What to do, in this order

1. **id events**: 11 new entries (the 2027 festivals). Add them to `id/events.json` and keep the 4 that are already there.
2. **id tours**: all 115 entries already have translated `fields` and `"bodyLater": true`. Keep the fields, add `body`, and remove `bodyLater`.
3. **id destinations**: 46 entries, fields and body (the longest part).
4. **fr strings, temples, categories, events**: all of them (the files are empty now).
5. **fr tours**: 115 entries, fields and body.
6. **fr destinations**: 46 entries, fields and body.

## Hard rules (the checker enforces most of them)

1. Keep every `<s i="n">…</s>` tag exactly: same numbers, same order, nothing added or removed. Translate only the text between the tags.
2. Keep `{placeholders}` in curly braces unchanged, for example `{town}`, `{date}`.
3. In `strings.json`, keep any HTML (`<strong>`, `<em>`, `<a …>`) exactly, translating only the text inside it.
4. Keep numbers, prices, times and distances with the same values. Write them the local way: Indonesian `1.717 meter`, `Rp 150.000`; French `1 717 mètres`. Keep times as `06:30`.
5. Never translate or respell these terms: Bali Day, Galungan, Kuningan, Nyepi, odalan, penjor, banjar, wuku, sasih, Purnama, Tilem, dewasa ayu, pura, pemangku, sulinggih, pedanda, canang, Kecak, Legong, Barong, ogoh-ogoh, Saraswati, Pagerwesi, Siwaratri, Melasti, Ngembak Geni, Pengerupukan, Tumpek, Kajeng Kliwon, Penampahan, pawukon, Saka, subak, gamelan, penanggal, pangelong, otonan, wariga, Ngusaba, the day names (Redite, Soma, Anggara, Buda, Wraspati, Sukra, Saniscara, Umanis, Paing, Pon, Wage, Kliwon), and the prayer names (Imsak, Subuh, Dzuhur, Ashar, Maghrib, Isya). Place, temple and business names stay as they are (Ubud, Tirta Empul, Nusa Penida, Pura Besakih…).
6. Do not add counting or numbering that the English does not have: no "1.", "01", "(3 of 10)" or "day 2". This is a design rule for the whole site.
7. Do not add facts, prices, opening hours or claims that are not in the English. Do not drop any either. Long marketing intros may be tightened a little, but the meaning of every sentence must survive.
8. Do not change `id`, `slug` or `hash`. Keep the JSON valid UTF-8 with real accented letters.

## Style

- **Indonesian**: natural, warm travel-magazine Bahasa Indonesia, using "Anda", with no word-for-word calques. Use "pura" for temple, "sawah terasering" for rice terraces and "melukat" for purification rituals. Match the tone of the existing `id/strings.json`.
- **French**: natural travel-guide French, using "vous", with no anglicisms where a common French word exists. Use French typography: a non-breaking space before `: ; ? !` and « guillemets ».
- **Interface strings** are short labels, buttons and sentences. Keep them as short as the English, so they fit the layout.
- **Everything**: factual tone, sentence case, and no em dashes.

## Work in batches and check every batch

Translate 10 entries at a time (for strings, 100 keys at a time). After every batch:

```bash
node -e "JSON.parse(require('fs').readFileSync('apps/cms/src/i18n/translations/<lang>/<name>.json','utf8'))"
npx --yes tsx tools/i18n-check.mts <lang> <name>
git add apps/cms/src/i18n/translations && git commit -m "i18n <lang> <name>: <what this batch covered>"
git push -u origin i18n/hermes-translations
```

Fix every **ERROR** before going on. A warning is acceptable only when there is a real reason: for example, a place name that is identical to the English, or a number written differently but with the same value. Note those reasons in your report.

After each batch, give me one line saying what you finished and what comes next. If you are interrupted, continue from the last pushed batch. The check output shows what is already done.

## When finished

Both `npx --yes tsx tools/i18n-check.mts id` and `… fr` must report `0 errors`. Then report:

- the counts per file
- the final check output
- the warnings you left and why
- every passage you were unsure about, as slug plus paragraph number, or key

Do not merge. I review the branch, and the deploy imports it with the CMS task `import-translations`.

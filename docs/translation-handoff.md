# Translation hand-off: long texts (Hermes/MiniMax or Antigravity/Gemini)

Paste everything below the line into the agent. It works in a checkout of `consciousclarity/bali.day`.

---

You are translating long-form travel content for bali.day from English into **{LANG}** (`id` = Indonesian, `fr` = French). Work only inside the repository checkout. Do not touch anything outside `apps/cms/src/i18n/translations/{LANG}/`, and do not deploy, commit to `main` or call any API that writes to the CMS.

## Files

- Source (read only): `apps/cms/src/i18n/translations/en/tours.json` and `en/destinations.json`.
- Target: `apps/cms/src/i18n/translations/{LANG}/tours.json` and `{LANG}/destinations.json`.
  `id/tours.json` already has titles and excerpts with `"bodyLater": true`. Keep those fields as they are, add `body`, and remove `bodyLater`.

Each source entry looks like this:

```json
{ "id": 1, "slug": "badung-denpasar", "hash": "fd7bf0471e",
  "fields": { "title": "…", "excerpt": "…" },
  "body": ["<s i=\"0\">First paragraph…</s><s i=\"1\">Second…</s>", "…"] }
```

Write the target entry with the **same** `id`, `slug` and `hash`, the translated `fields`, and a `body` array of the **same length**, one translated string per English string.

## Hard rules (the checker enforces them)

1. Keep every `<s i="n">…</s>` tag exactly: same numbers, same order, nothing added or removed. Translate only the text between the tags.
2. Keep `{placeholders}` in curly braces unchanged.
3. Keep numbers, prices, times and distances as numbers. Write them the local way (Indonesian `1.717 meter`, French `1 717 mètres`) but never change the value.
4. Keep these Balinese terms as they are, never translated or respelled: Galungan, Kuningan, Nyepi, odalan, penjor, banjar, wuku, sasih, Purnama, Tilem, dewasa ayu, pura, pemangku, sulinggih, pedanda, canang, Kecak, Legong, Barong, ogoh-ogoh, Saraswati, Pagerwesi, Siwaratri, Melasti, Tumpek, Kajeng Kliwon, subak, gamelan, otonan, wariga, Ngusaba, Bali Day. Place names (Ubud, Tegallalang, Tirta Empul, Nusa Penida …) stay as they are too.
5. Do not change `slug`, `id` or `hash`. Do not add entries that are not in the English file.
6. JSON must stay valid UTF-8 with real accented letters (no `é` escapes needed, but they are allowed).

## Style

- Indonesian: natural, warm travel-magazine Bahasa Indonesia, "Anda" form, no word-for-word calques. Use "pura" for temple, "sawah terasering" for rice terraces, "melukat" for purification rituals.
- French: "vous", natural travel-guide French, no anglicisms where a common French word exists.
- Tone stays factual. Do not add claims, prices or opening hours that are not in the English.
- Long marketing intros ("Welcome, explorers!") may be tightened slightly, but the meaning of every sentence must survive.

## Work in batches

Do 10 entries at a time. After each batch run:

```bash
npx tsx tools/i18n-check.mts {LANG} tours
npx tsx tools/i18n-check.mts {LANG} destinations
```

Fix every **error** before going on. Warnings about a glossary term or "identical to English" are acceptable only when the English word really is the right word (a place name, a brand).

## When finished

- Both checks report `0 errors`.
- Push to a branch named `i18n/{LANG}-long-texts` and report: entries translated, the final check output, and any passages you were unsure about (slug + paragraph number). Do not merge.

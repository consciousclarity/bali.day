# Place Guides Progress & Resumable State (bali.day)

This document tracks the editorial guide expansion across all 389 imported places on `bali.day`.

## 1. Source of Truth & Operational Files

- **Place facts (OSM data):** `apps/cms/src/seed/places/<type>.json` (managed by `tools/places-check.mts` and the `import-places` task).
- **Editorial content & verified market days:** `apps/cms/src/seed/places/editorial.ts` (validated by `tools/place-guides-check.mts`).
- **Resumable progress state:** `docs/guides-progress.json` (machine-readable state for all 389 places).
- **Tiering logic:** `tools/guides-tier.py` (objective classification script; `--json` prints the per-place tier and reason).
- **Human review log:** `docs/NEEDS_HUMAN_REVIEW.md` (flagged duplicates, conflicting sources, closed venues).

The tier describes the **place**, not the prose. It is assigned from the staged OSM record plus a short, auditable list of researched decisions before any guide is drafted, so a place never gains a tier because a guide happens to exist for it. `tools/guides-tier.py` is the single source of that mapping and `docs/guides-progress.json` mirrors it.

---

## 2. Tiering Strategy & Classification

Every place is assigned an objective Tier before guide authoring to avoid padding minor pins:

- **Tier 1 — Flagship (43 places):**
  The landmarks the site already publishes as flagship guides (the 33 existing guides, keyed by OSM id) plus the major markets the brief names as flagship, such as Pasar Gianyar.
  - **Deliverable:** Full editorial guide (350–600 words) + complete verified structured metadata.
  - **Indexing:** Eligible for `index` once quality gates pass.

- **Tier 2 — Solid Local (127 notable regional spots):**
  Well-known local markets, solid beaches/waterfalls, family playgrounds and neighborhood squares worth knowing about. Includes the six researched Gianyar markets below.
  - **Deliverable:** Compact field card (150–250 words) + verified structured metadata.
  - **Indexing:** Eligible for `index` once verified.

- **Tier 3 — Long-Tail Directory Pin (219 minor/local-only spots):**
  Small neighborhood *pasar*, minor access points, hyper-local parks. Includes Pasar Desa Adat Mas Ubud from this batch.
  - **Deliverable:** Clean, accurate structured metadata + a 2–3 sentence factual summary stating what it is and who it is for.
  - **Indexing:** Remains `noindex` unless enriched with verified ground truth.

**Classification signals, in order:** the curated flagship set, then a hand-researched decision recorded with its reason, then a Wikidata id, then a generic OSM label, then a named venue in a destination bali.day covers, then OSM opening hours, then a named beach/waterfall/mall/square/playground in a covered destination. Everything else is a long-tail pin. The researched decisions are a short explicit list in `tools/guides-tier.py` so the mapping stays reviewable.

---

## 3. Current Progress Summary (As of 2026-12-18)

- **Total imported places:** 389
- **Tier 1 places:** 43 (33 verified existing guides + 10 researched or wikidata-backed)
- **Tier 2 places:** 127
- **Tier 3 places:** 219
- **Verified guides (already live):** 33
- **Written in current batch (Gianyar markets):** 8
- **Flagged for human review:** 1 (`node/12522480901` Ubud Street Market, a duplicate of `way/238194819` Pasar Ubud)

Counts live in `docs/guides-progress.json` under `counts` and are regenerated from the same data as the tier map.

---

## 4. Batch Execution Log

### Batch 1: Gianyar Markets (Written 2026-12-18)

Eight guides written in `editorial.ts`, all checked on 2026-12-18. Word counts are of the body as written.

- `way/496241512` **Pasar Umum Gianyar** — Tier 1, 479 words, no `marketDay`. Named as a flagship market in the brief. Sources: Gianyar Regency release (1771 origin, 1994 renovation, 2021 inauguration, 1,643 lots, 95 kiosks, 143 shops, solar panels, Balinese script signage), Bali Aktual (address, five-storey building on nearly 13,000 m², Waze hours), Balipost (1,342 registered traders, 11% inactive, retribution fee instead of rent).
- `node/13410196901` **Pasar Umum Singakerta** — Tier 2, 235 words, `marketDay: ['daily']`. Sources: Gianyar Regency (1.5 ha land, 284 units split 176 kios and 108 lots, trader-funded, opened February 2013, funbike promotion), ANTARA (traders moved from Pasar Ubud), Google Maps (5–9 AM daily, Pasar Jukut Paku).
- `node/12863417711` **Peliatan Night Market** — Tier 2, 184 words, `marketDay: ['daily']`. Sources: Jungle Club Ubud (opposite Puri Peliatan on Jalan Cok Gede Rai, walk and ride times from central Ubud), Google Maps (287 reviews, 11 AM–11 PM daily).
- `way/554783106` **sayan market** — Tier 2, 164 words, `marketDay: ['daily']`. Sources: Google Maps for Pasar Tradisional Sayan (652 reviews, 6:10 AM–9:30 PM daily) and Sayan Night Market (6–11 PM daily), Wanderlog (evening food trade), Jungle Club (Jalan Raya Tebongkang, Singakerta).
- `way/1376467121` **Pasar Tampaksiring** — Tier 2, 163 words, `marketDay: ['daily']`. Sources: Google Maps (530 reviews, 4 AM–6 PM daily, ceremony equipment), Mio Travel (Jl. Pertiwi Brata No. 200, banten and flowers, cash only).
- `way/1462308548` **Pasar Keramas** — Tier 2, 186 words, `marketDay: ['daily']`. Sources: NusaBali (revitalisation completed, 190 traders, 26 shops and kiosks, 144 lots over two floors, night-market use), ANTARA (regency opening ceremony, land dispute), Google Maps (Blahbatuh listing).
- `way/391619140` **Tirta Empul Market** — Tier 2, 207 words, no `marketDay`. Sources: Budaya Bali (trading since the early 1970s, handcrafts, agricultural produce and spices, cinderamata and textiles, permanent kiosks and temporary stands, traders keeping the market going through the tourist boom and the weather), Google Maps (Pasar seni Tirta Empul).
- `way/328141815` **Pasar Desa Adat Mas Ubud** — Tier 3, factual summary only, no body, no `marketDay`. Sources: Google Maps (Jl. Raya Mas No. 123, Trans Metro Dewata bus stops either side of the wet market, breakfast stalls), Kompas TV (whirlwind damage to the market guard post), a police enforcement post, and the Desa Mas village page (woodcarving).

`node/12522480901` **Ubud Street Market** — Tier 3, flagged for human review as a duplicate of Pasar Ubud (135 m apart, same complex). No guide written.

**Notes on this batch**

- `marketDay: ['daily']` is set only where a source publishes a full weekly schedule. Where two sources disagree on the hours (Pasar Umum Gianyar, Pasar Tampaksiring), the conflict is recorded in `docs/NEEDS_HUMAN_REVIEW.md` and no day value is asserted for Gianyar.
- No opening hours, entry fees or phone numbers are asserted in prose. The repo's editorial checker rejects clock times, prices and phone numbers in guide text, so hours are described in words only.
- `checkedAt` was added to `PlaceEditorial` so each entry can carry its own verification date. `editorial.ts` still defaults to `EDITORIAL_CHECKED` (2026-12-15) for entries that predate this batch, and the `seed-place-guides` task honours a per-entry date when present.

---

## 5. Listing Behaviour (Phase 0 finding)

`/places/markets/` renders correctly and is not empty. The category listings read from the live CMS rather than from the staged JSON, so a place only appears on the site once it has been imported and published. At the time of writing the live markets listing returned 118 market links against 94 market records in the staged data, because the listing also links related destinations and neighbouring places.

No architectural change was made. The listing was left as it is and the guide work was pushed through the existing CMS seed path.

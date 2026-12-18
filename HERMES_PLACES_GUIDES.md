# Autonomous Handoff: Authentic Place Guides for bali.day

## 1. Mission & Prime Directive
Your job is to research, verify, and write original, reliable, up-to-date guides for the imported places on `bali.day` across all categories (markets, beaches, waterfalls, malls, playgrounds, parks, squares).

**Quality over speed.** Take as long as needed—even if this runs across multiple days and sessions. Never rush, never pad thin places with generic filler, and **never invent facts**. A short, honest, verified entry is infinitely better than a long, hallucinated one.

---

## 2. Guardrails (Non-Negotiable)
- **Branch discipline:** Create and work on a dedicated branch: `content/places-guides`. Never commit directly to `main`.
- **No deployments & no external side effects:** Do NOT deploy, do NOT trigger production builds/webhooks, and do NOT touch `wp.bali.day` or any unrelated directories.
- **No fabricated data:** Never guess opening hours, entry fees, parking costs, or Balinese *Pasaran* / *Triwara* market days. If a fact cannot be verified from a reliable source, leave the field `null` / omitted and log it for human review.
- **No AI travel clichés:** Strictly forbidden phrases include (but are not limited to): *"hidden gem," "vibrant tapestry," "bustling hub," "must-visit," "rich cultural heritage," "something for everyone," "tranquil oasis," "unforgettable experience," "nestled in the heart of."*

---

## 3. Phase 0: Workspace Inspection & Resumable State (Do This First)
Before writing a single guide:
1. Inspect the repository structure, `docs/places-handoff.md` (if present), the place data schema, seed/content files, and validation scripts (e.g., `tools/places-check.mts`).
2. Check why `/places/markets/` (or any other category listing) may currently render empty, and document your finding in `GUIDES_PROGRESS.md` without making unapproved architectural changes.
3. Create a resumable state file at `docs/guides-progress.json` (or `.hermes/guides-progress.json` if gitignored—prefer tracked in `docs/` so progress persists cleanly across sessions) that lists every place slug, category, regency, assigned **Tier**, and status (`pending`, `researched`, `written`, `verified`, `needs_review`).
4. Create `docs/NEEDS_HUMAN_REVIEW.md` to log any place with conflicting sources, permanently closed status, duplicate entries, or unverified critical details.

---

## 4. Tiering Strategy (Classify Before Writing)
Do not force long essays onto minor neighborhood pins. Classify every place into one of three tiers first:

- **Tier 1 — Flagship (Top ~30–50 places across Bali):**
  Major markets (e.g., Pasar Badung, Pasar Gianyar, Pasar Sukawati, Pasar Sindhu), iconic beaches, major waterfalls, and standout parks/malls.
  - **Output:** Full editorial guide (350–600 words) + complete verified structured metadata.
  - **Indexing:** Eligible for `index` once all quality gates pass.

- **Tier 2 — Solid Local (~100–150 notable regional spots):**
  Well-known local markets, solid beaches/waterfalls, family playgrounds, and neighborhood squares worth knowing about.
  - **Output:** Compact field card (150–250 words) + verified structured metadata.
  - **Indexing:** Eligible for `index` once verified.

- **Tier 3 — Long-Tail Directory Pin (Remaining minor/local-only spots):**
  Small neighborhood *pasar*, minor access points, or hyper-local parks.
  - **Output:** Clean, accurate structured metadata + a 2–3 sentence factual summary stating what it is and who it's for. No padded prose.
  - **Indexing:** Keep `noindex` unless enriched with verified ground truth.

---

## 5. Strict Two-Step Workflow Per Place
Process places in **small batches of 5–10**, grouped by **category and regency** (start with **Markets in Gianyar**, then expand regency by regency, then move to the next category).

### Step A: Fact-First Research (No Writing Yet)
For each place in the batch, gather verifiable facts and save them to a structured research record before drafting any prose:
- **Status check:** Confirm the place is still open/operating (not permanently closed or demolished).
- **Local identity:** Exact local name and subtype (e.g., for markets: *Pasar Tradisional*, *Pasar Seni*, *Pasar Senggol* / night market, or hybrid).
- **Schedule:** Verified operating hours, peak vs. quiet hours (e.g., morning wet markets winding down by 9–10 AM), and Balinese *Pasaran* / *Triwara* market days (*Pasah*, *Beteng*, *Kajeng*) **only if verified**.
- **Practical logistics:** Car vs. scooter parking reality, road access/stairs (for waterfalls/beaches), cash-only vs. QRIS, and typical entry/retribution fees (only if recently confirmed).
- **Source hierarchy (in order of preference):**
  1. Recent Indonesian-language local reporting (*Radar Bali*, *Bali Express*, *NusaBali*, regency *Pemkab* / *Dispar* pages).
  2. Recent Google Maps / OpenStreetMap data and consistent recent visitor reports (2025–2026).
  3. Cross-referenced local directories.
  *(Avoid recycling generic English SEO travel blogs.)*
- **Provenance:** Record `last_verified_at` (YYYY-MM-DD) and at least 1–2 source URLs/notes per place.

### Step B: Constrained Editorial Writing
Draft the guide **strictly from your verified Step A research**:
- **Lead with utility:** Sentences 1–2 must tell a real person what this place actually is, who it's for, and when it's worth going.
- **Be concretely honest:** If car parking is tight, if a market is strictly a 5 AM local produce market with nothing open at noon, or if a beach has strong currents and isn't for swimming—state that plainly.
- **Match the schema:** Populate all required fields cleanly without breaking existing types or frontmatter.
- **No padding:** Stop writing the moment you run out of verified, useful facts.

---

## 6. Batch Verification & Git Discipline
After completing each batch of 5–10 places:
1. **Self-audit every entry in the batch:**
   - Zero banned clichés.
   - Zero unverified hours, fees, or market days.
   - `last_verified_at` is set.
   - Tier matches the length and `index`/`noindex` status.
2. **Run repo checks:** Execute `npx tsx tools/places-check.mts` (and any typecheck/lint/build validation script present in `package.json`). Fix any errors before moving on.
3. **Update `docs/guides-progress.json`** with the completed batch.
4. **Commit cleanly:** Make one focused commit per batch, e.g.:
   `content(places): add verified guides for Gianyar markets (batch 1/3)`

---

## 7. Autonomous Execution Loop
1. Read `docs/guides-progress.json` at the start of every session to resume exactly where you left off.
2. Continue batch by batch until all places are processed.
3. If you hit a rate limit, network issue, or ambiguous schema constraint, save your state, log the issue in `docs/NEEDS_HUMAN_REVIEW.md`, commit completed work, and pause cleanly rather than guessing.
4. When a full category is finished, write a brief summary of completed counts, Tier breakdown, and items flagged in `docs/NEEDS_HUMAN_REVIEW.md`.

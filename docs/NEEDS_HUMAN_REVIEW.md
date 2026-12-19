# Needs Human Review (bali.day place guides)

Places where the sources disagree, the record looks wrong, or a fact could not be verified. Each entry says what was found, why it was left unresolved, and what would settle it. Nothing here is published as fact on bali.day until it is settled.

Ordered by how much it affects what readers see.

---

## 1. Pasar Umum Gianyar (`way/496241512`) — conflicting operating hours

**Found.** Google Maps publishes 3 AM–5 PM for all seven days of the week. Bali Aktual (1 October 2026) reports the same market with Waze hours of 08:00–15:00 Monday to Thursday and 08:00–14:00 on Friday, with no weekend hours at all.

**Conflict.** The two listings disagree on both the opening time and whether the market trades at the weekend. Google Maps implies it opens overnight and every day; Waze implies a normal daytime schedule, weekdays only.

**Decision.** No `marketDay` value is set for this place, and no hours are stated in the guide. The guide says trading starts in the small hours and that listings disagree about the weekend.

**To settle.** A call to the regency's Disperindag, or a current photo of the market on a Saturday or Sunday morning, would confirm whether it opens at the weekend.

---

## 2. Pasar Tampaksiring (`way/1376467121`) — conflicting operating hours

**Found.** Google Maps publishes 4 AM–6 PM for all seven days. Mio Travel states 5 AM–10 AM. A local social media post referenced during research said many traders stay open into the night.

**Conflict.** The closing time differs by eight hours between the two listings, and the night trade is disputed.

**Decision.** `marketDay: ['daily']` is set because both sources agree the market trades every day, and the guide describes it as a morning market without claiming a closing time.

**To settle.** The same as above: a regency or trader confirmation of the closing time.

---

## 3. Ubud Street Market (`node/12522480901`) — duplicate of Pasar Ubud

**Found.** The OSM record sits 135 m from `way/238194819` Pasar Ubud, and both cover the same evening market complex in central Ubud. Ubud Street Market has no sources of its own.

**Decision.** No guide written. Status `needs_review`, tier 3, in `docs/guides-progress.json`.

**To settle.** Confirm the two records describe one venue. If so, this record should be merged into Pasar Ubud or retired in OpenStreetMap. The open question is whether Pasar Ubud's existing guide already covers the street market, or whether the street market needs its own page.

---

## 4. Pasar Desa Adat Mas Ubud (`way/328141815`) — neighbouring market with a different name

**Found.** The OSM record sits 5 m from the Google Maps listing "Pasar Desa Pakraman Mas" (Jl. Raya Mas No. 123), which is treated as the same place. A second nearby listing, "Pasar Mas Ubud" (Jl. Raya Mas No. 104), sits 225 m away, and a third, "Pasar Desa Adat Kengetan", is about 2.5 km away. The Maps listing for Pakraman Mas shows no opening hours, and its reviews are largely about a driving instructor who appears to have used the address.

**Decision.** Written as a tier 3 fact card with no `marketDay` and no hours, since no source publishes a schedule for it.

**To settle.** Whether Pakraman Mas and Pasar Mas Ubud are two separate markets 225 m apart, or the same market listed twice under two names. That changes what a reader should expect to find at either address.

---

## 5. Sayan (`way/554783106`) — one OSM polygon, two named markets

**Found.** The OSM polygon is 113 m from the Google Maps listing "Pasar Tradisional Sayan" and 110 m from "Sayan Night Market". The two Maps listings sit about 24 m apart and have different hours: 6:10 AM–9:30 PM for the traditional market and 6 PM–11 PM for the night market. Jungle Club Ubud places the night market on Jalan Raya Tebongkang in Singakerta, a different street from the traditional market.

**Decision.** Written as one place covering the traditional market and the evening food trade in the same area, with the night market named and located separately. `marketDay: ['daily']` is set because both listings publish a full seven-day schedule.

**To settle.** Whether the two Maps listings and the one OSM polygon describe one market that changes character through the day, or two separate venues that should be two records. The 24 m gap between the two Maps listings is small enough that this matters for how the guide reads.

---

## 6. Pasar Keramas (`way/1462308548`) — listed as open 24 hours

**Found.** The Google Maps listing for Pasar Desa Pakraman Keramas publishes "Open 24 hours" for every day of the week. NusaBali and ANTARA both describe it as a market with 190 traders that trades by day and is used as a night market in the evening. A market with fixed stalls and staffed toilets open continuously through the night is unusual.

**Decision.** `marketDay: ['daily']` is set, on the strength of the two Indonesian reports and the Maps listing. No hours are stated in the guide.

**To settle.** The 24-hour listing is most likely a Maps data-entry default for a market that trades at night. Worth correcting on Maps, and worth confirming the evening hours with the village.

---

## 7. Tirta Empul Market (`way/391619140`) — destination mapped to Bangli

**Found.** The staged record has `destination: bangli-city` while `area` reads "Manukaya, Tampaksiring, Gianyar". Pura Tirta Empul and the whole Tampaksiring area are in Gianyar Regency, not Bangli. The same mismatch affects Pasar Tampaksiring (`way/1376467121`, destination `bangli-city`, area "Tampaksiring, Gianyar").

**Decision.** Left as imported, because the destination mapping is OSM import data and changing it is a data fix rather than an editorial one. The guides describe the locations by their real addresses and do not mention Bangli.

**To settle.** The destination mapping for these two records should move from `bangli-city` to `gianyar`. This affects the destination pages and the site map, not the guide text.

---

## 8. Pasar Singakerta (`node/13410196901`) — maps listing carries unrelated reviews

**Found.** The Google Maps listing for Singakerta Traditional Market (Pasar Jukut Paku Singakerta) publishes 5–9 AM every day, which is the schedule the guide relies on. Its review summary, however, is about scooter riding lessons with a local instructor, and one reviewer describes a driving school.

**Decision.** The schedule is used. The reviews are not cited or drawn on, since they appear to belong to a business that shares the listing.

**To settle.** Whether the listing is a shared business listing. If the 5–9 AM hours belong to the instructor rather than the market, the schedule would need to come from the regency instead.

---

## 9. Peliatan Night Market (`node/12863417711`) — official name unclear

**Found.** Google Maps lists the venue as "Night Market Peliatan". Jungle Club Ubud calls it "Night Market Peliatan" and also refers to it as "Pasar Malam Ubud". A separate Maps listing, "Pasar Desa Peliatan", sits about 96 m away.

**Decision.** The guide uses the Maps name, which matches the OSM record, and does not claim a Balinese name for it.

**To settle.** Whether the market is also known as Pasar Malam Ubud, and whether Pasar Desa Peliatan is a daytime market in the same complex or a separate one.

---

## 10. Dead source links in the existing guides

**Found.** A link check over every source URL in `editorial.ts` found three URLs that return 404 and two whose host does not respond. All five sit in the guides published before this campaign, not in the Gianyar batch:

- `https://disparda.baliprov.go.id/en/pandawa-beach/2020/09/` — Pantai Pandawa (`way/284984714`)
- `https://disparda.baliprov.go.id/en/2332-2/2020/08/` — Air Terjun Tukad Cepung (`node/5002610612`)
- `https://www.swiss-belhotel.com/en-gb/swiss-belhotel-tuban/experiences/kedonganan-fish-market` — Pasar Ikan Jimbaran (`way/386307269`)
- `https://greenerbali.com/ubud-market` — Pasar Ubud (`way/238194819`)
- `https://allabali.com/?p=1433` — Alun-Alun Kota Gianyar (`way/326541189`)

Both hosts behind the first and third URLs return 404 at their root as well, so the pages have moved rather than the links being mistyped.

**Decision.** Left untouched. The brief is explicit that the existing guides are live content and a new batch adds entries rather than rewriting ones that already ship, so the dead links are reported here instead of edited in place.

**To settle.** Each of the five needs a replacement source that still resolves. The same check also reported 25 URLs that answer 403 or 429 to an automated request, from Wikipedia, the Hotels.com network and world-of-waterfalls.com. Those sites are up and serve the pages to a browser, so they are not dead links and need no action.

---

## 11. Unverified market days across the long tail

**Found.** No Balinese week-day schedule (*Pasaran*, *Triwara*) has been confirmed for any of the Gianyar markets written so far. The only schedules confirmed are the seven-day "daily" schedules published by Google Maps for Peliatan, Sayan, Tampaksiring, Keramas and Singakerta.

**Decision.** Only `daily` is used. No *Pasaran* or *Triwara* day is asserted anywhere, and no market day was inferred from a nearby market.

**To settle.** A regency market calendar, or a Bali day-of-week market cycle confirmed in local reporting, would allow these to be recorded properly.

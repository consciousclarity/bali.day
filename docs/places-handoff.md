# Brief for Hermes: download and clean Bali places from OpenStreetMap

Repository: `consciousclarity/bali.day`. Work on a new branch **`data/places-osm`** from `main`. Do not touch any other branch, wp.bali.day, the VPS or the CMS. Open nothing on the server; this is a data-only job in the repo.

## What to produce

Seven JSON files in `apps/cms/src/seed/places/`, replacing the empty `[]` files that are there now:

`beach.json`, `market.json`, `mall.json`, `playground.json`, `park.json`, `square.json`, `waterfall.json`

Each file is a JSON array of objects in this exact shape. Leave out a field, or use `null`, when OpenStreetMap has no value for it. **Never invent a value.**

```json
{
  "osm": "way/123456789",
  "name": "Pantai Pererenan",
  "type": "beach",
  "lat": -8.64321,
  "lng": 115.11845,
  "destination": "canggu-berawa",
  "area": "Pererenan, Mengwi, Badung",
  "address": null,
  "openingHours": null,
  "website": null,
  "wikidata": "Q12345678",
  "marketDay": [],
  "marketHours": null,
  "facilities": ["parking", "toilets"],
  "goodFor": ["surfing", "sunset"]
}
```

| Field | Rule |
|---|---|
| `osm` | `node/<id>`, `way/<id>` or `relation/<id>`. Unique across all seven files. It is how the import recognises a place on the next run. |
| `name` | The OSM `name` tag, as signposted (usually Indonesian: "Pantai …", "Pasar …"). Trim spaces. Fix ALL CAPS to normal capitals. Do not translate. If only `name:en` exists, use it. |
| `type` | Must match the file name. |
| `lat`, `lng` | The node position, or the centre of the way/relation (Overpass `out center`). Five decimals. Inside Bali only: lat −9.2…−8.0, lng 114.4…115.8. Drop anything outside (Lombok, Java, Nusa Islands are inside the box: keep Nusa Penida, Lembongan and Ceningan). |
| `destination` | Slug of the bali.day destination it belongs to, from `apps/cms/src/seed/places/_destinations.json`. Use the nearest `"kind": "town"` entry if it is within 7 km; otherwise the `"kind": "regency"` entry for the regency the place is in (Denpasar and Badung both use `badung-denpasar`). Use `null` only if neither fits. |
| `area` | "Village, district, regency" from the OSM address tags (`addr:village`/`addr:suburb`, `addr:district`, `addr:city`/`is_in`), or from the admin boundaries the point falls in (admin_level 7 = kecamatan, 5 = kabupaten/kota). Plain names, no "Kecamatan"/"Kabupaten" prefixes. |
| `address` | `addr:street` + `addr:housenumber` when present. |
| `openingHours` | The OSM `opening_hours` tag as it is. |
| `website` | `website` or `contact:website`, only if it starts with http:// or https://. |
| `wikidata` | The `wikidata` tag ("Q…"). |
| `marketDay` | Markets only. Only from an explicit tag or note in OSM (e.g. `market:days`, `opening_hours` with a Balinese day, or a description that names the day). Allowed values: `daily`, `Umanis`, `Paing`, `Pon`, `Wage`, `Kliwon`, `Pasah`, `Beteng`, `Kajeng`. A plain daily `opening_hours` like `Mo-Su 05:00-12:00` means `["daily"]`. Otherwise `[]`. Do not guess market days. |
| `marketHours` | Markets only: the hours as written, e.g. `"05:00-10:00"` or `"17:00-23:00"` for night markets, from `opening_hours`. |
| `facilities` | From OSM tags on the object itself only: `toilets=yes` → `toilets`, `parking`/`capacity` on the object → `parking`, `wheelchair=yes` → `wheelchair`, `shower=yes` → `showers`, `lifeguard=yes` → `lifeguard`, `atm=yes` → `atm`, `shelter=yes`/`covered=yes` → `shade`. Allowed: `parking`, `toilets`, `food`, `shade`, `lifeguard`, `prayer-room`, `wheelchair`, `showers`, `atm`. |
| `goodFor` | Only from explicit tags: `sport=surfing` → `surfing`, `sport=swimming` → `swimming`, `leisure=playground` inside a park → `kids` on that park. Allowed: `kids`, `swimming`, `surfing`, `snorkelling`, `sunset`, `local-life`. Leave empty when unsure. |

## What to download

One Overpass query per type, for the Bali province area (`area["ISO3166-2"="ID-BA"]`). Use `out center tags;`.

| File | OSM filter | Keep |
|---|---|---|
| beach | `natural=beach`, `leisure=beach_resort` | named only |
| market | `amenity=marketplace` | named only; include night markets (`pasar senggol`, `pasar malam`) |
| mall | `shop=mall`, `shop=department_store` with a name containing Mall, Plaza, Galeria, Centre/Center, Square | named only; drop small shops |
| playground | `leisure=playground` | named, or unnamed but inside a named `leisure=park` (then name it "Playground at <park name>") |
| park | `leisure=park`, `leisure=garden` with `garden:type=botanical` or `access=yes` | named only; drop private villa gardens and hotel gardens |
| square | `place=square`; `leisure=park` or `landuse=grass` or `leisure=pitch` whose name starts with "Alun-alun", "Lapangan Puputan", "Lapangan" plus a town name | named only |
| waterfall | `waterway=waterfall`, `natural=waterfall` | named only |

## Clean-up rules

1. **Unnamed or generic names out.** Drop anything with no name, or a name that is only a category ("Pantai", "Pasar", "Taman", "Lapangan", "Beach", "Parkir", "Toilet").
2. **One place, one entry.** OSM often has the same beach as a node and a way, or a market as two touching ways. Keep the larger/better-tagged object and drop the other. The checker flags same-name places within 300 m of each other.
3. **Not a public place, not in.** Drop villa, hotel, resort, school, private club and military objects (e.g. names with "Villa", "Hotel", "Resort", "SD/SMP/SMA", tags `access=private`). Hotel beach clubs are not beaches.
4. **No invention.** Every value must come from OSM tags or the admin boundaries. No descriptions, no ratings, no prices, no photos, no Google Maps data.
5. **Attribution.** The data is © OpenStreetMap contributors under the ODbL. Keep the `osm` id on every entry; the site credits OSM on every page.
6. Sort each file by `name`.

## Check, commit, report

```bash
npx tsx tools/places-check.mts
```

It must end with `0 errors`. Fix the data, not the checker. Read the warnings and fix what is wrong (ALL CAPS names, missing destinations you can assign).

Commit only the seven JSON files on `data/places-osm` with a message like "Places from OpenStreetMap (beaches, markets, …)", push the branch, and report back:

- the branch name and commit SHA,
- the checker summary line,
- anything you dropped in bulk and why (for example "removed 40 hotel beaches"),
- any type where OSM coverage looked thin.

Do not merge, deploy, or run the import. Claude reviews the files and runs the import task on the server.

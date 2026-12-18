#!/usr/bin/env python3
"""
Derive objective Tiers for every imported place on bali.day.

Tier 1 — Flagship: a place readers plan a trip around. Full guide, indexed.
Tier 2 — Solid local: worth a compact field card. Indexed once verified.
Tier 3 — Long-tail directory pin: accurate structured metadata only, stays noindex.

The tier describes the PLACE, not the prose. It is decided from the staged
OpenStreetMap record and from the editorial brief, and it is written before any
guide is drafted, so a place never gets a tier because a guide happens to exist
for it. Tier 1 is reserved for the places the brief names as flagship markets
and for the landmarks that already carry a flagship guide; everything else is
graded by the signals below.

Run: python tools/guides-tier.py            # counts
     python tools/guides-tier.py --json     # per-place tier + reason
"""
import json
import os
import re
import sys
from collections import Counter

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TYPES = ['beach', 'market', 'mall', 'playground', 'park', 'square', 'waterfall']

# The flagship set: the landmarks the site already publishes as flagship guides,
# plus the major markets the editorial brief names as Tier 1 (Pasar Gianyar).
# Keyed by OSM id so the assignment survives a slug or name change.
FLAGSHIP_IDS = {
    'relation/9754137',   # Pantai Melasti
    'relation/9845879',   # Bingin Beach
    'way/156791354',      # Pantai Padang Padang
    'way/128027878',      # Pantai Balangan
    'way/260605192',      # Pantai Kuta
    'node/986320558',     # Jimbaran Beach
    'way/284984714',      # Pantai Pandawa
    'way/285154447',      # Pantai Lovina
    'relation/9869698',   # Kelingking Beach
    'node/1757186004',    # Sekumpul Waterfall
    'node/1454965010',    # Tegenungan Blangsinga
    'node/5002610612',    # Air Terjun Tukad Cepung
    'node/815318079',     # Gitgit Waterfall
    'node/5234482708',    # Nungnung
    'node/4858759616',    # Tibumana
    'node/275573945',     # Air Terjun Aling-Aling
    'node/4423304495',    # Banyumala Waterfall
    'way/847886880',      # Pasar Badung
    'way/314738900',      # Pasar Kumbasari
    'way/419885979',      # Pasar Umum Sukawati
    'way/238194819',      # Pasar Ubud
    'node/9963415817',    # Pasar Senggol Gianyar
    'node/6805049371',    # Pasar Malam Sindhu
    'way/386307269',      # Pasar Ikan Jimbaran
    'way/37107816',       # Lapangan Puputan Badung
    'way/225169977',      # Lapangan Puputan Margarana
    'way/326541189',      # Alun-Alun Kota Gianyar
    'way/544229222',      # Taman Budaya Garuda Wisnu Kencana
    'way/375772848',      # Taman Kota Denpasar
    'node/5926515804',    # Taman Kertha Gosa
    'way/520645071',      # Beachwalk Bali
    'way/130633772',      # Discovery Mall Bali
    'node/13759134644',   # Playground at Taman Kota Denpasar
    'way/496241512',      # Pasar Umum Gianyar (named as flagship in the brief)
}

# Places researched and graded by hand for this batch, with the reason recorded.
# Every other place is graded by the signals below, so this stays small and
# auditable. Tier 3 means the place earns a factual summary, not a guide.
RESEARCHED_TIERS = {
    'node/13410196901': (2, 'regency-built market with a documented 2013 opening'),
    'node/12863417711': (2, 'well-known night market with a regular evening trade'),
    'way/554783106': (2, 'traditional market with a full daily schedule'),
    'way/1376467121': (2, 'traditional market with a full daily schedule'),
    'way/1462308548': (2, 'revitalised market with 190 traders and a night market'),
    'way/391619140': (2, 'art market trading since the early 1970s'),
    'way/328141815': (3, 'neighbourhood market; verified metadata only'),
    'node/12522480901': (3, 'duplicate of way/238194819 Pasar Ubud'),
}

TOP_DESTINATIONS = {
    'ubud', 'gianyar', 'denpasar-city', 'kuta', 'seminyak', 'sanur', 'nusa-dua', 'jimbaran',
    'canggu-berawa', 'uluwatu', 'klungkung', 'lovina', 'legian', 'ungasan', 'bangli-city',
    'tanah-lot', 'lembongan', 'sidemen', 'munduk', 'negara', 'candidasa', 'tabanan', 'buleleng',
    'karangasem', 'kintamani', 'bedugul', 'jatiluwih', 'amed', 'pemuteran',
    'west-bali-national-park', 'nusa-penida', 'badung-denpasar',
}

NOTABLE_PATTERN = re.compile(
    r'^(Pasar (Senggol|Seni|Malam|Umum)\b|Pasar Desa Adat\b|Pasar Umum\b|'
    r'Alun-Alun|Lapangan\b|Taman Kota\b|Air Terjun\b|Pantai\b)', re.I)

GENERIC_PATTERN = re.compile(
    r'^(public beach|airud park|old style|hide and seek|children court|'
    r'unicorn playground|babaloon playground|peek-a-boo kids cafe|anugrah park|emilys park|darma|'
    r'robinson|park23|n2h park|the bhatara park|tojan park|the difable statue garden|'
    r'palapa xii b park|gunung agung park|field|sentul|indus|bale park|aurora media garden|'
    r'garden of hope|north area sacred park|beji samuan park|bike park besakih|'
    r'bumi perkemahan kampoeng peneng|puak park|pura beji park|pura gunung sari park)', re.I)


def load_staged():
    staged = []
    for t in TYPES:
        path = os.path.join(REPO_ROOT, 'apps', 'cms', 'src', 'seed', 'places', f'{t}.json')
        with open(path, encoding='utf-8') as f:
            for p in json.load(f):
                staged.append({**p, 'type': t})
    return staged


def classify_tier(place):
    """Return (tier, reason) for one staged place."""
    osm = place['osm']
    if osm in FLAGSHIP_IDS:
        return 1, 'flagship place with a published flagship guide'
    if osm in RESEARCHED_TIERS:
        return RESEARCHED_TIERS[osm]
    if place.get('wikidata'):
        return 1, 'Wikidata id ' + place['wikidata']
    if GENERIC_PATTERN.match(place['name']):
        return 3, 'generic OpenStreetMap label'
    is_top_dest = place.get('destination') in TOP_DESTINATIONS
    if is_top_dest and NOTABLE_PATTERN.match(place['name']):
        return 2, 'named venue in a destination bali.day covers'
    if place.get('openingHours'):
        return 2, 'OpenStreetMap records opening hours'
    if is_top_dest and place['type'] in ('beach', 'waterfall') and re.search(r'\b(Waterfall|Air Terjun|Pantai)\b', place['name']):
        return 2, 'named beach or waterfall in a destination bali.day covers'
    if is_top_dest and place['type'] in ('mall', 'square', 'playground'):
        return 2, 'mall, square or playground in a destination bali.day covers'
    return 3, 'long-tail directory pin'


def main():
    staged = load_staged()
    counts = Counter()
    rows = []
    for p in staged:
        tier, reason = classify_tier(p)
        counts[tier] += 1
        rows.append({'osm': p['osm'], 'name': p['name'], 'tier': tier, 'reason': reason})
    if '--json' in sys.argv:
        print(json.dumps(rows, ensure_ascii=False, indent=1))
        return
    print(f"Total places: {len(staged)}")
    print(f"Tier 1 (Flagship): {counts[1]}")
    print(f"Tier 2 (Solid Local): {counts[2]}")
    print(f"Tier 3 (Directory Pin): {counts[3]}")


if __name__ == '__main__':
    main()

/**
 * Bali news feeds and the topics that decide which headlines reach "Today in Bali".
 * A headline is kept only when its title matches a topic below and none of the excluded
 * words, so national politics, sport, business and crime stories stay out.
 *
 * Feeds checked on 2026-12-18 (all RSS 2.0 and updated daily). The Bali Sun (last post
 * October 2026) and Coconuts Bali (last post 2023) have stopped and are left out.
 */
export type Feed = { source: string; url: string; lang: 'en' | 'id' }

export const FEEDS: Feed[] = [
  { source: 'The Bali Times', url: 'https://thebalitimes.com/feed/', lang: 'en' },
  { source: 'ANTARA Bali', url: 'https://bali.antaranews.com/rss/terkini.xml', lang: 'id' },
  { source: 'NusaBali', url: 'https://www.nusabali.com/rss', lang: 'id' },
  { source: 'Tribun Bali', url: 'https://bali.tribunnews.com/rss', lang: 'id' },
]

export type Topic =
  | 'weather' | 'roads' | 'transport' | 'immigration' | 'rules' | 'culture'
  | 'events' | 'services' | 'holidays' | 'health' | 'safety'

/** In order of precedence: a headline gets the first topic it matches. Lower case, whole words. */
export const TOPICS: [Topic, string[]][] = [
  ['weather', ['cuaca', 'hujan', 'banjir', 'longsor', 'angin kencang', 'gelombang tinggi', 'bmkg', 'siklon', 'gempa', 'erupsi', 'gunung agung', 'gunung batur', 'tsunami',
    'weather', 'rain', 'rainy', 'flood', 'floods', 'flooding', 'landslide', 'storm', 'high waves', 'cyclone', 'earthquake', 'eruption', 'volcano', 'mount agung', 'mount batur']],
  ['transport', ['bandara', 'ngurah rai', 'penerbangan', 'maskapai', 'pelabuhan', 'penyeberangan', 'gilimanuk', 'padangbai', 'ketapang', 'fast boat', 'kapal cepat',
    'airport', 'flight', 'flights', 'airline', 'airlines', 'harbour', 'harbor', 'ferry', 'ferries', 'route', 'routes']],
  ['roads', ['jalan ditutup', 'penutupan jalan', 'pengalihan arus', 'rekayasa lalu lintas', 'macet', 'kemacetan', 'lalu lintas', 'jalan rusak', 'jalan tol',
    'traffic', 'road closure', 'road closed', 'roads closed', 'detour', 'congestion', 'toll road']],
  ['services', ['pemadaman listrik', 'listrik padam', 'pln', 'pdam', 'air bersih', 'bbm', 'spbu', 'pertalite', 'elpiji', 'lpg', 'sampah',
    'power outage', 'blackout', 'electricity', 'water supply', 'fuel', 'petrol', 'waste', 'rubbish']],
  ['holidays', ['libur', 'cuti bersama', 'jadwal operasional', 'natal', 'tahun baru', 'idul fitri', 'lebaran', 'jam buka',
    'holiday', 'holidays', 'public holiday', 'opening hours', 'christmas', 'new year', "new year's eve"]],
  ['immigration', ['imigrasi', 'visa', 'overstay', 'deportasi', 'dideportasi', 'kitas', 'izin tinggal',
    'immigration', 'deported', 'deportation', 'visa on arrival', 'golden visa', 'residence permit']],
  ['rules', ['pungutan wisatawan', 'pungutan wisman', 'larangan', 'dilarang', 'aturan wisatawan', 'surat edaran', 'tata tertib',
    'tourist levy', 'levy', 'ban', 'banned', 'bans', 'new rules', 'rules for tourists', 'dress code', 'regulation', 'crackdown']],
  ['health', ['dbd', 'demam berdarah', 'rabies', 'wabah', 'keracunan', 'vaksin', 'virus',
    'dengue', 'outbreak', 'food poisoning', 'vaccine', 'vaccination', 'bali belly', 'hospital']],
  ['safety', ['tenggelam', 'terseret arus', 'basarnas', 'tim sar', 'kebakaran', 'evakuasi',
    'drowned', 'drowning', 'rip current', 'rescue', 'rescued', 'wildfire', 'evacuation', 'evacuated', 'warning']],
  ['culture', ['upacara', 'odalan', 'piodalan', 'galungan', 'kuningan', 'nyepi', 'ogoh-ogoh', 'melasti', 'ngaben', 'saraswati', 'pagerwesi', 'pura', 'desa adat',
    'ceremony', 'ceremonies', 'temple', 'cremation', 'procession', 'balinese culture']],
  ['events', ['festival', 'konser', 'pameran', 'pawai', 'pesta kesenian', 'karnaval',
    'concert', 'exhibition', 'parade', 'carnival', 'market', 'opening', 'reopen', 'reopens']],
]

/** Any of these in a title keeps the headline out, whatever topic it matches. */
export const EXCLUDE: string[] = [
  // sport
  'liga', 'piala', 'sepak bola', 'timnas', 'fifa', 'bali united', 'real madrid', 'man city', 'manchester', 'liverpool', 'everton', 'barcelona', 'juventus', 'semifinal', 'final', 'motogp', 'badminton', 'league', 'football', 'cup',
  // national politics and business
  'prabowo', 'dpr', 'dprd', 'partai', 'pilkada', 'makar', 'kabinet', 'korupsi', 'kpk', 'kejati', 'saham', 'ihsg', 'inflasi', 'apbn', 'apbd', 'pajak', 'kredit', 'umkm', 'bpjs',
  // crime and courts
  'ditangkap', 'dibekuk', 'diringkus', 'pencurian', 'mencuri', 'perampokan', 'jambret', 'pembunuhan', 'dibunuh', 'mutilasi', 'narkoba', 'sabu', 'ekstasi', 'pencabulan', 'cabul', 'judi', 'penipuan', 'sidang', 'vonis', 'divonis', 'tersangka', 'terdakwa', 'polisi buru', 'aniaya', 'penganiayaan',
  'arrested', 'arrest', 'theft', 'stolen', 'robbery', 'murder', 'killed', 'stabbed', 'assault', 'drugs', 'drug', 'smuggling', 'smuggled', 'fraud', 'scam', 'court', 'sentenced', 'jailed', 'suspect', 'suspects', 'police hunt',
]

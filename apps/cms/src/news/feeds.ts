/**
 * Bali news feeds and the rules that decide which headlines reach "Today in Bali".
 *
 * The test for every headline: does it change what a visitor or a resident does in Bali
 * this week? Weather warnings, closed roads, flights and ferries, power and water cuts,
 * holidays and opening times, new rules or visa policy, festivals and ceremonies pass.
 * Single cases (one deportation, one arrest, one accident), crime, courts, politics,
 * business, sport, awards and official meetings do not.
 *
 * A headline is kept when its title matches a topic below and none of the excluded words.
 * Indonesian outlets also carry national news, so their headlines must name a place in
 * Bali too, except holidays and opening times, which apply island-wide.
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
  ['weather', ['cuaca ekstrem', 'peringatan dini', 'hujan lebat', 'hujan deras', 'banjir', 'longsor', 'angin kencang', 'gelombang tinggi', 'bmkg', 'siklon', 'gempa', 'erupsi', 'gunung agung', 'gunung batur', 'tsunami', 'abu vulkanik',
    'weather warning', 'heavy rain', 'flood', 'floods', 'flooding', 'flash flood', 'landslide', 'landslides', 'storm', 'high waves', 'cyclone', 'earthquake', 'eruption', 'volcano', 'volcanic ash', 'mount agung', 'mount batur']],
  ['transport', ['bandara', 'penerbangan', 'maskapai', 'pelabuhan', 'penyeberangan', 'gilimanuk', 'padangbai', 'ketapang', 'fast boat', 'kapal cepat', 'rute baru', 'jadwal kapal',
    'airport', 'flight', 'flights', 'airline', 'airlines', 'harbour', 'harbor', 'ferry', 'ferries', 'new route', 'direct flights', 'shuttle']],
  ['roads', ['jalan ditutup', 'penutupan jalan', 'pengalihan arus', 'rekayasa lalu lintas', 'macet', 'kemacetan', 'jalan rusak', 'jalan tol', 'perbaikan jalan', 'one way', 'satu arah',
    'traffic', 'road closure', 'road closed', 'roads closed', 'detour', 'congestion', 'toll road', 'roadworks', 'road works']],
  ['services', ['pemadaman listrik', 'listrik padam', 'pemadaman', 'gangguan listrik', 'air pdam', 'pdam', 'krisis air', 'air bersih', 'antrean bbm', 'stok bbm', 'spbu', 'pertalite', 'elpiji', 'lpg', 'tpa', 'sampah menumpuk', 'sinyal',
    'power outage', 'blackout', 'electricity', 'water supply', 'water shortage', 'fuel', 'petrol', 'fuel queues', 'rubbish', 'waste collection', 'internet']],
  ['holidays', ['libur', 'cuti bersama', 'jadwal operasional', 'jam operasional', 'natal', 'tahun baru', 'idul fitri', 'lebaran', 'jam buka', 'tutup sementara', 'nyepi',
    'holiday', 'holidays', 'public holiday', 'opening hours', 'christmas', 'new year', "new year's eve", 'closed', 'temporarily closed', 'work from home']],
  ['rules', ['pungutan wisatawan', 'pungutan wisman', 'pungutan wna', 'kebijakan visa', 'aturan visa', 'visa on arrival', 'e-visa', 'golden visa', 'larangan', 'dilarang', 'aturan baru', 'aturan wisatawan', 'surat edaran', 'tata tertib', 'tiket masuk',
    'tourist levy', 'levy', 'visa', 'visa policy', 'ban', 'banned', 'bans', 'new rules', 'rules for tourists', 'dress code', 'regulation', 'entry fee', 'ticket prices', 'permit']],
  ['health', ['dbd', 'demam berdarah', 'rabies', 'wabah', 'keracunan', 'vaksinasi', 'kualitas udara', 'polusi',
    'dengue', 'outbreak', 'food poisoning', 'vaccination', 'bali belly', 'air quality', 'pollution']],
  ['safety', ['terseret arus', 'arus balik pantai', 'rip current', 'basarnas', 'bendera merah', 'evakuasi', 'kebakaran hutan',
    'rip currents', 'red flag', 'evacuation', 'evacuated', 'wildfire', 'safety warning', 'jellyfish', 'sea lice']],
  ['culture', ['upacara', 'odalan', 'piodalan', 'galungan', 'kuningan', 'ogoh-ogoh', 'melasti', 'ngaben', 'saraswati', 'pagerwesi', 'karya agung', 'pecaruan', 'tawur',
    'ceremony', 'ceremonies', 'temple festival', 'cremation', 'procession', 'balinese new year']],
  ['events', ['festival', 'konser', 'pameran', 'pawai', 'pesta kesenian', 'karnaval', 'pasar malam', 'bazar',
    'concert', 'exhibition', 'parade', 'carnival', 'night market', 'reopen', 'reopens', 'reopening', 'opens', 'new beach club', 'new restaurant']],
]

/** Any of these in a title keeps the headline out, whatever topic it matches. */
export const EXCLUDE: string[] = [
  // single cases of enforcement: they change nothing for anyone else
  'deport', 'deported', 'deportation', 'deportasi', 'dideportasi', 'overstay', 'watchlist', 'blacklist', 'blacklisted', 'detained', 'detention', 'ditahan', 'diamankan', 'dicekal', 'denda adat',
  // crime and courts
  'ditangkap', 'dibekuk', 'diringkus', 'pencurian', 'mencuri', 'perampokan', 'jambret', 'pembunuhan', 'dibunuh', 'mutilasi', 'narkoba', 'sabu', 'ekstasi', 'pencabulan', 'cabul', 'judi', 'penipuan', 'sidang', 'vonis', 'divonis', 'tersangka', 'terdakwa', 'polisi buru', 'aniaya', 'penganiayaan', 'pelaku',
  'arrested', 'arrest', 'theft', 'stolen', 'robbery', 'murder', 'killed', 'stabbed', 'assault', 'drugs', 'drug', 'smuggling', 'smuggled', 'fraud', 'scam', 'scammer', 'court', 'sentenced', 'jailed', 'suspect', 'suspects', 'police hunt',
  // single deaths and accidents
  'jenazah', 'mayat', 'bunuh diri', 'tidak bernyawa', 'ditemukan tewas', 'kecelakaan', 'tabrakan', 'body found', 'found dead', 'suicide', 'crash', 'collision',
  // sport
  'liga', 'piala', 'sepak bola', 'timnas', 'fifa', 'bali united', 'real madrid', 'man city', 'manchester', 'liverpool', 'everton', 'barcelona', 'juventus', 'semifinal', 'final', 'motogp', 'badminton', 'league', 'football', 'cup', 'tournament', 'turnamen',
  // awards, contests and official meetings
  'juara', 'lomba', 'raih', 'meraih', 'penghargaan', 'award', 'awards', 'wins', 'sosialisasi', 'audiensi', 'rapat', 'mou', 'kunjungan kerja', 'kunker', 'lantik', 'dilantik', 'pelantikan', 'seminar', 'webinar', 'workshop',
  // national politics and business
  'prabowo', 'dpr', 'dprd', 'partai', 'pilkada', 'makar', 'kabinet', 'korupsi', 'kpk', 'kejati', 'saham', 'ihsg', 'inflasi', 'apbn', 'apbd', 'pajak', 'kredit', 'umkm', 'bpjs', 'investasi', 'investment', 'investor',
]

/** Place names in Bali; Indonesian headlines must name one (except holidays). */
export const BALI_PLACES: string[] = [
  'bali', 'denpasar', 'badung', 'mangupura', 'gianyar', 'tabanan', 'buleleng', 'singaraja', 'karangasem', 'amlapura', 'klungkung', 'semarapura', 'bangli', 'jembrana',
  'kuta', 'legian', 'seminyak', 'canggu', 'kerobokan', 'jimbaran', 'uluwatu', 'pecatu', 'nusa dua', 'benoa', 'sanur', 'ubud', 'kintamani', 'batur', 'bedugul', 'lovina', 'amed', 'tulamben', 'candidasa',
  'nusa penida', 'nusa lembongan', 'nusa ceningan', 'gilimanuk', 'padangbai', 'tanah lot', 'mengwi', 'sukawati', 'tegallalang', 'munduk', 'pemuteran', 'medewi', 'ngurah rai', 'serangan',
]

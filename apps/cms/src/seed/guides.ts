import type { Payload } from 'payload'
import { markdownToLexical } from './markdown'

/**
 * "Living in Bali" guides: practical pages for residents, written from official sources and
 * shown under /living/<slug>/ with their last-checked date and sources. Seeded once per slug;
 * after that, edit them in the CMS (re-running the task leaves existing pages alone).
 * Facts checked on 11 December 2026.
 */
type Guide = { slug: string; title: string; excerpt: string; order: number; sources: { label: string; url?: string }[]; body: string }

const CHECKED = '2026-12-11'

export const GUIDES: Guide[] = [
  {
    slug: 'nyepi',
    order: 10,
    title: 'Nyepi: the Day of Silence',
    excerpt: 'What Nyepi means for everyone living in Bali: the rules for the day, what closes, what to have at home, and the evening before and the morning after.',
    sources: [
      { label: 'Antara: Ngurah Rai airport stops for 24 hours on Nyepi (2026)', url: 'https://bali.antaranews.com/berita/400962/bandara-ngurah-rai-berhenti-operasi-sementara-24-jam-selama-nyepi' },
      { label: 'CNBC Indonesia: Komdigi asks operators to stop mobile data on Nyepi (2026)', url: 'https://www.cnbcindonesia.com/tech/20260318192749-37-720163/pemerintah-imbau-provider-matikan-internet-24-jam-saat-nyepi-di-bali' },
      { label: 'bali.day Balinese calendar', url: '/events/balinese-calendar/' },
    ],
    body: `
In 2027 Nyepi falls on **Monday 8 March**. From 6 am that day until 6 am the next morning the whole island stops. Balinese Hindus mark the first day of the Saka new year with silence, fasting and reflection, and everyone else on the island, residents and visitors of every faith, takes part by staying in.

## The four restraints
Nyepi follows the Catur Brata Penyepian:
- **Amati geni**: no fire or light. Keep lights off or very low, and curtains closed after dark.
- **Amati karya**: no work.
- **Amati lelungan**: no travel. Stay at home or in your hotel; streets and beaches are closed.
- **Amati lelanguan**: no entertainment. Keep music, television and voices low.

Pecalang, the village security guards, patrol the streets and send people back inside.

## What closes
- Ngurah Rai airport closes for 24 hours from 6 am. No flights land or leave.
- Ports and ferry crossings close, and traffic stops on every road.
- Shops, markets, restaurants and offices close. Cash machines may not be refilled, so take out cash beforehand.
- Mobile data has been switched off across Bali for Nyepi in recent years. In 2026 the communications ministry asked operators to stop mobile data and internet television for the day. Home Wi-Fi usually keeps working.
- Hospitals and emergency services keep working. If you might need them, for example late in a pregnancy or with a serious illness, tell your kelian banjar (the head of your banjar) beforehand, so the pecalang know.
- Hotels keep serving their guests inside their grounds.

## Have at home
- Food and drinking water for two days, and what you need for children and pets.
- Medicines, a torch, candles for emergencies, and charged power banks.
- Cash, since many shops also stay shut the morning after.
- Downloaded maps, films or books if you rely on mobile data.

## The days around Nyepi
- **Melasti**, in the days before: processions carry temple objects to the sea or a spring to purify them. Expect slow traffic near beaches.
- **Tawur Agung Kesanga and Pengerupukan**, the day before (7 March 2027): offerings at crossroads in the afternoon, then the ogoh-ogoh parades after dark, giant demon figures carried through every village and burned afterwards. Many roads close in the evening and supermarkets are packed during the day.
- **Ngembak Geni**, the day after (9 March 2027): families visit each other and life restarts slowly. In Sesetan, Denpasar, young people hold the Omed-Omedan ritual.

See also [what closes on every holiday](/living/holidays/).
`,
  },
  {
    slug: 'visas',
    order: 20,
    title: 'Visas, stay permits and the Bali tourist levy',
    excerpt: 'Indonesia’s entry rules for visitors and newcomers: visa on arrival, extensions, the arrival card, the Bali levy, overstay fines and longer stays.',
    sources: [
      { label: 'Directorate General of Immigration: e-visa', url: 'https://evisa.imigrasi.go.id' },
      { label: 'All Indonesia arrival card', url: 'https://allindonesia.imigrasi.go.id' },
      { label: 'Bali provincial government: Love Bali tourist levy', url: 'https://lovebali.baliprov.go.id' },
      { label: 'GOV.UK: Indonesia visa overstay and deportation', url: 'https://www.gov.uk/guidance/indonesia-visa-overstay-and-deportation' },
      { label: 'RRI: immigration proposes tiered visa-on-arrival fees (August 2026)', url: 'https://rri.co.id/en/national/2646854/indonesia-implements-tiered-visa-fees-for-efficient-arrivals' },
    ],
    body: `
Immigration rules change often. Check the official sites before you travel or apply: [evisa.imigrasi.go.id](https://evisa.imigrasi.go.id) for visas and extensions, and [allindonesia.imigrasi.go.id](https://allindonesia.imigrasi.go.id) for the arrival card. Look-alike sites charge extra for the same forms.

## Visa on arrival
- Visitors from eligible countries can get a visa on arrival for **30 days**, for **IDR 500,000**.
- Apply online before you fly (e-VoA), or queue and pay at the airport.
- It can be extended **once**, for another 30 days. Apply online before it runs out; immigration may ask you to come to the office for photos and fingerprints.
- In August 2026 immigration proposed raising the fee to IDR 750,000 online and IDR 1,000,000 on arrival. The proposal had not taken effect when we last checked.
- Citizens of some ASEAN countries can enter without a visa. Check your nationality on the e-visa site.

## Arrival card
Every arriving traveller fills in the free **All Indonesia** arrival card online, up to three days before arrival. It combines the immigration card, the customs declaration and the health declaration into one QR code. It is not a visa.

## Bali tourist levy
Foreign tourists pay a levy of **IDR 150,000** per person for each visit to Bali, separate from the visa. Pay it on the official Love Bali site and keep the QR voucher. Some residence permit holders are exempt; the Love Bali site lists who.

## Overstaying
Overstaying costs **IDR 1,000,000 per day**, paid before you leave. An overstay of more than 60 days leads to deportation and an entry ban. Your leave-by date is the one in your visa or stamp, not your flight date.

## Living here longer
- A **KITAS** (limited stay permit) covers work, investment, family, retirement and remote-work stays; a **KITAP** is the permanent stay permit. Most need a sponsor: an employer, a family member or a licensed agent.
- Foreigners who work in Indonesia for at least six months must join **BPJS Kesehatan**, the national health insurance. See [health care](/living/health/).
- When you move into a house, your banjar will usually ask you to register. See [living with your banjar](/living/banjar/).
`,
  },
  {
    slug: 'driving',
    order: 30,
    title: 'Driving in Bali: licences, helmets and police checks',
    excerpt: 'What you need to ride a scooter or drive a car legally in Bali, how police checks work, and the yearly traffic operations.',
    sources: [
      { label: 'Indonesian National Police: Bali police focus on electronic ticketing (ETLE)', url: 'https://inp.polri.go.id/artikel/bali-police-to-focus-on-enforcing-traffic-law-through-etle' },
      { label: 'Antara: Operasi Patuh Agung 2026 in Bali', url: 'https://bali.antaranews.com/berita/406953/polda-bali-fokuskan-gakum-menggunakan-tilang-elektronik-dalam-operasi-patuh-agung-2026' },
      { label: 'RRI: Operasi Ketupat Agung 2026', url: 'https://rri.co.id/denpasar/regional/2260075/polda-bali-gelar-operasi-ketupat-agung-2026' },
    ],
    body: `
## Licences
- **Visitors** need their national driving licence **and** an International Driving Permit that covers the vehicle: a motorcycle class for scooters. Police check both at roadside stops.
- **Residents** with a KITAS or KITAP can get an Indonesian licence from the traffic police: SIM C for motorcycles, SIM A for cars.
- Indonesia’s own "SIM Internasional" is for Indonesian licence holders driving abroad. It does not help a visitor here.
- Travel and health insurance often refuse claims if you rode without a valid licence or a helmet.

## On the road
- Traffic drives on the left.
- Helmets are compulsory for rider and passenger, with the strap fastened.
- Carry the vehicle registration (STNK). Rental shops give you a copy.
- Cameras issue electronic tickets (ETLE) in Denpasar and on main roads, and Bali police made electronic enforcement the focus of their 2026 operations.
- Ceremonies and processions have right of way. Wait, or take another road; never ride through a procession.

## Police operations
Bali police hold island-wide operations several times a year, with checkpoints for licences, helmets, documents and overloaded vehicles. In 2026 they included **Operasi Ketupat** around Nyepi and Lebaran (13 to 25 March) and **Operasi Patuh** (26 October to 8 November). **Operasi Zebra** usually runs in November, before Christmas and New Year. Dates are announced by Polda Bali shortly before each one.

## Vehicle tax
For residents who own a vehicle: the vehicle tax (PKB) is paid every year at a Samsat office or online, and the registration and plates are renewed every five years. Late payment adds a fine.
`,
  },
  {
    slug: 'money',
    order: 40,
    title: 'Money and payments',
    excerpt: 'Cash, cards, QRIS and money changers in Bali, and how to avoid the common money traps.',
    sources: [
      { label: 'Bank Indonesia: QRIS Cross-Border', url: 'https://www.bi.go.id/en/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/qris/qris-antarnegara/default.aspx' },
      { label: 'RRI: QRIS Cross-Border now in six countries (July 2026)', url: 'https://rri.co.id/en/business/2604207/bi-finnet-advance-indonesias-cross-border-qris-system' },
      { label: 'Bank Indonesia: JISDOR reference rate', url: 'https://www.bi.go.id/en/statistik/informasi-kurs/jisdor/default.aspx' },
    ],
    body: `
## Rupiah and cash
- Indonesia uses the rupiah (IDR). Prices are often written in thousands: "150K" or "150 rb" means IDR 150,000.
- Everyday payments in Indonesia must be made in rupiah.
- Cash is still needed at warung, markets, parking, temple entrances and for donations.

## Money changers and cash machines
- Use licensed money changers, which display Bank Indonesia’s licence. Count your money before you leave the counter, and be wary of rates well above everyone else’s.
- Cash machines inside banks, shops or malls are safer than standalone ones. Cover the keypad.

## QRIS
QRIS, Indonesia’s national QR payment code, is accepted almost everywhere, from hotels to street stalls.
- Visitors from Thailand, Malaysia, Singapore, Japan, South Korea and China can pay with their home banking or wallet apps through QRIS Cross-Border.
- The limit is IDR 10,000,000 per payment.
- With an Indonesian bank account, any banking or e-wallet app pays QRIS.

## Exchange rate
Bank Indonesia publishes its reference rate, JISDOR, every working day. Compare a money changer’s rate with it before you change large amounts.
`,
  },
  {
    slug: 'health',
    order: 50,
    title: 'Health care, rabies and dengue',
    excerpt: 'Where to go when you are ill or hurt in Bali, what to do after an animal bite, and the health risks that matter most here.',
    sources: [
      { label: 'Bali provincial government: what to do after a dog bite', url: 'https://lovebali.baliprov.go.id/article/detail/1760530882563/rabies-in-bali:-a-persistent-threat-to-public-health-and-tourism' },
      { label: 'Antara: 45,365 animal bites and seven deaths in Bali, January to August 2026', url: 'https://bali.antaranews.com/berita/411408/selama-januari-agustus-2026-ada-45365-kasus-gigitan-hewan-penular-rabies-di-bali' },
      { label: 'Antara: Bali health office asks bite victims to report to a clinic', url: 'https://bali.antaranews.com/berita/411336/dinkes-bali-sebut-butuh-laporan-kasus-rabies-buntut-tujuh-orang-tewas-januari-agustus' },
      { label: 'Antara: BPJS Kesehatan for foreigners in Bali', url: 'https://bali.antaranews.com/berita/380797/bpjs-kesehatan-data-15-ribu-wna-peserta-jkn-di-bali' },
    ],
    body: `
This page is general information, not medical advice.

## In an emergency
Call **112**, or **119** for an ambulance (see [emergency numbers](/living/emergency/)). Bali’s main public referral hospital is **RSUP Prof. dr. I.G.N.G. Ngoerah** in Denpasar, formerly Sanglah. Private hospitals with 24-hour emergency rooms are in Denpasar, Kuta, Nusa Dua and Ubud; most ask for a deposit or an insurance guarantee before treatment. Save the number of the one nearest you.

## Animal bites and rabies
Rabies is present across Bali. From January to August 2026 the provincial health office recorded 45,365 bites by animals that can carry rabies, and seven deaths, all of people who had not gone to a clinic. If a dog, cat, monkey or bat bites or scratches you:
- Wash the wound at once with soap and running water for 15 minutes.
- Go the same day to a puskesmas (public health centre) or a hospital for the anti-rabies vaccine.
- Do not wait for symptoms. Once they appear, rabies is almost always fatal.
- If you can, note where the animal is, so it can be watched.

Residents, and children especially, can be vaccinated before any bite. Keep your own dogs and cats vaccinated; village vaccination teams and vets do this.

## Dengue
Dengue is spread by mosquitoes that bite during the day, and it peaks in the rainy season. Empty standing water around the house every week, use repellent, and see a doctor for a high fever that lasts more than two days. A blood test confirms it.

## Everyday health
- Tap water is not safe to drink. Use refill gallons (galon) or filtered water.
- The sun is strong all year. The [Today page](/today/) shows the day’s UV index.

## Insurance
- **Visitors**: travel insurance with medical evacuation. Check that it covers scooter accidents, and under which licence conditions.
- **Residents**: foreigners who work in Indonesia for at least six months must join BPJS Kesehatan, the national health insurance; employees pay 1% of their salary and employers 4%. BPJS works through a registered clinic that refers you on, so many residents also keep private insurance.
`,
  },
  {
    slug: 'emergency',
    order: 60,
    title: 'Emergency numbers',
    excerpt: 'The numbers to save in your phone in Bali, and how to reach your consulate.',
    sources: [
      { label: 'Antara: Bali is the pilot for the single emergency number 112', url: 'https://megapolitan.antaranews.com/berita/551625/baru-di-bali-yang-terapkan-nomor-tunggal-darurat-112-turis-terbantu' },
      { label: 'Australian Department of Foreign Affairs: Consulate-General in Bali', url: 'https://www.dfat.gov.au/node/123400' },
      { label: 'GOV.UK: British consular services in Bali', url: 'https://www.gov.uk/world/organisations/british-embassy-jakarta/office/consular-services-bali' },
      { label: 'Government of Canada: consular help in Bali', url: 'https://travel.gc.ca/assistance/embassies-consulates/indonesia' },
    ],
    body: `
Dial these short numbers exactly as written, without +62 or 0, from any phone. Calls are free.

- **112**: general emergency (police, ambulance, fire)
- **110**: police
- **119** or **118**: ambulance
- **113**: fire brigade
- **115**: search and rescue (Basarnas), at sea and in the mountains
- **129**: natural disaster post
- **123**: PLN, the electricity company, for power cuts and fallen cables

Bali is the national pilot for the single 112 number, and the regencies are still connecting their call centres. If 112 does not answer, call the service directly.

## Also save
- The number of the nearest hospital emergency room.
- Your consulate’s emergency number.
- Your address written in Indonesian, to read out on the phone.

## Consulates in Bali
- **Australia**: Consulate-General, Jalan Tantular 32, Renon, Denpasar, +62 361 2000 100. Canadians can also get consular help here.
- **United Kingdom**: Honorary Consulate at the same address; contact it through the British Embassy Jakarta’s online form.
- **Other countries**: many have an honorary consulate in Bali or cover Bali from their embassy in Jakarta. Your foreign ministry’s travel advice page has the current address and emergency line.
`,
  },
  {
    slug: 'banjar',
    order: 70,
    title: 'Living with your banjar',
    excerpt: 'How Balinese neighbourhoods work, what newcomers are expected to contribute, and how to be a good neighbour around ceremonies.',
    sources: [
      { label: 'Bali Regional Regulation 4 of 2019 on customary villages (Desa Adat)', url: 'https://jidhat.baliprov.go.id/storage/produk_hukum/2LkjUz2uppItAdVn91LbaE5jMSLA1L2MVwDzPd6d.pdf' },
      { label: 'Example village rules (pararem) defining dudukan and punia', url: 'https://jidhat.baliprov.go.id/storage/perarem/nEadhsIVwCBolnLtXfkInUanNVKdZ69xE1NvpA2Y.pdf' },
    ],
    body: `
Every Balinese neighbourhood belongs to a **banjar**, the community council that organises ceremonies, cremations, security and much of daily life. Banjars belong to a **desa adat**, the customary village, which looks after the village temples and has its own written rules, the **awig-awig** and **pararem**.

Under Bali’s 2019 regulation on customary villages, a desa adat has three kinds of residents:
- **Krama desa adat**: Balinese Hindu members of the village, with full rights and duties.
- **Krama tamiu**: Hindus living in the village who are members of another one.
- **Tamiu**: everyone else living there, including Indonesians of other faiths and foreigners. Their rights and duties are limited to community life and the land, not temple matters.

## What you may be asked for
- **Registration**: when you move in, the kelian banjar (the head of the banjar) usually asks you to register, often with a copy of your passport and stay permit.
- **Dudukan**: a regular contribution from krama tamiu and tamiu, set in each village’s rules. Amounts differ between villages; ask for a receipt.
- **Punia**: voluntary donations, often asked for during big ceremonies or temple work.

## Being a good neighbour
- Ceremonies come first. Roads close for processions: wait, or take another route.
- When someone in the banjar dies, neighbours gather at the family’s house for days, and a cremation (ngaben) can close roads. Keep music and parties down during that time.
- Step around offerings (canang) on the ground, never on them.
- Wear a sarong and sash to enter a temple, and stay out of temples while menstruating or with an open wound, as local custom asks.
- Roosters, dogs, gamelan practice and the kulkul, the wooden bell that calls the banjar together, are part of village life.
- Ngayah, communal work for ceremonies, is how members contribute. Being invited to help is an honour.
- On Nyepi the banjar’s pecalang keep order. See [Nyepi](/living/nyepi/).
`,
  },
  {
    slug: 'waste',
    order: 80,
    title: 'Waste, plastic and recycling',
    excerpt: 'Bali’s waste rules for households and businesses, what changed in 2026, and how to cut your own plastic.',
    sources: [
      { label: 'Ministry of Environment: inspection of TPA Suwung after the April 2026 limits', url: 'https://kemenlh.go.id/news/detail/pasca-pembatasan-pembuangan-sampah-klhbplh-inspeksi-langsung-tpa-suwung-di-bali' },
      { label: 'Antara: Governor’s circular 9/2025 bans bottled water under one litre', url: 'https://bali.antaranews.com/berita/374857/pemprov-bali-larang-pengusaha-produksi-air-kemasan-di-bawah-satu-liter' },
      { label: 'Republika: waste-to-energy plant (PSEL) in Pedungan (July 2026)', url: 'https://news.republika.co.id/berita/thv3gs430/psel-diharapkan-jadi-solusi-terintegrasi-atasi-masalah-sampah-di-bali' },
      { label: 'Sungai Watch', url: 'https://sungai.watch' },
    ],
    body: `
Bali is in a waste emergency. Since 1 April 2026, **TPA Suwung**, the landfill for Denpasar and Badung, accepts only residual waste, and organic waste has to be dealt with where it is produced. A waste-to-energy plant (PSEL) is being built in Pedungan, Denpasar.

## Sort at home
- **Organic** (food and garden waste): compost it, use a teba modern (a composting pit that Denpasar promotes), or hand it to your collector separately.
- **Recyclables** (plastic bottles, cans, paper, cardboard): keep them clean and dry, and take them to a bank sampah (waste bank) or the village TPS3R sorting station.
- **Residue**: what is left.

Ask your banjar or your private collector how they want waste sorted; many no longer take mixed bags.

## Plastic rules
- Bali bans single-use plastic bags, polystyrene foam and plastic straws (Governor Regulation 97 of 2018).
- The Governor’s circular 9 of 2025 on a waste-free Bali bans producing and distributing single-use plastic bottled water under one litre, including cup water. Gallons are allowed. Carry a refillable bottle; refill stations are common.

## Don’t burn rubbish
Burning plastic releases toxic smoke that harms you and your neighbours.

## Help clean up
- **Sungai Watch** runs weekly volunteer clean-ups of rivers, mangroves and beaches.
- **Trash Hero Indonesia** has chapters around Bali with weekly clean-ups.
- In the rainy season the monsoon washes plastic onto the west-facing beaches from Kuta to Canggu. That is when beach clean-ups need the most help.
`,
  },
  {
    slug: 'phrases',
    order: 90,
    title: 'Everyday Indonesian and Balinese',
    excerpt: 'The words you will use every day in Bali, in Indonesian and in Balinese, and how polite Balinese works.',
    sources: [],
    body: `
Indonesian is the national language and everyone in Bali speaks it. Balinese is the language of home, the banjar and the temple. A few words of Balinese are always appreciated.

## Indonesian
- **Selamat pagi / siang / sore / malam**: good morning / midday / afternoon / evening
- **Terima kasih**: thank you. The answer is **sama-sama**, you’re welcome.
- **Permisi**: excuse me, may I pass
- **Maaf**: sorry
- **Tolong**: please (when asking for help); **Tolong!** on its own means "Help!"
- **Berapa harganya?**: how much is it?
- **Tidak, terima kasih**: no, thank you
- **Di mana …?**: where is …?
- **Pelan-pelan**: slowly
- **Saya tidak mengerti**: I don’t understand
- **Rumah sakit**: hospital; **apotek**: pharmacy; **polisi**: police

## Balinese
- **Om Swastyastu**: the Hindu Balinese greeting, used in speeches, letters and with priests. The reply is the same.
- **Om Shanti Shanti Shanti Om**: the closing words of a speech or a prayer
- **Rahajeng semeng**: good morning; **rahajeng wengi**: good evening
- **Suksma**: thank you
- **Sapunapi gatra?**: how are you? (polite). Among friends: **Kenken kabare?**
- **Becik**: good, fine
- **Inggih** or **nggih**: yes (polite)
- **Ampura**: sorry, excuse me
- **Tiang**: I (polite)

## Polite Balinese
Balinese has speech levels. **Basa alus** (refined) is used with elders, priests, people of high caste and anyone you don’t know; everyday Balinese is used with friends and family. If you are not sure, use Indonesian: it is neutral and always polite.

## Names
Most Balinese first names come from birth order: **Wayan**, **Putu** or **Gede** for the first child, **Made** or **Kadek** for the second, **Nyoman** or **Komang** for the third, and **Ketut** for the fourth, after which the cycle starts again. Caste titles such as **Ida Bagus**, **Anak Agung**, **Cokorda** and **Gusti** come before the name.
`,
  },
  {
    slug: 'community',
    order: 100,
    title: 'Giving back: clean-ups, animals and community',
    excerpt: 'Ways to help in Bali that local organisations ask for, and the events residents go to.',
    sources: [
      { label: 'Sungai Watch', url: 'https://sungai.watch' },
      { label: 'Bali Animal Welfare Association (BAWA)', url: 'https://bawabali.com' },
      { label: 'UNDP: Sungai Lestari programme launched in Bali (October 2026)', url: 'https://www.undp.org/node/609766' },
    ],
    body: `
## Rivers and beaches
- **Sungai Watch** installs barriers in Bali’s rivers to stop plastic reaching the sea, and runs weekly volunteer clean-ups. Volunteers sign up on its website.
- **Trash Hero Indonesia** organises weekly clean-ups through local chapters around the island.
- See [waste and recycling](/living/waste/) for what to do at home.

## Animals
- **BAWA**, the Bali Animal Welfare Association, runs an animal hotline and ambulance, sterilises and vaccinates dogs and cats against rabies, and takes volunteers and foster homes. If you find an injured animal, call them rather than handling it yourself.
- Have your own dogs and cats sterilised and vaccinated. It is the most useful thing a resident can do against rabies.

## Your banjar
Joining in when your banjar asks for help with a ceremony or a clean-up (ngayah, gotong royong) is the most direct way to belong. See [living with your banjar](/living/banjar/).

## Events residents go to
The Bali Arts Festival in June and July, the kite festivals in Sanur in the windy season, and the ogoh-ogoh parades before Nyepi are free and full of local families. See [events](/events/).
`,
  },
]

export async function seedGuides(payload: Payload): Promise<void> {
  let created = 0
  let kept = 0
  for (const g of GUIDES) {
    const found = await payload.find({ collection: 'pages', where: { slug: { equals: g.slug } }, limit: 1, depth: 0 })
    if (found.docs.length) { kept++; continue }
    await payload.create({
      collection: 'pages',
      locale: 'en',
      depth: 0,
      data: {
        title: g.title,
        slug: g.slug,
        status: 'published',
        section: 'living',
        order: g.order,
        excerpt: g.excerpt,
        lastChecked: CHECKED,
        body: markdownToLexical(g.body),
        sources: g.sources,
        seo: { title: g.title, description: g.excerpt },
      } as never,
    })
    created++
  }
  payload.logger.info(`[task seed-guides] ${created} created, ${kept} already there (left as edited)`)
}

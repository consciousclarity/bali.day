/**
 * Written guides and verified market days for places imported from OpenStreetMap.
 * Keyed by the place's OSM id (osmRef). Applied by the "seed-place-guides" task, which only fills
 * fields that are still empty in the CMS: once an editor has changed a guide, the task leaves it.
 *
 * Rules for this file (see docs/places-handoff.md and tools/place-guides-check.mts):
 * - Facts that stay true: what the place is, how you get down to it, tides, crowds, what to bring.
 *   No ticket or parking prices, no exact opening hours, no phone numbers.
 * - Every guide names its sources. OpenStreetMap is credited on every place page automatically.
 * - Market days only where a source confirms the schedule. "daily" is a market open every day.
 * Facts checked on 15 December 2026.
 */
export const EDITORIAL_CHECKED = '2026-12-15'

export type PlaceEditorial = {
  osm: string
  /** For the reviewer: the record's name in OSM. The task matches on `osm` only. */
  name: string
  excerpt?: string
  /** Markdown subset: ## headings, - lists, **bold**, *italic*, [links](url). */
  body?: string
  safety?: string
  goodFor?: string[]
  marketDay?: string[]
  sources?: { label: string; url?: string }[]
}

export const PLACE_EDITORIAL: PlaceEditorial[] = [
  /* ---------------- Beaches ---------------- */
  {
    osm: 'relation/9754137',
    name: 'Pantai Melasti',
    excerpt: 'A white-sand beach in Ungasan reached by a road cut through tall limestone cliffs. Calm at low tide, busy at sunset, and a site for Melasti ceremonies.',
    goodFor: ['sunset', 'swimming'],
    safety: 'Waves pick up quickly with the tide. Swim only where it is calm and others are in the water, and keep off the rocks at the cliff foot when the sea is rough.',
    body: `
Melasti sits under the limestone cliffs of Ungasan on the southern tip of the Bukit. The approach is the attraction before you even reach the sand: a road carved down through the cliff, with viewpoints on the way that fill with photographers in the late afternoon.

## On the beach
The sand is white and wide, with beach clubs at one end and open space at the other. At low tide the reef flats are exposed and you can walk out among rock pools. At high tide the water comes up close to the cliffs and there is far less sand.

## Ceremonies
As the name suggests, villages use the beach for **melasti**, the purification processions held before Nyepi. On those days the beach belongs to the ceremony: keep your distance, dress modestly and do not walk through the offerings.

## Practical
- Go in the morning for space, or late afternoon for the cliff light and the sunset.
- There is little shade on the open sand: bring a hat and water.
- The village collects an entrance and parking fee at the top of the road.
`,
    sources: [
      { label: 'Badung Regency tourism: Melasti Beach', url: 'https://sita.badungkab.go.id/en/destinations/tracing-the-elegance-of-melasti-beach-the-jewel-of-uluwatu' },
      { label: 'bali.com: Melasti Beach', url: 'https://bali.com/places/melasti-beach/' },
    ],
  },
  {
    osm: 'relation/9845879',
    name: 'Bingin Beach',
    excerpt: 'A small cove below the Bukit cliffs, reached by long stairs through a cliffside village. Known for its left-hand reef break; best for swimmers around low to mid tide.',
    goodFor: ['surfing', 'sunset'],
    safety: 'The reef is shallow and sharp, especially at low tide. Wear reef shoes, ask locally before swimming, and leave the main break to experienced surfers.',
    body: `
Bingin is a narrow strip of sand at the foot of the cliffs between Balangan and Padang Padang. There is no road to the beach: you park at the top and walk down a long flight of stairs that winds between warungs and guesthouses built into the cliff. Allow for the climb back up.

## The water
The beach faces a reef with a fast left-hand wave that draws surfers from all over the world. Mid to high tide gives surfers more water over the reef; low tide uncovers coral and rock pools, which suits walkers more than swimmers.

## Practical
- Wear proper shoes for the stairs; they are uneven and steep in places.
- At high tide the water can reach the back of the beach, leaving very little sand.
- Warungs on the sand sell drinks and grilled fish; most are cash only.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Bingin Beach', url: 'https://www.hotels.com/go/indonesia/bingin-beach' },
      { label: 'Rapture Camps: Bingin Beach surf guide', url: 'https://www.rapturecamps.com/blog/bingin-beach' },
    ],
  },
  {
    osm: 'way/156791354',
    name: 'Pantai Padang Padang',
    excerpt: 'A short cove in Pecatu, locally called Labuan Sait, reached by stairs and a squeeze between a boulder and the cliff. Home to one of Bali’s most famous reef waves.',
    goodFor: ['surfing', 'sunset'],
    safety: 'The main wave breaks over shallow reef and is for experienced surfers only. Keep bags closed: monkeys at the stairs grab loose belongings.',
    body: `
Padang Padang is a small, deep cove on the west coast of the Bukit, known locally as Pantai Labuan Sait. You pay at the gate on Jalan Labuan Sait, walk down a stairway past a small temple, and step through a narrow gap between a fallen rock and the cliff onto the sand.

## The waves
Out on the reef breaks **Padang Padang Left**, a fast, hollow wave that hosts international contests when the swell is big. Closer in, smaller waves on the right suit improving surfers at the right tide. Swimming is possible on calm days inside the reef.

## Practical
- The beach is small and fills by midday; arrive early or come for the late afternoon.
- Long-tailed macaques live around the stairs. Do not carry food in your hands.
- Board rental and warungs are on the sand.
`,
    sources: [
      { label: 'Wikipedia: Padang Padang Beach', url: 'https://www.wikipedia.org/wiki/Padang_Padang_Beach' },
      { label: 'Hotels.com Bali guide: Padang Padang Beach', url: 'https://sg.hotels.com/go/indonesia/padang-padang-beach' },
    ],
  },
  {
    osm: 'way/128027878',
    name: 'Pantai Balangan',
    excerpt: 'A long arc of sand between vegetated cliffs on the Bukit, with warungs on the beach and a long left reef wave. Easier to reach than most Bukit beaches.',
    goodFor: ['surfing', 'sunset'],
    safety: 'The surf breaks over coral and rock. Swim only on calm days, keep inside the reef, and wear reef shoes at low tide.',
    body: `
Balangan is one of the longer beaches on the Bukit, a strip of sand backed by green limestone cliffs. Unlike Bingin or Padang Padang, it takes only a short walk down from the parking area, so it works well for a relaxed beach day.

## The wave
A reef runs along the whole beach and produces a fast left-hander that works on most tides when the dry-season swell arrives. On small days the inside can suit improving surfers; on big days it is for experienced riders.

## Practical
- A short walk up the headland gives a view over the whole bay.
- Warungs along the sand serve drinks, coconuts and simple meals.
- The access road is narrow near the beach; park at the top when it is busy.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Balangan Beach', url: 'https://www.hoteles.com/go/indonesia/balangan-beach-bali' },
      { label: 'Surf Indonesia: Balangan surf spot', url: 'https://www.surfindonesia.com/bali-surf-spots/balangan-beach/' },
    ],
  },
  {
    osm: 'way/260605192',
    name: 'Pantai Kuta',
    excerpt: 'Bali’s best-known beach: a long sandy shore with surf schools, lifeguard patrols and a wide sunset view. Swim only between the flags.',
    goodFor: ['surfing', 'sunset', 'swimming'],
    safety: 'Rip currents run along this beach. Swim only between the lifeguards’ red-and-yellow flags and never where red flags are up.',
    body: `
Kuta Beach is a long, open stretch of sand on the southwest coast, where Bali’s beach tourism began. It is lively from morning to evening, with surf schools, vendors and beach bars along the road behind it.

## Learning to surf
The sandy bottom and steady beach-break waves make Kuta one of the island’s standard places for a first surf lesson. Schools along Jalan Pantai Kuta and on the sand rent soft boards and run short lessons.

## Swimming safely
The Badung lifeguards (Balawista) patrol the beach and mark safe zones with red-and-yellow flags. Currents can form quickly, especially when the tide is changing or the swell is big. Stay between the flags and listen to the lifeguards.

## Practical
- Sunset is the busiest time; come earlier for a quieter walk.
- In the rainy months, wind and currents can wash rubbish onto the beach.
- Beachwalk mall and the Kuta art market are a short walk away.
`,
    sources: [
      { label: 'Ovolo: first-timer’s guide to Kuta Beach (lifeguards and flags)', url: 'https://ovolohotels.com/ovolo/blog/first-timers-guide-to-kuta-beach-bali/' },
      { label: 'Agoda travel guide: Kuta Beach', url: 'https://www.agoda.com/travel-guides/indonesia/bali/kuta-beach-info-a-guide-to-the-most-famous-beach-in-bali/' },
    ],
  },
  {
    osm: 'node/986320558',
    name: 'Jimbaran Beach',
    excerpt: 'A long, calm bay south of the airport where fishing boats share the sand with seafood grills. Tables go out on the beach for sunset dinners.',
    goodFor: ['sunset', 'swimming'],
    body: `
Jimbaran Bay curves south from the airport towards the Bukit. The water inside the bay is usually calmer than on the west-coast beaches, and colourful fishing boats are pulled up on the sand at the northern end.

## Seafood at sunset
In the late afternoon the seafood cafés along the beach set tables on the sand. You choose fish and shellfish by weight and they are grilled over coconut husks while the sun sets and planes come in over the water. Ask the price per kilogram before choosing.

## Practical
- Arrive an hour before sunset to get a table near the water.
- The Kedonganan fish market at the north end of the bay sells the same catch in the morning.
- In the rainy months, rubbish can wash onto the beach after storms.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Jimbaran seafood cafés', url: 'https://www.hoteles.com/go/indonesia/jimbaran-seafood-cafe' },
      { label: 'Frommer’s: Jimbaran seafood restaurants', url: 'https://www.frommers.com/destinations/jimbaran-bay/restaurants/jimbaran-seafood-restaurants' },
    ],
  },
  {
    osm: 'way/284984714',
    name: 'Pantai Pandawa',
    excerpt: 'A wide beach in Kutuh reached by a road cut through limestone, with statues of the Pandawa brothers set into the cliff. Locals also call it Pantai Kutuh.',
    goodFor: ['swimming'],
    safety: 'Swim only on calm days and away from boat and water-sport areas. Currents strengthen when the swell is up.',
    body: `
Pandawa lies on the south coast of the Bukit in the village of Kutuh, which developed the beach by cutting a road through the cliffs. Before that it was reachable only on foot and was known as a secret beach.

## The statues
On the way down, statues of Kunti and the five Pandawa brothers from the Mahabharata stand in niches carved into the cliff face. They are visible from the road and from the sand.

## On the beach
The sand is long and open, with stalls, loungers and parasols on the eastern part. On calm days the water is good for swimming and canoeing. Paragliders launch from the nearby Timbis hill when the wind allows.

## Practical
- The village collects an entrance fee at the top of the road.
- There is little natural shade; parasols are for rent.
`,
    sources: [
      { label: 'Wikipedia: Pandawa Beach', url: 'https://en.wikipedia.org/wiki/Pandawa_Beach' },
      { label: 'Bali Tourism Office: Pandawa Beach', url: 'https://disparda.baliprov.go.id/en/pandawa-beach/2020/09/' },
    ],
  },
  {
    osm: 'way/285154447',
    name: 'Pantai Lovina',
    excerpt: 'The black-sand shore of Lovina on Bali’s calm north coast, where outrigger boats leave before sunrise to look for wild dolphins.',
    goodFor: ['swimming', 'sunset'],
    body: `
Lovina is a string of coastal villages west of Singaraja, with Kalibukbuk at its centre. The beach is narrow and made of dark volcanic sand, and the sea on the north coast is usually much calmer than in the south.

## Dolphin boats
The best-known outing is an early-morning trip in a jukung, a traditional outrigger, to look for wild dolphins offshore. Boats leave from the beach before sunrise and are back by mid-morning. Sightings are common but not guaranteed, and many boats chase the same pod; a boatman who keeps a respectful distance is worth choosing.

## Practical
- The water is generally calm enough for swimming and snorkelling near the reef.
- Food and lodging along the beach road are cheaper than in the south.
- Gitgit and the Wanagiri waterfalls are a short drive inland.
`,
    sources: [
      { label: 'The Jakarta Post: dolphin watching in Lovina', url: 'https://www.thejakartapost.com/news/2014/11/27/dolphin-watching-lovina-bali.html' },
      { label: 'Hotels.com Bali guide: dolphin watching at Lovina', url: 'https://www.hoteles.com/go/indonesia/dolphin-watching' },
    ],
  },
  {
    osm: 'relation/9869698',
    name: 'Kelingking Beach',
    excerpt: 'Nusa Penida’s famous headland, shaped like a dinosaur, above a hidden cove. The viewpoint is easy; the path down is steep and has seen fatal falls. Swimming is banned.',
    safety: 'Swimming at the beach is forbidden because of dangerous currents. The cliff path is steep, loose and partly without railings, and visitors have died on it. Only go down with good shoes, water and in dry weather, or stay at the viewpoint.',
    body: `
Kelingking is on the west coast of Nusa Penida, a boat ride from Sanur. Most visitors come for the clifftop viewpoint over the headland that looks like a T-rex, and that view needs no climb at all.

## The path down
A path runs along the spine of the headland down to the cove. The upper part has steps; lower down it becomes a steep, eroded track with loose gravel, rock scrambling and makeshift handrails. Accidents on it have been fatal, including in 2026. Treat the descent as a serious hike, start early before the heat, and turn back if you are unsure.

## The beach
The cove itself is beautiful but not for swimming: the waves and currents are strong, and swimming has been banned since 2023.

## Practical
- Roads on Nusa Penida are narrow and winding; a local driver is safer than a rented scooter.
- Combine with Broken Beach and Angel’s Billabong on the same coast.
`,
    sources: [
      { label: 'Explore: why tourists should not swim at Kelingking', url: 'https://www.explore.com/1538827/reason-why-tourists-never-swim-bali-indonesia-famous-kelingking-beach' },
      { label: 'Indoneo: Kelingking cliff fall and safety', url: 'https://www.indoneo.com/compass/bali-kelingking-beach-cliff-fall-safety-lift-halted/' },
      { label: 'The Bali Sun: safety measures at Kelingking', url: 'https://thebalisun.com/?p=41058' },
    ],
  },

  /* ---------------- Waterfalls ---------------- */
  {
    osm: 'node/1757186004',
    name: 'Sekumpul Waterfall',
    excerpt: 'Twin streams falling into a jungle valley near Lemukih in North Bali. A steep stepped trail leads to the bottom; most routes now go with a local guide.',
    safety: 'The steps and rocks are slippery, and the river rises fast after rain. Do not go to the base in heavy rain, and wear shoes with grip.',
    body: `
Sekumpul is in the hills of Sawan district, east of Singaraja. Two streams pour off the valley rim side by side into a green gorge, and nearby falls such as Fiji and the Hidden Waterfall can be added on longer walks.

## Getting there
Treks start from the Sekumpul and Lemukih sides of the valley. At the official entrance you choose between a view-only visit and guided treks of different lengths down to the base. Guided routes are expected for anyone going beyond the viewpoints. Pay only at the official ticket counter: unofficial "registration" posts along the road have been reported.

## The trail
The way down is a long flight of steep concrete and earth steps, then a short walk along the river with some wading. The climb back up is the hard part.

## Practical
- Start early: mornings are cooler and the valley is quieter.
- Bring water, a dry bag for your phone, and expect to get wet from the spray.
- The drive from the south takes about three hours; staying in Lovina or Munduk shortens it.
`,
    sources: [
      { label: 'World of Waterfalls: Sekumpul Waterfall', url: 'https://www.world-of-waterfalls.com/waterfalls/asia-sekumpul-waterfall/' },
      { label: 'Charac Across the World: visiting Sekumpul', url: 'https://www.characrosstheworld.com/sekumpul-waterfall-hike-bali/' },
    ],
  },
  {
    osm: 'node/1454965010',
    name: 'Tegenungan Blangsinga',
    excerpt: 'Tegenungan Waterfall on the Petanu river south of Ubud, a wide fall reached by stairs from Kemenuh, with the Blangsinga entrance on the opposite bank.',
    goodFor: ['swimming'],
    safety: 'Swim only in the marked area and not after heavy rain, when the river turns brown and the current gets strong.',
    body: `
The Petanu river drops over a wide ledge here, in a gorge between Kemenuh in Sukawati and Blangsinga in Blahbatuh. The same fall is known as Tegenungan, Blangsinga or Kemenuh Waterfall, depending on which side you come from; the two banks have separate entrances.

## On the Tegenungan side
From the car park in Kemenuh, a long stairway leads down to the river past viewing terraces and cafés. At the bottom there is a pool in front of the fall and a shallow stretch of river. The Blangsinga side is quieter and looks across at the fall from the east bank.

## When to go
It is one of the easiest waterfalls to reach from Ubud and the south, so it gets busy from mid-morning. Early morning is calmer. In the rainy season the fall is at its most powerful and swimming is often not allowed.

## Practical
- Not accessible for wheelchairs: the route is stairs all the way.
- Sarongs are needed if you visit the temple on the way down.
`,
    sources: [
      { label: 'Wikipedia: Tegenungan Waterfall', url: 'https://en.wikipedia.com/wiki/Tegenungan_Waterfall' },
      { label: 'Bali Untold: Tegenungan Waterfall', url: 'https://baliuntold.com/things-to-do/waterfalls/tegenungan-waterfall/' },
    ],
  },
  {
    osm: 'node/5002610612',
    name: 'Air Terjun Tukad Cepung',
    excerpt: 'A waterfall inside a narrow rock canyon in Tembuku, Bangli. On clear mornings, sunlight falls through the gap above in visible beams.',
    safety: 'The canyon floor is wet and the rocks slippery. Do not enter after heavy rain, when the stream can rise quickly in the narrow gorge.',
    body: `
Tukad Cepung is in Tembuku village in Bangli, about an hour from Ubud. The stream falls through a gap in the roof of a narrow, cave-like canyon, so you hear it before you see it.

## The walk in
From the parking area a path and steps lead down into the valley. The last stretch follows the stream between high rock walls, and you will probably wade through ankle- to knee-deep water.

## The light
On sunny mornings, roughly between mid-morning and late morning, the sun shines through the opening and lights the spray in beams. Clouds or the wrong hour and the canyon stays dim, though it is still worth seeing. Weekdays are quieter than weekends.

## Practical
- Wear sandals or shoes that can get wet.
- Bring a dry bag for your phone.
`,
    sources: [
      { label: 'Bali Tourism Office: Cepung Waterfall', url: 'https://disparda.baliprov.go.id/en/2332-2/2020/08/' },
      { label: 'World of Waterfalls: Tukad Cepung', url: 'https://www.world-of-waterfalls.com/asia-tukad-cepung-waterfall.html' },
    ],
  },
  {
    osm: 'node/815318079',
    name: 'Gitgit Waterfall',
    excerpt: 'A tall fall in Gitgit village on the Bedugul–Singaraja road, reached by a signposted path through clove and coffee gardens.',
    goodFor: ['swimming'],
    body: `
Gitgit is about ten kilometres south of Singaraja on the main road over the mountains from Bedugul, which makes it an easy stop on the way to or from the north coast. The fall is roughly 35 to 40 metres high and flows all year.

## The path
From the main road a signposted path leads west for a little under a kilometre, past rice fields, clove and coffee trees and souvenir stalls, with stairs near the end. Other cascades on the same stream, including a multi-tiered fall further up the hill, have their own entrances.

## Practical
- Shoes with grip are better than flip-flops on the steps.
- Watch your sunglasses and bags: monkeys come down to the water.
- There is a pool at the base for a dip when the water is calm.
`,
    sources: [
      { label: 'Wikipedia: Gitgit Waterfall', url: 'https://en.wikipedia.org/wiki/Gitgit_Waterfall' },
      { label: 'Lonely Planet: Air Terjun Gitgit', url: 'https://www.lonelyplanet.com/points-of-interest/air-terjun-gitgit/1194247' },
    ],
  },
  {
    osm: 'node/5234482708',
    name: 'Nungnung',
    excerpt: 'One of Bali’s tallest and most powerful falls, in Petang north of Ubud, at the bottom of several hundred steep steps. Plan for the climb back.',
    safety: 'The steps are steep and slippery, and the spray soaks everything near the base. Stay back from the plunge pool when the flow is strong.',
    body: `
Nungnung is in the cool highlands of Petang district, in the north of Badung regency. The waterfall is tall and carries a lot of water all year, so the spray reaches far down the valley.

## The steps
From the car park, a long staircase leads down into the gorge. Going down takes about a quarter of an hour; coming back up can take twice as long or more. It is the main thing to plan for.

## Practical
- Go in the morning for cooler air and fewer people.
- Bring water and a towel; you will get wet near the base.
- The road from Ubud passes through rice terraces and villages and takes about an hour.

## Who it suits
Fit walkers who do not mind a hard climb. It is not a good choice for small children or anyone with knee trouble. The fall carries plenty of water even in the dry season, so there is no need to wait for the rains.
`,
    sources: [
      { label: 'The Common Wanderer: Nungnung Waterfall guide', url: 'https://www.thecommonwanderer.com/blog/nungnung-waterfall-bali-guide' },
      { label: 'World of Waterfalls: Nungnung', url: 'https://www.world-of-waterfalls.com/waterfalls/asia-nungnung-waterfall/' },
    ],
  },
  {
    osm: 'node/4858759616',
    name: 'Tibumana',
    excerpt: 'A single fall into a wide pool in Apuan, Bangli, a short walk from the car park over bamboo bridges. Swimming is allowed in the pool but not under the fall.',
    goodFor: ['swimming'],
    safety: 'Do not swim directly under the fall, where the current is strong. After heavy rain the water turns murky and the flow increases.',
    body: `
Tibumana is in Apuan village in Susut district, Bangli, around forty minutes from Ubud. The name refers to a deep plunge pool, and the fall drops as a single stream into a broad pool ringed by mossy cliffs.

## The walk
A path from the car park leads down past a small temple and rice fields and over bamboo bridges. It takes about ten to fifteen minutes each way and is one of the easier waterfall walks in central Bali.

## Practical
- Changing rooms and toilets are near the entrance.
- Mornings are quieter; the pool is popular with local families at weekends.
- Cash only at the entrance.

## Who it suits
Families and anyone who wants a swim without a long climb. The fall is around fifteen to twenty metres high, so it is less dramatic than the giants of the north, but far easier to reach from Ubud.
`,
    sources: [
      { label: 'Megan Starr: guide to Tibumana Waterfall', url: 'https://www.meganstarr.com/tibumana-waterfall-bali/' },
      { label: 'World of Waterfalls: Tibumana', url: 'https://www.world-of-waterfalls.com/asia-tibumana-waterfall.html' },
    ],
  },
  {
    osm: 'node/275573945',
    name: 'Air Terjun Aling-Aling',
    excerpt: 'The main fall in a group of cascades in Sambangan near Singaraja. Guides lead jumps and a natural rock slide at the falls below; Aling-Aling itself is sacred.',
    safety: 'Jump and slide only with a local guide who knows the pool depths, and never after rain. The main Aling-Aling fall is sacred: no swimming or jumping there.',
    body: `
Sambangan village, in the hills south of Singaraja, has a chain of waterfalls along one stream. Aling-Aling is the tallest and the one you see first, from a viewpoint reached by concrete steps.

## Jumps and slides
The pools below Aling-Aling, at falls such as Kroya, Kembar and Pucuk, are where people slide down a smooth rock chute and jump from ledges of different heights. Local guides run these routes, check the water level, and wait at the bottom of every jump. Aling-Aling itself is a sacred site and is only for looking.

## Practical
- Guided treks with life jackets are offered at the entrance.
- Wear shoes that can get wet; the paths cross the stream.
- Combine with Gitgit and Lovina on a North Bali day.
`,
    sources: [
      { label: 'The Urban List: Aling Aling Waterfall', url: 'https://theurbanlist.com/?p=62113' },
      { label: 'AAA TripCanvas: Sambangan and Aling-Aling waterfall tour', url: 'https://aaa.com/tripcanvas/thing-to-do/bali-sambangan-aling-aling-waterfall-tour-92029P227' },
    ],
  },
  {
    osm: 'node/4423304495',
    name: 'Banyumala Waterfall',
    excerpt: 'Twin streams falling side by side into a pool in Wanagiri, in the cool highlands between Munduk and Bedugul, at the end of a short, steep stepped trail.',
    goodFor: ['swimming'],
    safety: 'The pool bottom is rocky and the steps get muddy after rain. Wear shoes with grip and water shoes if you swim.',
    body: `
Banyumala sits in Wanagiri village, above the twin lakes of Buyan and Tamblingan. The water comes down in two main streams over a mossy wall, with smaller trickles between them.

## The trail
From the ticket counter it is a short but steep walk down concrete steps and a dirt path, roughly ten to fifteen minutes. The return climb takes longer.

## Practical
- The highlands are cool and often misty; bring a light jacket.
- The pool is cold and clear; water shoes help on the rocks.
- Combine with the Twin Lakes viewpoints and Ulun Danu Tamblingan temple nearby.

## Who it suits
Visitors staying in Munduk or Bedugul, and anyone happy with an uneven path. The trail has many steps and loose sections, so it is not suitable for wheelchairs or people who are unsteady on their feet.
`,
    sources: [
      { label: 'Lonely Planet: Banyumala Twin Waterfalls', url: 'https://www.lonelyplanet.com/indonesia/munduk-1321434/attractions/banyumala-twin-waterfalls/a/poi-sig/1607290/1321434' },
      { label: 'Bali Untold: Banyumala Twin Waterfalls', url: 'https://baliuntold.com/things-to-do/waterfalls/banyumala-twin-waterfalls/' },
    ],
  },

  /* ---------------- Markets ---------------- */
  {
    osm: 'way/847886880',
    name: 'Pasar Badung',
    excerpt: 'Denpasar’s largest traditional market on the bank of the Badung river, rebuilt after a 2016 fire. Produce and offerings by day, food stalls into the night.',
    goodFor: ['local-life'],
    marketDay: ['daily'],
    body: `
Pasar Badung stands on the east bank of the Tukad Badung, at the heart of old Denpasar on Jalan Gajah Mada and Jalan Sulawesi. It is the city’s main fresh market and a place where people from all over Bali come to shop.

## Inside
After a fire in 2016 the market was rebuilt as a multi-storey building with escalators. The lower floors hold fruit, vegetables, meat, fish and spices; upstairs are ceremonial goods, flowers and baskets for offerings, clothing and fabrics such as endek. The textile shops of Jalan Sulawesi run alongside.

## Day and night
Stalls open well before dawn, and the main building trades through the day. In the late afternoon the courtyard and surroundings fill with food stalls and night trade, so there is activity almost around the clock.

## Practical
- Early morning is the most interesting time for produce and offerings.
- Bring small notes; many traders cannot change large bills.
- The Kumbasari art market is directly across the river.
`,
    sources: [
      { label: 'Indonesia Travel: Pasar Badung', url: 'https://www.indonesia.travel/gb/en/destination/bali-nusa-tenggara/bali/pasar-badung' },
      { label: 'Bali Province: Pasar Badung and Kumbasari', url: 'https://lovebali.baliprov.go.id/destination/detail/79/pasar-badung-atau-kumbasari?id=79' },
    ],
  },
  {
    osm: 'way/314738900',
    name: 'Pasar Kumbasari',
    excerpt: 'Denpasar’s long-standing art market on the west bank of the Badung river, opposite Pasar Badung: crafts, temple wear, textiles and ceremonial goods.',
    goodFor: ['local-life'],
    marketDay: ['daily'],
    body: `
Kumbasari faces Pasar Badung across the Tukad Badung on Jalan Gajah Mada. Together the two form the old market centre of Denpasar.

## What you find
The upper floors are packed with small kiosks selling handicrafts, masks, carvings, paintings, temple attire, silk parasols, incense and silver holy-water vessels. Locals buy ritual items here; visitors find many of the same souvenirs as in the tourist markets at local prices. At daybreak, part of the complex works as a morning market for produce.

## Practical
- Bargaining is normal for crafts and clothes.
- Kiosk hours vary; mid-morning is a good time when most are open.
- Combine with Pasar Badung and the textile shops of Jalan Sulawesi.
- In the evening, parts of the complex open with food stalls for an inexpensive local dinner.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Kumbasari Art Market', url: 'https://no.hotels.com/see/go/indonesia/kumbasari-art-market' },
      { label: 'detikBali: art markets in Bali (Kumbasari)', url: 'https://www.detik.com/bali/wisata/d-6481715/7-pusat-pasar-seni-di-bali-yang-wajib-jadi-destinasi-belanja' },
    ],
  },
  {
    osm: 'way/419885979',
    name: 'Pasar Umum Sukawati',
    excerpt: 'Sukawati’s market on the main road between Denpasar and Ubud, best known for its art market: paintings, carvings, textiles and souvenirs at bargaining prices.',
    goodFor: ['local-life'],
    marketDay: ['daily'],
    body: `
Sukawati in Gianyar has long been a village of painters, carvers and puppet makers, and its market grew into one of the oldest art markets in Bali. The Pasar Seni Sukawati building opened in 1985 and has been extended since.

## Art market and local market
The art market sells paintings, wood carvings, baskets, sarongs, bags and household goods, usually at lower prices than in the tourist towns, with bargaining expected. A separate local market nearby serves the village with produce and daily goods, and the Guwang art market is a short drive away with similar stock.

## Practical
- Go in the morning, before the tour buses arrive.
- Check quality and agree on the price before paying.
- Parking is on site along Jalan Raya Sukawati.
`,
    sources: [
      { label: 'Indonesia Travel: Pasar Sukawati', url: 'https://www.indonesia.travel/id/id/destination/bali-nusa-tenggara/bali/pasar-sukawati' },
      { label: 'Viva: Pasar Sukawati opening times', url: 'https://www.viva.co.id/gaya-hidup/travel/1475751-pasar-sukawati' },
    ],
  },
  {
    osm: 'way/238194819',
    name: 'Pasar Ubud',
    excerpt: 'Ubud’s market opposite the palace: a fresh produce and offerings market at dawn, and an art and craft market from mid-morning into the late afternoon.',
    goodFor: ['local-life'],
    marketDay: ['daily'],
    body: `
Pasar Ubud sits on Jalan Raya Ubud, across the road from Puri Saren, the Ubud palace. It works as two markets in one day.

## Morning market
From before dawn until mid-morning, the market serves local households: vegetables, fruit, meat, spices, flowers and everything needed for daily offerings. By around nine it winds down.

## Art market
As the produce stalls pack up, the art market takes over the space: sarongs, bags, baskets, carvings, silver and souvenirs, much of it made in nearby villages. Bargaining is expected.

## Practical
- For the local market, go between six and eight in the morning.
- Parking is tight in central Ubud; walk if you are staying nearby.
- Much of the craft comes from nearby villages such as Pengosekan, Tegallalang, Payangan and Peliatan; if you like a style, ask where it was made and visit the workshops.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Ubud Art Market', url: 'https://sg.hotels.com/see/go/indonesia/ubud-art-market' },
      { label: 'Greener Bali: what to see at the Ubud market', url: 'https://greenerbali.com/ubud-market' },
    ],
  },
  {
    osm: 'node/9963415817',
    name: 'Pasar Senggol Gianyar',
    excerpt: 'Gianyar town’s night market, one of the best places in Bali to eat Balinese street food, from babi guling to satay and sweets. Open every evening.',
    goodFor: ['local-life'],
    marketDay: ['daily'],
    body: `
Gianyar’s pasar senggol fills the town centre each evening with food stalls. *Senggol* means to bump shoulders, which is what happens between the crowded stalls. It is a meal for locals first, which is why it is worth the drive from Ubud.

## What to eat
Look for babi guling (spit-roast pork), which Gianyar is known for, nasi campur, sate lilit, grilled corn, and Balinese and Javanese sweets. Most dishes are cooked to order.

## Practical
- Come from early evening; the busiest time is after sunset.
- Bring small notes.
- Lock scooters carefully; petty theft in the parking area has been reported.
- Gianyar is about ten kilometres southeast of Ubud, so it makes an easy evening trip.
- Alongside the food, some stalls sell clothes and household goods.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Gianyar Night Market', url: 'https://www.hotels.com/go/indonesia/gianyar-night-market' },
      { label: 'Lonely Planet: Gianyar night market', url: 'https://www.lonelyplanet.com/pois/1194208' },
    ],
  },
  {
    osm: 'node/6805049371',
    name: 'Pasar Malam Sindhu',
    excerpt: 'Sanur’s village market near Sindhu Beach: a fresh market by day, and in the evening a compact night market with satay grills and Balinese food.',
    goodFor: ['local-life', 'kids'],
    marketDay: ['daily'],
    body: `
The Sindhu market is Sanur’s own traditional market, a short walk inland from Sindhu Beach. In the daytime residents buy groceries, offerings and household goods here.

## In the evening
From late afternoon, food stalls and carts move in and the market becomes Sanur’s night market. Smoke rises from satay grills, and there is a good spread of Balinese and Indonesian dishes, seafood, noodles and sweets at local prices. It is compact and relaxed, easy with children.

## Practical
- Arrive soon after five for easier browsing before the dinner rush.
- Cash is easiest.
- Combine with an evening walk on the Sanur beach path; Sindhu Beach is less than a kilometre away.
- Locals call it Pasar Tradisional Desa Sanur, the village market of Sanur, and it is still where residents do their daily shopping.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Pasar Sindu', url: 'https://uk.hotels.com/go/indonesia/sindu-market' },
      { label: 'AirAsia: Bali night markets', url: 'https://www.airasia.com/blog/indonesia/bali/night-markets-in-bali/' },
    ],
  },
  {
    osm: 'way/386307269',
    name: 'Pasar Ikan Jimbaran',
    excerpt: 'The Kedonganan fish market at the north end of Jimbaran Bay, where fishing boats land their catch. Buy by weight and have it cleaned and grilled nearby.',
    goodFor: ['local-life'],
    marketDay: ['daily'],
    body: `
Often called the Jimbaran fish market, this wet market is in Kedonganan, at the northern end of Jimbaran Bay near the airport runway. It is the main seafood market for southern Bali; boats land on the beach beside it.

## Buying and eating
Fish, prawns, squid, crab and shellfish are sold by weight, retail and wholesale. Small warungs around the market will clean and grill what you buy for a fee, which is a cheaper way to eat Jimbaran-style seafood than at the beach cafés.

## Practical
- The freshest catch is in the early morning, when the boats come in.
- Wear shoes you do not mind getting wet; the floor is always wet.
- Ask the price per kilogram before the fish is weighed.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Kedonganan Fish Market', url: 'https://nz.hotels.com/go/indonesia/kedonganan-fish-market' },
      { label: 'Swiss-Belhotel Tuban: Kedonganan Fish Market', url: 'https://www.swiss-belhotel.com/en-gb/swiss-belhotel-tuban/experiences/kedonganan-fish-market' },
    ],
  },
  // Verified daily markets without a written guide yet.
  {
    osm: 'way/322436643',
    name: 'Pasar Kereneng',
    marketDay: ['daily'],
    sources: [{ label: 'Virgin Australia: best markets in Bali (Kreneng Market)', url: 'https://virginaustralia.com/au/en/destinations/bali/things-to-do/best-markets-in-bali' }],
  },
  {
    osm: 'way/460354893',
    name: 'Candi Kuning Tourist and Fruit Market',
    marketDay: ['daily'],
    sources: [{ label: 'Hotels.com Bali guide: fresh markets (Candi Kuning)', url: 'https://www.hotels.com/go/indonesia/bali-great-fresh-markets' }],
  },
  {
    osm: 'way/544653024',
    name: 'Pasar Kidul Bangli',
    marketDay: ['daily', 'Kajeng'],
    sources: [
      { label: 'Bali Express: Pasar Kidul opens every day', url: 'https://baliexpress.jawapos.com/bali/676476579/pengelolaan-empat-pasar-tradisional-di-bangli-dialihkan-ke-perseroda-bmb' },
      { label: 'NusaBali: some traders open only on the market day, Kajeng', url: 'https://www.nusabali.com/berita/177318/kios-pasar-kidul-makin-banyak-tutup' },
    ],
  },
  {
    osm: 'node/5982988011',
    name: 'Pasar Banyuasri',
    marketDay: ['daily'],
    sources: [{ label: 'Bali Puspa News: Pasar Banyuasri operating hours', url: 'https://www.balipuspanews.com/jam-operasional-berdagang-di-pasar-banyuasri-bermasalah.html' }],
  },
  {
    osm: 'way/635882267',
    name: 'Pasar Anyar',
    marketDay: ['daily'],
    sources: [{ label: 'Hotels.com Buleleng shopping guide (Anyar Singaraja Market)', url: 'https://co.hoteles.com/go/indonesia/best-buleleng-shopping' }],
  },
  {
    osm: 'way/372129637',
    name: 'Pasar Satria',
    marketDay: ['daily'],
    sources: [
      { label: 'Indonesia Travel: Pasar Burung Satria', url: 'https://www.indonesia.travel/us/en/destination/bali-nusa-tenggara/bali/pasar-burung-satria' },
      { label: 'Denpasar City: Pasar Burung Satria', url: 'https://denpasarkota.go.id/berita/pasar-burung-satria-miniatur-kebun-binatang' },
    ],
  },
  {
    osm: 'way/563190478',
    name: 'Pasar Intaran',
    marketDay: ['daily'],
    sources: [{ label: 'i-discoverasia Sanur walks: Pasar Intaran', url: 'https://walks.i-discoverasia.com/walks/sanur-cycling/locations/pasar-intaran' }],
  },
  {
    osm: 'way/1071873617',
    name: 'Pasar Tabanan',
    marketDay: ['daily'],
    sources: [{ label: 'Kumparan: shopping in Tabanan (Pasar Tradisional Tabanan)', url: 'https://kumparan.com/seputar-bali/4-pusat-perbelanjaan-di-tabanan-dari-yang-tradisional-hingga-modern-21rYMmFI1AD' }],
  },

  /* ---------------- Town squares ---------------- */
  {
    osm: 'way/37107816',
    name: 'Lapangan Puputan Badung I Gusti Ngurah Made Agung',
    excerpt: 'Denpasar’s central square, where the royal court of Badung chose death over surrender to Dutch troops on 20 September 1906. A park with a memorial today.',
    goodFor: ['kids', 'local-life'],
    body: `
The square at the centre of Denpasar is where the palace of the kingdom of Badung stood. On 20 September 1906, as Dutch forces advanced, the raja I Gusti Ngurah Made Agung, his family and followers walked out to meet them in a *puputan*, a fight to the end, rather than surrender. The square now carries his name.

## Today
A bronze monument to the puputan stands on the square, which is now a green park with a field, paths and a jogging loop of under a kilometre. The Bali Museum and Pura Jagatnatha are on its eastern side, and the four-faced Catur Muka statue marks the crossroads at its corner. The anniversary of the puputan is commemorated here every 20 September.

## Practical
- Mornings and late afternoons are busy with joggers and families.
- Food sellers gather around the edges in the evening.
- Pasar Badung is a short walk west.
`,
    sources: [
      { label: 'Denpasar Tourism: Lapangan Puputan Badung', url: 'https://dokar.denpasartourism.com/en/?p=1394' },
      { label: 'Lonely Planet: Puputan Square', url: 'https://www.lonelyplanet.com/points-of-interest/puputan-square/1210410' },
      { label: 'Antara: 120th anniversary of the Puputan Badung', url: 'https://bali.antaranews.com/berita/413825/puncak-peringatan-120-tahun-puputan-badung-ditandai-dengan-penancapan-keris' },
    ],
  },
  {
    osm: 'way/225169977',
    name: 'Lapangan Puputan Margarana',
    excerpt: 'The great field of Renon in Denpasar around the Bajra Sandhi monument. Joggers by day, and Denpasar’s car-free morning on Sundays.',
    goodFor: ['kids', 'local-life'],
    body: `
The field at Niti Mandala in Renon is Denpasar’s largest open space, surrounded by the offices of the Bali provincial government. At its centre stands the Bajra Sandhi monument to the struggle of the Balinese people.

## Sunday mornings
On Sunday mornings the roads around the field close to traffic for the car-free day. Thousands of people walk, run and cycle the loop, and food stalls and community groups set up along the way. It is the easiest way to see how Denpasar spends its weekend.

## Practical
- The paths around the field make it the city’s favourite place to run.
- Car-free day runs in the early morning; come early for cooler air.
- The monument has a museum on the history of Bali inside.
`,
    sources: [
      { label: 'DJKN Bali Nusra: Lapangan Puputan Margarana Renon', url: 'https://www.djkn.kemenkeu.go.id/kanwil-balinusra/baca-artikel/16446/Lapangan-Puputan-Margarana-Renon.html' },
      { label: 'RRI Denpasar: car-free day at Renon', url: 'https://rri.co.id/denpasar/ekonomi/umkm/2099811/berburu-bubur-bali-di-cfd-renon-denpasar' },
    ],
  },
  {
    osm: 'way/326541189',
    name: 'Alun-Alun Kota Gianyar',
    excerpt: 'Gianyar town’s square in front of the old palace, Puri Gianyar, redesigned as a park for walking, sport and evenings out. The centre of town life.',
    goodFor: ['kids', 'local-life'],
    body: `
The alun-alun of Gianyar is the open square at the heart of the regency capital, facing Puri Gianyar, the palace of the former kingdom. It hosts official ceremonies and town events, and in daily life it is where people come to walk, jog and meet.

## The square today
The square was redesigned as a park, with paths, sports courts, gardens and a brick gateway on the north side. The hour before sunset is the liveliest, when families and friends gather.

## Practical
- The palace is a residence and not open to visitors; it can be seen from outside.
- Gianyar’s night market and the town market are within walking distance.
- Ahead of big holidays the regency sometimes holds subsidised food markets at the square’s food court, which draws crowds from the surrounding villages.
`,
    sources: [
      { label: 'Allabali: Gianyar square garden', url: 'https://allabali.com/?p=1433' },
      { label: 'Udayana University study: Alun-Alun Kota Gianyar', url: 'https://ejournal.uika-bogor.ac.id/index.php/ASTONJADRO/article/download/21027/8204' },
    ],
  },

  /* ---------------- Parks ---------------- */
  {
    osm: 'way/544229222',
    name: 'Taman Budaya Garuda Wisnu Kencana',
    excerpt: 'The cultural park on the Ungasan hill with the giant statue of Wisnu riding Garuda, completed in 2018. Plazas, performances and views over the south.',
    goodFor: ['kids'],
    body: `
GWK is a cultural park of about sixty hectares on the limestone hill of Ungasan, a short drive south of the airport. Its centrepiece is the statue of the god Wisnu riding the mythical bird Garuda, designed by the sculptor Nyoman Nuarta, completed in 2018 after nearly three decades, and among the tallest statues in the world.

## In the park
Paths lead between plazas cut into the limestone, with the Lotus Pond and the statue as the main stops. There are regular dance performances, and the park is used for large events; the statue’s pedestal holds a gallery.

## Practical
- The park is spread out and exposed to the sun; come late afternoon or bring a hat.
- Tickets are sold at the entrance on Jalan Raya Uluwatu.
- Evenings sometimes bring shows and lit-up views of the statue.
`,
    sources: [
      { label: 'Wikipedia: Garuda Wisnu Kencana Cultural Park', url: 'https://en.wikipedia.org/wiki/Garuda_Wisnu_Kencana_Cultural_Park' },
      { label: 'The Jakarta Post: unveiling of the GWK statue', url: 'https://www.thejakartapost.com/news/2018/08/09/night-of-the-garuda.html' },
    ],
  },
  {
    osm: 'way/375772848',
    name: 'Taman Kota Denpasar',
    excerpt: 'Lumintang city park in north Denpasar: a jogging track, children’s playground, dancing fountain and themed gardens. Free and busiest at weekends.',
    goodFor: ['kids', 'local-life'],
    body: `
Taman Kota Lumintang is Denpasar’s favourite family park, on Jalan Mulawarman in Dauh Puri Kaja. It grew from a sports field into a city park with themed areas for children, older people, fitness and birds.

## What is there
A jogging track loops around the park, with lighting for evening runs. There is a children’s playground, a traffic park where children learn road rules, a skate area, and a dancing fountain in the central pond that draws crowds at weekends. Food sellers set up around the edges.

## Practical
- Mornings are for joggers; late afternoons and weekends for families.
- Entry is free.
- Lumintang is also used for the city’s car-free events.
- Its official name is Taman Kota Sewaka Dharma Lumintang; locals simply say Lumintang.
- There is a small bird park and a fitness area, and the paths are lit for evening exercise.
`,
    sources: [
      { label: 'Denpasar Tourism: Lumintang City Park', url: 'https://ebooks.denpasartourism.com/en/?p=9147' },
      { label: 'Good News From Indonesia: Taman Kota Lumintang', url: 'https://www.goodnewsfromindonesia.id/2024/11/04/taman-kota-lumintang-ruang-terbuka-hijau-favorit-di-tengah-kota-denpasar' },
    ],
  },
  {
    osm: 'node/5926515804',
    name: 'Taman Kertha Gosa',
    excerpt: 'The remains of the Klungkung royal palace in Semarapura: the old hall of justice and a floating pavilion, both with ceilings painted in Kamasan style.',
    body: `
Klungkung was the seat of Bali’s most senior royal house. Most of its palace was destroyed in the Dutch attack of 1908; what remains in central Semarapura is the garden known as Taman Gili, with two open pavilions.

## The hall of justice
The Kertha Gosa, in the northeast corner, was the court where cases that villages could not settle were heard; it continued as a court under the Dutch. Its ceiling is covered in paintings in the Kamasan wayang style, showing among other stories Bima’s journey through heaven and hell.

## The floating pavilion
The larger Bale Kambang stands in a moat reached by a statue-lined bridge, its ceiling painted with tales such as Sutasoma. A small museum on the grounds covers Klungkung’s history.

## Practical
- Sarong and sash are needed; they are lent at the entrance.
- Kamasan village, home of the painting style, is a few minutes’ drive south.
- Pasar Klungkung, the big town market, is across the road.
`,
    sources: [
      { label: 'Wikipedia: Kertha Gosa Pavilion', url: 'https://en.wikipedia.org/wiki/Kertha_Gosa_Pavilion' },
      { label: 'Wikipedia: Klungkung Palace', url: 'https://en.wikipedia.org/wiki/Klungkung_Palace' },
      { label: 'Hotels.com Bali guide: Kerta Gosa', url: 'https://uk.hotels.com/go/indonesia/kerta-gosa' },
    ],
  },

  /* ---------------- Malls ---------------- */
  {
    osm: 'way/520645071',
    name: 'Beachwalk Bali',
    excerpt: 'An open-air shopping centre on Jalan Pantai Kuta, facing Kuta Beach: international brands, restaurants, a cinema and gardens with water features.',
    goodFor: ['kids'],
    body: `
Beachwalk opened in 2013 on the beach road in Kuta, directly across from the sand. Its design is open to the air, with terraced gardens and pools that recall rice fields, so it feels more like a promenade than an enclosed mall.

## What is there
International fashion and beauty brands, a food court and restaurants (some with sea views from the upper floors), a cinema, and a hotel attached. It is a practical place to cool off, eat or watch the sunset from a terrace between beach sessions.

## Practical
- Being open-air, it can still be warm at midday; mornings and evenings are more pleasant.
- Like everything in Bali, it closes for Nyepi.
- Kuta Beach and the art market are a short walk away.
`,
    sources: [
      { label: 'Hotels.com Bali guide: best shopping malls', url: 'https://www.hotels.com/go/indonesia/best-bali-shopping-malls' },
      { label: 'Holidify: Beachwalk Shopping Center', url: 'https://www.holidify.com/places/bali/beachwalk-shopping-center-kuta-sightseeing-1272494.html' },
    ],
  },
  {
    osm: 'way/130633772',
    name: 'Discovery Mall Bali',
    excerpt: 'A beachfront mall on Jalan Kartika Plaza in Tuban, south Kuta, with department stores, an amphitheatre on the sand and Waterbom Bali across the road.',
    goodFor: ['kids', 'sunset'],
    body: `
Discovery Shopping Mall stands between Jalan Kartika Plaza and the southern end of Kuta Beach in Tuban. The back of the mall opens onto the sand, with an amphitheatre used for events and sunset gatherings.

## What is there
Department stores, Indonesian batik, electronics, books and toys, plus restaurants and cafés with a beach view. Waterbom Bali water park is across the road, which makes it an easy combination with children.

## Practical
- The beachfront side is the place to be around sunset.
- There is basement parking with a time-based fee.
- Closed for Nyepi, like the rest of the island.
- It is one of the larger shopping centres in Kuta and sits next to the Discovery Kartika Plaza Hotel.
- The beachfront amphitheatre has hosted outdoor film nights and events when the weather allows.
`,
    sources: [
      { label: 'Hotels.com Bali guide: Discovery Shopping Mall', url: 'https://www.hotels.com/go/indonesia/discovery-shopping-mall-bali' },
    ],
  },

  /* ---------------- Playgrounds ---------------- */
  {
    osm: 'node/13759134644',
    name: 'Playground at Taman Kota Denpasar',
    excerpt: 'The free children’s playground in Lumintang city park, north Denpasar, with shade trees, a traffic park and the dancing fountain close by.',
    goodFor: ['kids'],
    body: `
This playground is part of Taman Kota Lumintang, Denpasar’s main family park on Jalan Mulawarman. It is free and used by local families every day, especially after school and at weekends.

## Around it
The park has a traffic park where children learn road rules on small bikes, a jogging track, gardens and the dancing fountain in the central pond. Food sellers set up around the edges, so a playground visit easily turns into an afternoon.

## Practical
- Mornings and late afternoons are cooler; metal slides get hot at midday.
- Some equipment shows wear; check before letting small children climb.
- Toilets and parking are on site.

## Who it suits
Toddlers to primary-school children. Older children and teenagers usually head for the skate area elsewhere in the park.
`,
    sources: [
      { label: 'Denpasar Tourism: Lumintang City Park', url: 'https://ebooks.denpasartourism.com/en/?p=9147' },
      { label: 'Good News From Indonesia: Taman Kota Lumintang', url: 'https://www.goodnewsfromindonesia.id/2024/11/04/taman-kota-lumintang-ruang-terbuka-hijau-favorit-di-tengah-kota-denpasar' },
    ],
  },
]

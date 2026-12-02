import json, re, sys, urllib.request
CATS = [
 ("culture-temples","Culture & temples","Temples, ceremonies, traditional villages and Balinese arts and crafts.",
  r"temple|\bpura\b|cultur|heritage|village|besakih|lempuyang|gates of heaven|tirta empul|purification|water blessing|kecak|\bdance|penglipuran|denpasar|history|tanah lot|\bart\b|arts|architecture|galler|carving|silver|jewell|batik|creative workshop|art market"),
 ("nature-waterfalls","Nature & waterfalls","Waterfalls, rice terraces, volcanoes, lakes and jungle walks.",
  r"waterfall|rice terrace|rice field|terraces|jatiluwih|tegal+alang|volcano|batur|abang|trek|hik(e|ing)|\blakes?\b|jungle|nature|monkey|bird|campuhan|ridge walk|sidemen|hot spring|wildlife|national park|countryside|\bzoo\b|elephant|safari"),
 ("beaches-islands","Beaches, islands & sea","Beaches, island trips, snorkelling, diving and surfing.",
  r"beach|island|nusa |lembongan|gili|menjangan|snorkel|scuba|diving|surf|komodo|labuan bajo|water sports|parasailing|jet ski"),
 ("adventure","Adventure","Rafting, ATV rides, swings, ziplines and other active days.",
  r"\batv\b|quad|rafting|swing|zipline|adventure|cliff jumping|4wd|cycling|e-bike|parasailing|jet ski"),
 ("food-cooking","Food & cooking","Cooking classes, markets, coffee and memorable meals.",
  r"cooking|culinary|dinner|seafood|brunch|coffee|\bfood\b|lobong|paon"),
 ("wellness","Wellness","Yoga, spa, meditation, hot springs and traditional healing.",
  r"yoga|\bspa\b|wellness|healing|meditation|hot spring"),
 ("multi-day-tours","Multi-day tours","Tours over two or more days, with the planning done for you.",
  r"^\W*\d+[- ]days?\b|\b\d+ days\b|2-night|weekend gateway"),
]
tours=[l.split(" ",1) for l in open('/tmp/tours.txt').read().splitlines()]
assign={}
for tid,title in tours:
    assign[tid]=[slug for slug,_,_,rx in CATS if re.search(rx,title,re.I)]
counts={c[0]:sum(c[0] in v for v in assign.values()) for c in CATS}
print(counts); print("uncategorised:",[t for i,t in tours if not assign[i]])
json.dump({"cats":CATS,"assign":assign},open('/tmp/cat_plan.json','w'))

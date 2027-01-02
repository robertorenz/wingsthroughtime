# Wings Through Time

Fly from the Wright Flyer of 1903 to the F-35, in one arcade game. It is an isometric 3D
shooter with 317 real aircraft, each with its own hand-made model, its own history page and
its own way of flying. Built with **Three.js + TypeScript + Vite**: a tilted chase camera,
dynamic shadows and distance fog over a landscape that never repeats. All models are built
in code (zero external assets), in three selectable styles, from simple blocks to lofted,
textured, weathered airframes.

The game was called Blue Max until December 2026. It began as a homage to **Blue Max**
(Synapse Software, 1983), the classic isometric WWI biplane shooter, and has long since flown
past it. Progress saved at the old address, `robertorenz.github.io/bluemax3`, carries over.

**▶ Play it now: [robertorenz.github.io/wingsthroughtime](https://robertorenz.github.io/wingsthroughtime/)**

## Gameplay

**Career progression:** every point you score adds to your career XP, which
unlocks new aircraft. The hangar holds 317 aircraft spanning 1894–2020, grouped by
era, with tabs above the list that jump to each one. Beside the list (under it on a narrow
screen) is the aircraft you are looking at: what it does, its special, its figures. Click a
locked one to read about it before you have earned it. The arrow keys walk the hangar and
Enter takes off.

**Finding an aircraft:** the search box at the top of the hangar looks through names, nicknames,
makers, countries, roles, years, colours and kinds of engine: try `mexico`, `italian bomber`, `1944`,
`biplane` or `red`. Every word has to match, so more words mean fewer aircraft. Accents and
hyphens do not matter. Enter goes to the first match and Escape clears the box. The index is in
`src/search.ts` and is made from the history pages, so a new aircraft is found without extra work.

Within a group they stand in
unlock order (XP in brackets; those without a number are free):

| Era | Aircraft |
|-----|----------|
| **The Pioneers** | Wright Flyer, Lilienthal Glider (500), Langley Aerodrome (800), Santos-Dumont 14-bis (1,000), AEA June Bug (1,200), Blériot XI (1,500), Cody Army Aeroplane (1,800), Etrich Taube (2,000), AEA Silver Dart (2,200), Santos-Dumont Demoiselle (2,500), Roe I Triplane (2,800), Antoinette VII (3,000), Farman III (3,300), Fabre Hydravion (3,600), Coandă-1910 (3,900), Curtiss Pusher (4,100), Deperdussin Monocoque (4,500), Wright EX Vin Fiz (4,800), Morane-Saulnier H (5,200) |
| **World War I** | Fokker Eindecker, Sopwith Camel, Fokker Dr.I, B.E.2c (1,000), Albatros D.III (2,000), Sopwith Pup (2,500), Nieuport 17 (3,000), Airco DH.2 (3,500), SPAD S.XIII (4,000), Nieuport 28 (5,000), Breguet 14 (5,800), TNCA Parasol (6,200), Sopwith Triplane (6,500), Airco DH.4 (7,000), TNCA Serie A (7,200), S.E.5a (7,500), Junkers J.I (8,200), TNCA Microplano (8,600), Bristol F.2 (9,000), Caproni Ca.3 (9,200), Ilya Muromets (9,500), Gotha G.IV (10,500), HP O/400 (11,000), Felixstowe F.2A (11,500), Fokker D.VII (12,000), Fokker D.VIII (12,500), Staaken R.VI (13,500) |
| **Between the Wars** | TNCA Sonora (12,800), Curtiss Jenny (14,000), P-26 Peashooter (16,000), Azcárate O-E-1 (17,500), Boeing Stearman (18,000), PZL P.11 (19,000), Gloster Gladiator (20,000), Hawker Fury (21,000), FMA AeMB.1 Bombi (21,500), Fairey Swordfish (22,500), Fiat CR.42 Falco (23,500), Polikarpov I-16 (25,000) |
| **World War II** | Sea Teziutlán (24,500), Bristol Blenheim (26,500), TBD Devastator (26,800), Hawker Hurricane (27,500), Polikarpov Po-2 (28,500), Boulton Paul Defiant (29,500), Spitfire Mk I (30,000), I.Ae. 22 DL (30,400), T-6 Texan (31,000), MiG-3 (31,200), Dewoitine D.520 (32,200), Westland Lysander (32,500), PBY Catalina (33,000), G4M Betty (33,500), SM.79 Sparviero (33,800), Fieseler Storch (34,500), Vickers Wellington (35,500), Ki-43 Hayabusa (35,800), Bf 109 E (36,000), Dornier Do 17 (36,500), Fw 200 Condor (36,800), C.202 Folgore (37,000), He 111 (38,000), Junkers Ju 88 (39,000), Ki-61 Hien (39,500), A6M Zero (40,000), Petlyakov Pe-2 (40,500), Bf 110 (40,800), Ju 87 Stuka (41,500), Il-2 Sturmovik (42,000), P-40 Flying Tiger (43,000), P-39 Airacobra (43,500), Short Sunderland (44,000), F4F Wildcat (44,500), Yak-9 (45,500), P-38 Lightning (46,000), Lavochkin La-5 (46,500), Yak-3 (47,000), Fw 190 (48,000), I.Ae. 24 Calquín (48,800), Lavochkin La-7 (49,000), Me 323 Gigant (49,500), P-51 Mustang (50,000), SBD Dauntless (51,000), F4U Corsair (52,000), Bristol Beaufighter (53,000), P-47 Thunderbolt (53,500), F6F Hellcat (54,200), TBF Avenger (55,000), Hawker Typhoon (55,500), B-26 Marauder (56,000), DH Mosquito (56,500), B-25 Mitchell (57,000), Handley Page Halifax (57,500), B-17 Flying Fortress (58,000), A-26 Invader (58,500), B-24 Liberator (59,000), Hawker Tempest (59,500), Avro Lancaster (60,000), P-61 Black Widow (61,000), Me 262 Schwalbe (62,000), Heinkel He 162 (62,500), Dornier Do 335 (63,000), Arado Ar 234 Blitz (63,500), Gloster Meteor (64,000), F8F Bearcat (65,500), Me 163 Komet (66,000), B-29 Superfortress (68,000), Horten Ho 229 (70,000) |
| **Korea to Vietnam** | Cessna O-1 Bird Dog (51,500), Cessna O-2 Skymaster (60,500), A-1 Skyraider (67,000), P-80 Shooting Star (67,500), DH Vampire (69,000), F-84 Thunderjet (70,500), IA 35 Huanquero (71,000), F9F Panther (71,500), F-86 Sabre (73,000), Hawker Hunter (74,500), C-130 Hercules (75,000), F-100 Super Sabre (75,500), MiG-15 (76,000), A-4 Skyhawk (77,000), MiG-17 (77,500), F-4 Phantom II (78,000), English Electric Canberra (78,500), MiG-21 (79,000), F-8 Crusader (79,500), F-105 Thunderchief (82,000), Cessna A-37 Dragonfly (82,800), U-2 Dragon Lady (84,000), A-6 Intruder (86,000), F-104 Starfighter (88,000), Saab Draken (89,000), English Electric Lightning (92,000), Blackburn Buccaneer (93,000), A-7 Corsair II (94,000), E-2 Hawkeye (94,500), MiG-23 (96,000), Mirage III (98,000), F-106 Delta Dart (101,000), F-5 Tiger II (102,000), F-111 Aardvark (105,000), Saab 37 Viggen (108,000), SEPECAT Jaguar (108,500), B-47 Stratojet (112,000), Handley Page Victor (116,000), MiG-25 Foxbat (118,000), Avro Vulcan (120,000), Tupolev Tu-22M (122,000), B-58 Hustler (130,000), AC-130 Spectre (140,000), SR-71 Blackbird (150,000), Tu-95 Bear (160,000), B-36 Peacemaker (168,000), B-52 Stratofortress (175,000) |
| **Modern Jets** | F-14 Tomcat (80,000), Tonatiuh MX-1 (84,500), A-10 Warthog (85,000), BAE Hawk (87,000), F-15 Eagle (90,000), AV-8B Harrier (95,000), FMA IA 63 Pampa (96,500), Sukhoi Su-25 (99,000), FMA IA 58 Pucará (99,500), F-16 Fighting Falcon (100,000), MiG-29 (103,000), Su-27 Flanker (106,000), Mirage 2000 (107,500), Panavia Tornado (109,000), F/A-18 Hornet (112,000), Super Étendard (113,000), Saab Gripen (115,000), F-117A Nighthawk (125,000), C-17 Globemaster III (130,000), C-5 Galaxy (140,000), V-22 Osprey (155,000), Eurofighter Typhoon (180,000), Dassault Rafale (185,000), B-1B Lancer (190,000), B-2 Spirit (200,000), Tupolev Tu-160 (205,000), F-35B Lightning II (215,000), Sukhoi Su-57 (220,000), F-22 Raptor (225,000), Chengdu J-20 (230,000) |
| **Record Breakers** | Vickers Vimy (4,500), Spirit of St. Louis (8,000), Fokker Southern Cross (11,000), Lockheed Vega (17,000), Piper PA-24 Comanche (19,500), DH.88 Comet (23,000), Gee Bee R-1 (26,000), Supermarine S.6B (29,000), Macchi M.C.72 (31,500), Conquistador del Cielo (33,200), Hughes H-1 (34,500), Gossamer Albatross (40,000), Bell X-1 (60,000), Douglas Skyrocket (76,000), Rutan Voyager (90,000), Concorde (140,000), Solar Impulse 2 (142,000), SpaceShipOne (165,000), X-15 (190,000), Space Shuttle (240,000) |
| **Prototypes** | Stipa-Caproni (5,000), Caproni Ca.60 (7,000), Flying Pancake (15,000), BV 141 (22,000), Kalinin K-7 (30,000), XP-55 Ascender (34,000), Avrocar (40,000), NASA AD-1 (47,000), XF-85 Goblin (52,000), SNECMA Coléoptère (58,000), XFY Pogo (64,000), FMA I.Ae. 38 (64,500), I.Ae. 30 Ñancú (69,500), H-4 Spruce Goose (72,000), FMA Pulqui I (74,000), Pegasus PE-210A (78,800), X-3 Stiletto (82,000), FMA Pulqui II (82,500), Piper PA-48 Enforcer (92,500), Northrop HL-10 (95,000), XF-84H Thunderscreech (105,000), Northrop YB-49 (115,000), Bartini VVA-14 (130,000), Tacit Blue (155,000), Grumman X-29 (170,000), Northrop YF-23 (207,500), XB-70 Valkyrie (210,000) |
| **Civil Aircraft** | Grumman AA-1, Piper J-3 Cub, Cessna 150 (2,600), Cessna 172 Skyhawk (3,000), Tiger Moth (4,200), Piper PA-38 Tomahawk (4,300), Piper Cherokee (5,500), Piper Cherokee LV-LLS (6,100), Piper Super Cub (6,600), FMA El Boyero (6,800), Ford Trimotor (7,500), Cessna 195 Businessliner (7,800), DH.89 Dragon Rapide (9,000), Beechcraft Bonanza (10,500), Junkers Ju 52 (12,000), Piper PA-25 Pawnee (13,000), DHC-2 Beaver (14,000), Cessna 185 Skywagon (14,500), Anahuac Tauro (15,500), Antonov An-2 (16,000), Cessna 188 AGwagon (16,500), Piper PA-23 Aztec (17,200), Cessna 208 Caravan (18,000), Cirrus SR22 (20,000), Lascurain Aura (20,500), Piper PA-34 Seneca (21,200), Douglas DC-3 (22,000), Cessna 310 (23,200), Piper Aerostar (24,000), DHC-6 Twin Otter (25,000), Piper PA-31 Navajo (25,500), Extra 300 (26,200), Beechcraft King Air (27,000), Beechcraft Staggerwing (29,000), Horizontec Halcón (29,800), Piper PA-46 Malibu (30,800), Boeing 314 Clipper (32,000), Pitts Special (35,000), Canadair CL-415 (38,000), IA 50 Guaraní II (42,200), Dornier Do X (42,500), Piper PA-42 Cheyenne 400 (43,200), Lockheed Constellation (45,000), Vickers Viscount (48,500), De Havilland Comet (55,000), Cessna Citation I (56,800), Learjet 35 (65,000), Boeing 707 (80,000), Sud Caravelle (81,000), Boeing 727 (88,000), MD-80 (91,000), Boeing 737 (95,000), Lockheed TriStar (97,000), Vickers VC10 (100,500), Airbus A320 (102,000), Boeing 757 (104,000), Douglas DC-10 (106,000), Boeing 747 (110,000), Cessna Citation X (111,000), Boeing 787 (128,000), Airbus A350 (132,000), Boeing 777 (136,000), Airbus A380 (145,000), Airbus BelugaXL (148,000), Tupolev Tu-144 (162,000), Antonov An-225 (170,000) |

**Aircraft with tricks of their own:**

- **Ju 87 Stuka** — the steepest dive of the war, with a siren that winds up as you go down.
- **AV-8B Harrier** — dive over any open ground and it swings its nozzles down, hovers to a landing,
  refuels and rearms, and rises straight up again when full (or as soon as you climb). It
  needs clear fields: over water, buildings or hills you are told there is no room.
- **F-35B Lightning II** — lands and rises the same way, with its tail pipe turned down.
- **V-22 Osprey** — half helicopter. Dive over open ground and its engines tip up, so that it comes down and goes up on its rotors. It has 4 lives.
- **Westland Lysander** — the secret agents’ taxi: dive over any open field and it lands there, like the Storch.
- **Polikarpov Po-2** — slow, nimble and hardly thirsty at all. X drops the bombs of the Night Witches.
- **Ilya Muromets** — a bomber from 1914 with 40 bombs, gunners all round and 5 lives. It climbs like a house.
- **Zeppelin-Staaken R.VI** and **Handley Page O/400** — the giants of the Great War: 80 and 60 bombs, with 6 and 5 lives. They turn slowly and climb slower.
- **Junkers J.I** — made of steel and metal sheet: 6 lives, more than any other small aircraft of its time.
- **Felixstowe F.2A** — a flying boat from 1917. It lands on water as well as on runways, has gunners all round, and 4 lives.
- **Caproni Ca.3** and **Breguet 14** — 48 and 44 bombs, and 4 lives.
- **Vickers Wellington**, **A-1 Skyraider** and **Sukhoi Su-25** — hard to bring down: 5, 4 and 5 lives, and 56, 64 and 66 bombs.
- **Handley Page Victor** and **Tupolev Tu-160** — 80 and 100 bombs, with 4 and 5 lives.
- **Tupolev Tu-144** — a civil aircraft with a supersonic dash instead of a crate on X. It drinks fuel.
- **BAE Hawk** — a Red Arrow. X brings four more, trailing red, white and blue smoke.
- **Short Sunderland** — lands on water as well as on runways, has gunners all round, and 5 lives.
- **B-36 Peacemaker** — 100 bombs, sixteen cannon and 6 lives, on half the usual fuel. It turns like a ship.
- **B-47 Stratojet**, **A-6 Intruder** and **B-58 Hustler** — jets with 74, 72 and 60 bombs, and 4 lives. The B-58 is by far the fastest and the thirstiest.
- **P-61 Black Widow**, **Bf 110** and **B-26 Marauder** — two engines, heavy guns and 4 lives.
- **Saab Gripen** — small and nimble, and uses less fuel than other jets.
- **Space Shuttle** — a glider. Instead of fuel it has ENERGY: climbing spends it, diving wins some back, and with none left it can only come down. It has 5 lives.
- **Gossamer Albatross** — pedal power. It flies at little more than half the usual speed, and the gauge shows LEGS: climbing tires them, going down or landing rests them. It has 2 lives.
- **Rutan Voyager** — burns about an eighth of the usual fuel.
- **Solar Impulse 2** — has a battery in place of a fuel gauge. Climbing drains it, and the sun charges it in level flight.
- **Fieseler Storch** — lands in any open field and jumps off again, like the Harrier, and sips fuel.
- **Macchi M.C.72** — lands on water, is very quick, and has 2 lives.
- **Pitts Special** and **Beechcraft Staggerwing** — civil aircraft that turn like fighters. The Pitts has 2 lives.
- **Blériot XI**, **Antoinette VII**, **Morane-Saulnier H**, **Vickers Vimy**, **Spirit of St. Louis**, **Southern Cross**, **Lockheed Vega**, **Gossamer Albatross**, **Voyager**, **Conquistador del Cielo**, **Piper Comanche** and **Solar Impulse 2** — fly their famous crossings again (see *Jobs* below), and
  use little fuel.
- **Ford Trimotor**, **Dragon Rapide**, **Antonov An-2**, **Guaraní II**, **Lascurain Aura**, **Super Cub**, **Navajo** and **Skywagon** — drop supplies two at a time.
- **Douglas DC-3**, **Junkers Ju 52**, **Twin Otter** and **Comet** — three at a time.
- **Lockheed Constellation**, **Boeing 707**, **Boeing 737** and **Airbus A320** — four at a time.
- **C-130 Hercules** — a military transport that flies the civil jobs: five crates at a time, and 4 lives.
- **C-17 Globemaster III** — the same work in a bigger size: seven crates at a time, and 5 lives.
- **C-5 Galaxy** — bigger still: nine crates at a time, and 6 lives.
- **MD-80** — four at a time, and starts with 4 lives.
- **Boeing 727** and **Boeing 757** — five at a time. The 757 has 4 lives and climbs like a fighter.
- **Douglas DC-10** — six at a time, and starts with 4 lives.
- **Lockheed TriStar** — six at a time, and starts with 5 lives.
- **Airbus BelugaXL** — eight at a time, and 6 lives.
- **Boeing 787** — six at a time, on little more than half the usual fuel, and starts with 4 lives.
- **Vickers VC10** — four at a time, and **Dornier Do X** — five at a time, off the water.
- **Boeing 747** — drops six at a time, and starts with 5 lives.
- **Boeing 777** — drops seven at a time, and starts with 5 lives.
- **Airbus A380** — drops eight at a time, and starts with 6 lives.
- **Antonov An-225** — drops ten at a time, more than anything else, and starts with 6 lives.
- **Coléoptère** and **XFY Pogo** — stand on their tails. Dive over open ground and they swing upright, sink onto
  their castors, refuel, go straight up and tip over into level flight.
- **Avrocar** — a flying saucer that hovers down and up again the same way, but starts with only 2 lives.
- **Caproni Ca.60** and **H-4 Spruce Goose** — prototypes that fly the civil jobs. Both land on water; the Ca.60 drops
  crates three at a time and has 5 lives, the H-4 nine at a time and 6 lives.
- **U-2 Dragon Lady** — climbs like a fighter and sips fuel, but those long wings make it slow to come down.
- **B-24 Liberator**, **Tu-95 Bear**, **B-29 Superfortress** and **B-1B Lancer** — heavy bombers with 64, 78, 80 and 90 bombs, and 4 lives.
- **F-111 Aardvark**, **F-105 Thunderchief** and **Panavia Tornado** — fast jets with the bombs of a heavy bomber: 72, 62 and 56. The F-111 goes far on its fuel, the F-105 does not.
- **MiG-17** — turns inside nearly every other jet.
- **Bristol Beaufighter** — two engines, ten guns, and 4 lives.
- **English Electric Lightning** and **MiG-25** — they climb faster than nearly anything, and drink fuel to match. The MiG-25 hardly turns.
- **Bartini VVA-14** — lands on water too, and starts with 4 lives.
- **XF-85 Goblin** — the smallest jet fighter: very nimble, thirsty, and only 2 lives.
- **Kalinin K-7** — seven engines, 80 bombs, gunners all round, and 5 lives.
- **Cirrus SR22** — has a parachute for the whole aeroplane, and so 4 lives instead of 3.
- **Me 163 Komet** — climbs almost like an X-15 and burns fuel nearly twice as fast as most, with 2 lives.
- **Santos-Dumont Demoiselle** — the smallest thing in the sky: nimble, but only 2 lives.
- **Lilienthal Glider** — no engine. The gauge shows WIND instead of fuel: a dive gives you some, a climb spends it, and only 2 lives.
- **Fabre Hydravion** and **Langley Aerodrome** — both set down on water as well as on runways: the first seaplane, and the one that kept falling in the river.
- **Curtiss Pusher** — the first aircraft to land on a ship. Its deck landings score 1,000 instead of 500.
- **Wright EX Vin Fiz** — crossed America in 1911 with 16 crashes on the way, and so has 6 lives.
- **Cody Army Aeroplane** and **Farman III** — the big ones of their time: 26 and 20 bombs, and 4 lives.
- **Roe I Triplane** — brown paper and nine horsepower: very small, hardly thirsty, 2 lives.
- **Gee Bee R-1** — turns and climbs like a fighter, but starts with only 2 lives.
- **Il-2 Sturmovik** — armoured like a tank: it starts with 5 lives.
- **PBY Catalina** — sets down on the sea, lakes and rivers in the same way, as well as on runways.
- **DHC-2 Beaver** — a floatplane that does the same, with wheels in its floats for runways.
- **Boeing 314 Clipper** and **Canadair CL-415** — big flying boats that land on water as well; the Clipper drops four crates at a time, the CL-415 three.
- **Supermarine S.6B** — a racing seaplane: it sets down on water too, and is very quick, but starts with only 2 lives.
- **Avro Lancaster** — carries only 8 bombs, but each is a ten-ton Grand Slam that flattens a village.
- **AC-130 Spectre** — its guns point out of the port side. Hold SPACE (or B for the howitzer) and it
  circles the nearest target on the left, moving to the next when that one is gone; let go
  or steer to break away. It also picks off fighters that pass to port.

**Special weapons (X):** 248 aircraft carry one, named beside them in the hangar. Each has a few
shots that recharge in flight and refill whenever you land; the 🚀 counter shows what is ready.

| Weapon | Aircraft |
|--------|----------|
| Homing missiles, each to its own target | F-4, MiG-21, Mirage III, F-14 (six Phoenixes at once), F-15, F-16, F/A-18, Su-27, Typhoon, F-22, MiG-29 (three at a time), Lightning, Rafale (five at once), F-8 (two Sidewinders), Gripen (three), Mirage 2000 (two), Su-57 (four), Draken (two), J-20 (four), F-106 (four), MiG-23 (two), Jaguar (two, from on top of its wings), YF-23 (six) |
| Rockets fired straight ahead at aircraft | Camel, Sopwith Triplane, SPAD, I-16, Me 262 (24 at once), F-86, Fw 190 (two heavy mortars); Pogo (twelve Mighty Mouse), Silver Dart (six silver darts), MiG-3 (six) |
| Rockets aimed at the ground ahead | P-38, Corsair, P-47, Mosquito, Il-2, Harrier, Viggen, Hawker Typhoon, Beaufighter, T-6 Texan (six smoke rockets), F-100 (ten), Vampire (eight), Panther (six), Su-25 (sixteen), A-26 (fourteen), P-80 (eight), Pucará (fourteen), Calquín (twelve), I.Ae. 22 (six), Enforcer (eighteen), Skymaster (fourteen) |
| Guided bombs that steer to their targets | Dauntless (three), F-117A (two), F-35 (four), B-2 (eight), Tacit Blue (six, found by its radar), A-4 (three Shrikes), Tu-95 (six cruise missiles), F-111 (four, laser-guided), A-7 (five), Buccaneer (four, laser-guided), Tu-22M (six), Tu-160 (twelve cruise missiles), Condor (two glide bombs), Super Étendard (an Exocet) |
| Torpedoes steered to their targets, one at a time | Swordfish, G4M Betty, SM.79, Devastator, VVA-14 (three) |
| Carpet bombing: a long stick of extra bombs | B-52 (44), Vulcan (21), YB-49 (26), B-1B (48), B-24 (24), Victor (35), Staaken R.VI (21), I.Ae. 38 (30 crates of oranges), Navajo (16 crates), Skywagon (14 crates) |
| Heavy shells that burst near their target | MiG-15, MiG-17, Zero, Ho 229, P-39, La-7, Yak-9, D.520, Pulqui I, Pulqui II, Roe I (a bullseye) |
| Wingmen who join you for 11 seconds and shoot | Demoiselle (three home-built copies), Fokker Dr.I, Nieuport 17, Gladiator, Bf 109, P-51, Hurricane (four of them), Avrocar (an invasion of four saucers), Coléoptère, Hellcat, Wildcat, Yak-3, Hunter (four Black Arrows), Jenny (a flying circus of three), Fury (three), Hawk (four Red Arrows with coloured smoke), F-5 (three), C.202 Folgore (three), Nieuport 28 (three), Fokker D.VIII (two), June Bug (a swarm of four), P.11 (three), TNCA Serie A (two), Bearcat (four Blue Angels with coloured smoke), Hawkeye (four F-14 Tomcats), Pampa (three), El Boyero (four from the flying club), Sonora (two), Teziutlán (three), Tonatiuh (three Bonanzas in green, white and red smoke), Bird Dog (three Super Sabres, called with white smoke), Cessna 150 (four students), Cherokee LV-LLS (three from the flying club) |
| Special rounds: 8 seconds of fast, deadly gunfire that cannot overheat | Albatros, Fokker D.VII, S.E.5a, Spitfire, F-104, XP-55, XF-85, Meteor, P-61, DH.2, B.E.2c, 14-bis, Curtiss Pusher, Cody |
| A stick of small bombs in one run | Eindecker, P-26, P-40, B-25, Ju 88, F-105 (28), Tornado (34), Taube (ten, by hand), Stearman (18 puffs of crop dust), A-6 (28), B-26 (22), Po-2 (16), Skyraider (30), Breguet 14 (32), Handley Page O/400 (24), Do 17 (20), Blenheim (18), Pe-2 (18), F-84 (24), Canberra (20), Vin Fiz (14 crates of grape soda), Azcárate (14), Bombi (14), Huanquero (20), Tauro (18 clouds of spray), Parasol (six, four times over), A-37 Dragonfly (26), Pawnee (20 clouds of spray), AGwagon (24 clouds of spray) |
| Sonic boom: a shock wave that downs every aircraft in sight, with their bullets | SR-71, Thunderscreech (its propeller does it), Space Shuttle (two bangs), B-58 |
| Supersonic dash: 6 to 10 seconds at two to three times the speed, behind a shock wave that clears aircraft and bullets out of the way | Bell X-1, Concorde, X-15 (the fastest), X-3, HL-10, XB-70, MiG-25, Skyrocket, Tu-144 |
| Flat-out dash below the speed of sound: a slipstream throws aside whatever you pass closely | Gee Bee, S.6B, Me 163, Stipa-Caproni, AD-1, Deperdussin, DH.88 Comet, M.C.72, Hughes H-1, La-5, Tempest, B-47 and Ar 234 (on their take-off rockets), Do 335 (both engines), DH.4, Langley (off its catapult), Farman III, Fabre, Coandă-1910 (its fan), Ki-61, He 162, Ñancú, Conquistador del Cielo, Comanche, Malibu, Cheyenne 400, Citation X |
| Slows everything but you for 8 to 10 seconds | Wright Flyer (a headwind), V-173 (hanging on its propellers), X-29 (its computers), U-2 (seventy thousand feet up), SpaceShipOne (its tail folded up), Sopwith Pup (which turned twice to an Albatros’s once), Lilienthal (hanging on the wind), CR.42 and Ki-43 (which turn inside everything), Microplano, Pegasus, Super Cub (landing on a gravel bar), Tomahawk (a spin lesson), Citation (“Slowtation”) |
| Gunners who fire by themselves, no key needed | Bristol, Gotha, Stuka, He 111, Avenger, Catalina, B-17, B-29 (robot turrets, the quickest of all), Storch, Sunderland, B-36 (both all round), Bf 110, V-22 (from the ramp), Ilya Muromets, Wellington (both all round), Lysander, Junkers J.I, Caproni Ca.3, Felixstowe (both all round), Defiant (from its turret, all round), Halifax, Me 323 |

`src/specials.ts` lists what each aircraft carries; `src/ordnance.ts` fires, steers and bursts it.

**Power-ups:** bombers and aces always leave a crate drifting down on a parachute, other
kills now and then. Fly through it for an extra life, a reloaded special weapon, full fuel and
bombs, or double points for 20 seconds.

**Bosses:** two minutes in, and every few minutes after, something huge turns up: an armed
airship for the early aircraft, a flying fortress for later ones, or a battleship at sea. Each has
six or seven guns. Knock those out one by one and only then does its armour give way. It leaves after
about two minutes. While it is there your guns fire three times as long before they overheat, about
90 shots instead of 30. Sinking one scores 3,000 and drops three crates. The battleship drops back
beneath you now and then: that is the moment for bombs, and her guns cannot follow you there.

**Open sea and carriers:** the landscape now and then gives way to open water, with warships that
fire back. There are no runways out there, so land on a carrier: come in over the stern just above
the deck, lined up left of the island. The wires stop you, the crew refuels, rearms and repairs, and
the catapult sends you off. Every deck landing scores 500, or 1,000 in the Curtiss Pusher.

**History of every aircraft:** press **History and facts** beside any aircraft in the hangar, locked ones included, for the real story:
who built it, when it flew, how many were made, speed, size, crew and engine, what it was known
for, and a few surprises. The arrows leaf through all 317. The campaign and daily challenge have
the same page for the aircraft they lend you. The texts are in `src/history.ts`, checked against
the Wikipedia articles they link to.

**Campaign:** fifteen missions in five chapters, from the Eindecker in 1915 to the F-22. Each has
two or three goals shown at the top of the screen, and every chapter ends with a boss. The
aircraft are lent to you, so nothing needs unlocking first. Winning a mission opens the next.

**Battle Through Time:** the second campaign, on its own tab beside the missions. Seven ages in a
row, each flown in an aircraft drawn at random from that age, over country that belongs to it, and
each ending with a boss that is a little harder than the last:

| Age | What the country looks like | Boss |
| --- | --- | --- |
| The Pioneers | Flying sheds, a circus, a grandstand, carts on dirt tracks, mown runways | The Cloth Whale, an airship with four guns |
| The Great War | Mud, trenches and shell holes, bare trunks, ruined villages, tents, light tanks | The Grey Leviathan, an armed airship |
| Between the Wars | Art deco towers, oil derricks, filling stations, a white airport terminal | The Iron Condor, built from the Kalinin K-7 |
| World War II | Bunkers, huts, radar masts, flak towers | The Black Admiral, a battleship out at sea |
| The Cold War | Blocks of flats, radar domes, missile sites, a power station, diesel trains | The Doomsday Bird, built from a Tu-95 or a B-36 |
| Modern Times | Glass towers, wind turbines, containers, solar panels, a stadium, fast trains | Nightfall, built from a Tu-160 or a B-2 |
| The Space Age | Rockets on their pads, domes, great dishes, lasers, robot drones, a black sky with stars | The Mothership |

The Mothership is fought in three stages: six guns on a ring that turns round it, then five on the
hull, then its heart. It sends out drones all the while, and drops two extra lives and supplies when the
ring breaks. Destroying it scores 10,000. Winning an age opens the next one and draws a new
aircraft; so does losing. The best score in every age is kept. `src/ages.ts` describes the ages and
`src/scenery/ages.ts` builds what stands in them.

**Great Battles:** six air battles that were really fought, 37 missions in all. Every battle can be
started from the beginning, and winning a mission opens the next in that battle. The aircraft are lent, with one
life more than usual.

| Battle | What the country looks like | Aircraft you fly |
| --- | --- | --- |
| Saint-Mihiel, 1918 | Rain and mud, then the green country behind the front | DH.4, SPAD S.XIII, Breguet 14 |
| Battle of Britain, 1940 | White cliffs and convoys, oast houses, London along the Thames, the Blitz at night | Hurricane, Spitfire, Gladiator, Defiant, Blenheim, Beaufighter |
| Midway, 1942 | Open ocean, the atoll, carriers of both sides | Wildcat, Avenger, Dauntless |
| Kursk, 1943 | Trenches, log houses, burning tanks, Tigers | Po-2, Il-2, La-5, P-39, Yak-9 |
| MiG Alley, 1950–53 | The mouth of the Yalu, snow, forests, the Suiho dam, the airfield at Namsi | Panther, F-86, Skyraider, Meteor, MiG-15, F-84 |
| El Mansoura, 1973 | The Nile delta: palms, mud-brick villages, hardened shelters | MiG-21 |

Many missions are raids: formations fly for a target behind you, and the top of the screen counts how many
got through. Too many and the battle is lost, even if you are unhurt. Gold and silver go to those who let few
through, or who take few hits where there is no raid. Tower Bridge can be flown through for 500.

**The history of each battle:** press **The history** in the campaign, or after any mission, for what really
happened: background, figures, facts, links to the sources, and a plain note on where the game departs from
the truth. The bosses and the names of the aces are invented, for instance, and the losses at El Mansoura are still disputed.
`src/battles.ts` holds the missions and the history, `src/battlefield.ts` runs the scenery, escorts and raids, and
`src/scenery/battles.ts` builds what stands there. The Val and the Kate fly only as enemies.

**Strange Skies:** fifteen flights where nobody flies, each with rules of its own. All of them are open from the
start, the aircraft are lent, and fuel does not run out.

| Level | What you do | Aircraft | Medals for |
| --- | --- | --- | --- |
| The Giant's House | The size of a toy, through a kitchen, a dining room, a living room, a playroom and a study: under the tables, past the fans, the cat and a toy train, and down on a bookcase | Pitts Special | gold stars; a missed bookcase costs a medal, and there are three |
| Canyon Run | No enemies, only the clock. It narrows, twists and gets faster. Low is fast, the blue hoops throw you forward, and touching rock costs a life and most of your speed | Gripen | the time |
| Hurricane Hunter | Through the storm wall and its waterspouts into the eye, instruments over ten buoys with X, and out through the other wall | C-130 | instruments on their buoys |
| Andes Mail | Over nine passes by moonlight, close above the bonfires, with the wind at its worst on the ridges | Breguet 14 | fires flown over |
| Inside the Volcano | Over the rim and down, among lava streams, vents, hot air that throws you up and falling rocks that can be shot, then the giant that rises out of the lava | A-10 | hits taken |
| Whiteout | Antarctica: whales, ice cliffs and the southern lights, then snow so thick that only the red flares show the way, and a landing on the ice at a camp | Twin Otter | flares followed; a missed landing costs a medal, and there are three |
| Thin Air | Mars: the aircraft swings wide after every turn, and climbing costs speed until it stalls. Wake the old landers by flying low over them | U-2 | landers woken |
| Above the Clouds | Floating islands and no ground. No engine either: it sinks all the time, and only columns of warm air lift it. Down on the back of an airship | Lilienthal glider | lanterns; a missed airship costs a medal |
| The Lost World | Up a river among long-necks, pterosaurs and snapping jaws, with sleeping darts in the guns, to a T. rex whose only weak spot is his open mouth | P-40 | hits taken |
| Pylon Race | Three laps against seven rivals. Pass each pylon on its right, close to it, and use the slipstream | Bearcat | the place |
| Side On | Seen from the side, like an old arcade machine: waves of fighters, more guns for every whole wave shot down, and a great airship | P-38 | aircraft shot down |
| Not to Be Seen | By night among radars and searchlights. The radar rings shrink for those who fly low, where the masts and wires are. Fill the bar and it is over | F-117 | targets bombed with X |
| Pearl Harbor to Tokyo Bay | Five years in one flight: do what the year asks, land on the carrier, and take off in the next aircraft | P-40, Wildcat, Avenger, Hellcat, Corsair | hits taken |
| Photo Safari | Photograph the herds with X. Closer is better, but low and straight at them scares them off | Tiger Moth | stars for the pictures |
| The Flying Circus | Through barns, flags off with a wingtip, balloons, and down on the roof of a moving train | Jenny | tricks |

The best medal and figure of each are kept. The ground of a level follows from how far along it one is, so it is the
same every time. `src/strange.ts` holds the levels and runs them, `src/scenery/oddland.ts` is their country and
`src/scenery/strange.ts` what stands in it; the rules of the last ten are in `src/twists.ts` and their things in
`src/scenery/wonders.ts`.

**Real 3D:** a tab of its own next to Strange Skies, for the levels where the aircraft turns, climbs and dives freely
with the camera behind its tail. Space is faster, B is slower, and a round map shows what is near. These too are all
open from the start, with lent aircraft and no end to the fuel.

| Level | What you do | Aircraft | Medals for |
| --- | --- | --- | --- |
| The Hollow Mountain | Down a canyon and through a system of caves to daylight. In and around stalactites and stalagmites, two forks, a plunge, a black lake, waterfalls and a roof that comes down | Extra 300 | reaching the end, then gold crystals |
| The Giant Titanic | A Titanic ten times the real size, going down. In through a cargo hatch, along Scotland Road under its closing doors, up around the Grand Staircase, through the ballroom, round the lift shaft, between the boilers and the engines, and out of the fourth funnel. Two forks, chandeliers and a grand piano on the loose | Deperdussin | getting out, then lifebelts |
| The Giant Mall | A shopping mall ten times the real size, from the front doors to the garage. Up three floors of shop fronts, through a toy shop and a department store, past a carousel, across a cinema, twice round a clock tower and down through an indoor fair with a roller coaster. Two forks: books or electronics, arcade or ice rink. At closing time the lights go down | Piper Cub | getting out, then shopping bags |
| The Giant's Farm | A farm fifty times as large as life, on a summer's morning. Under the cows, through the cowshed between two rows of tails, under a tractor and a parade of geese, past the horses, up through a hatch into the hayloft and out of its door, past sheep that jump to be counted, and over the farmer asleep under his oak. Two forks: hen house or pigsty, cornfield or duck pond. He wakes in five minutes, and sooner for every bump, but he only wants to wave | Cessna AGwagon | getting across, then golden eggs |
| Through the Sun | In space, and straight at it. Between drifting rocks and others with tails of fire, low over the surface with its dark spots, then down a sunspot, through the boiling zone, round the core and out at the back under five loops of fire, with the Earth ahead. Two forks: the fire arches or the flare storm, the pillars of fire or the bursts. Wherever the ground glows, a jet of fire comes out a second later. The heat rises all the time and only ice brings it down: at a hundred per cent it costs a life | SR-71 Blackbird | getting through, then ice crystals |
| The Great River | Eight kilometres of river in September, from a lake in the mountains down to the sea. Through the pine forest, where old trees come down across the water, and over the Great Falls: 160 metres, nose down. Then the red canyon, with arches, needles, water to fly through and rocks that break from the rim, the Horseshoe, the old woods and the mouth. Two forks: the rapids between their boulders or the brush that has closed over the water, the slot canyon or the stairs with their four falls. On floats, so touching the water does no harm | DHC-2 Beaver | reaching the sea, then maple leaves |
| The White Mountain | From the summit of a snow mountain down to the frozen sea, with the sun low over the snow and a ring of ice light round it. Along the ridge between its pillars of rock, over the edge into the couloir, down the glacier and through its great crevasse. Snowballs as large as houses roll across the long slope, and on some flights an avalanche comes down: from the side, or from behind, and then the gauge shows how far back it is. Fly faster than it, or higher. Two forks: the Blue Cave under its icicles or the narrow crevasses, the ice fall where towers of ice come down or the snowed-in forest. Then the Ice Palace, where the sun falls in through holes in the roof, and polar bears all the way: walking with their cubs, sitting, asleep, and up on their hind legs to wave. Collect the red lanterns. | DHC-6 Twin Otter | reaching the sea, then lanterns |
| The Great Clock | Inside a clockwork as large as a town, with three minutes and a bit to go to twelve. In through the winding hole of the lit dial, through the wheels between their spokes, under the anchor of the escapement, past five pendulums each with its own time, round and round into the mainspring and up through its eye. Two forks: the carillon or the music box, which both play, the cuckoos or the parade of figures. Between them the winding engine, whose steam whistles lift whoever is over them, and twice round the great weights. Then out under the great bell, which strikes twelve whether one is out or not. Collect the winding keys. | Blériot XI | getting out over the roofs, then winding keys |
| Dinosaur Valley | A valley that is on no map. Over a lagoon with long necks in it and up a river through the fern jungle, where brachiosaurs wade across in front of one. Two forks: with the stampede over the plain or between the giant trees of the swamp, over the crater of the volcano or down a lava tube. Between them a canyon where pterosaurs cross and nest, and black slopes with a river of lava, geysers that lift, and a volcano that blows every eleven seconds and throws glowing rocks. Then in and out of three skeletons and past the king, who snaps. At the shore something bright comes down out of the sky. Collect the amber. | PBY Catalina | reaching the shore, then pieces of amber |
| The Midnight Fair | A fair after closing time, when the rides start by themselves. Down the midway through the balloons, along the inside of a corkscrew while the trains of the roller coaster go round one, and between the spokes of the big wheel. Two forks: the ghost train, with its spiders and axes, or the tunnel of love; the big top, with hoops of fire, or the inside of a pinball machine, where the bumpers kick but do not hurt. Between them round the carousel among the horses, and at the end under a pirate ship and out over a lake with fountains and fireworks. Ten tickets win a prize, and a prize mends a hit. | Curtiss JN-4 Jenny | reaching the gate on the lake, then tickets |

These levels work differently from everything else: elsewhere the land scrolls towards an aircraft that moves
up, down and sideways, while here the land stays put and the aircraft flies through it. `src/inside.ts` has what they
share: the flying, the camera, the map, hits and medals. `src/scenery/route.ts` is the way through, with its forks. A new
one needs a shape, a look and a few rules, and belongs in `REAL_3D` in `src/strange.ts`.

The Giant Titanic and The Giant Mall are both buildings, and share how those work. In `src/scenery/rooms.ts` a building
is a list of rooms, the things that stand in them and the things that move. Walls are drawn and run into from the same
list, and a door is simply where two rooms overlap. `src/scenery/built.ts` turns that into what is on the screen, and
`src/scenery/surfaces.ts` has the materials, from oak panels to neon.

For The Hollow Mountain, `src/scenery/hollow.ts` describes
the canyons and caves as one field of numbers, below zero in the air and above it in the rock. The rock on the screen is
cut from that field, a few blocks a frame, and the aircraft is checked against the same field, so what you see is what
you hit. To change the route, edit the points in `WAYS`. `src/scenery/cavern.ts` makes the rock, stalactites, crystals,
water and light, and `src/cavern.ts` has the rules.

For The Giant Titanic, `src/scenery/liner.ts` has the rooms (`ROOMS`), the way through them (`WAYS`) and everything that
stands or moves in them, all in the ship's own measure; the whole ship is then tilted, while the sea stays level.
`src/scenery/aboard.ts` is how it all looks, and `src/titanic.ts` has the rules. Scotland Road, the motor car in the hold and a fourth funnel that
served mostly for air are real. The ballroom is not, nor is an aircraft aboard, and here everybody is safe in the boats:
about 1,500 people lost their lives with the real ship on 15 April 1912.

For The Giant Mall, `src/scenery/mall.ts` has the rooms, the way and the furniture, `src/scenery/shops.ts` the shops,
`src/scenery/stores.ts` the look, and `src/mall.ts` the rules and the closing time. To add a shop, add a line to `SHOPS`
with its name, its colors and what it sells: the sign and the goods behind the window follow from that. All the shop
names are made up.

For The Giant's Farm, `src/scenery/farm.ts` has the way, the barns (`BARNS`, `ROOMS`) and where every animal stands,
`src/scenery/acres.ts` the look, from hides and feathers to grass and corn, and `src/farm.ts` the rules. The animals have
no model files: `src/scenery/beasts.ts` describes each one as rods and eggs that melt into one another, in metres as in life,
and `src/scenery/flesh.ts` cuts the surface from that, a little in every frame. The aircraft is checked against the same
shape, so one can fly between the legs of a cow. To add an animal to the herd, add a `put` line in `farm.ts`.

For Through the Sun, `src/scenery/furnace.ts` has the way and everything that burns or flies about, `src/scenery/blaze.ts`
the look, and `src/sun.ts` the rules (`HEAT` is how fast it gets hot in each place, `ICE` what a crystal takes away). All
that stands or moves keeps clear of a safe line through the level, except for the rocks and jets marked `cross`: those have
to be evaded.

For The Great River, `src/scenery/valley.ts` has the course of the river, the land worked out from it, and all that
stands or falls in the way, `src/scenery/wilds.ts` has the water, the rock and the woods, and `src/river.ts` has the rules.

What the river and the mountain have in common is in `src/scenery/country.ts` (a course, and the land worked out from it, caves
included), `src/scenery/outside.ts` (how land is built and shown while one flies) and `src/scenery/greens.ts` (trees and brush).
For The White Mountain, `src/scenery/summit.ts` has its shape and all that rolls, slides and falls, `src/scenery/frost.ts` the
snow and the ice, `src/scenery/bears.ts` the bears, and `src/peak.ts` has the rules.

For The Great Clock, `src/scenery/clock.ts` has the halls and the works: each wheel's teeth follow from its size, and wheels
that mesh turn at the rates their teeth call for. `src/scenery/works.ts` has the brass, the blue steel, the dials and the town
at night, and `src/clockwork.ts` the rules: the time to twelve, the bell, the steam and the tunes.

For Dinosaur Valley, `src/scenery/jungle.ts` has the shape of the valley and who lives where, `src/scenery/saurians.ts` the
eight breeds, each a body with parts that turn about their joints, `src/scenery/primeval.ts` the ground, the lava, the ash and
the bones, and `src/dinosaurs.ts` the rules. Caves are in `src/scenery/caves.ts`, for the mountain and the volcano alike. The
animals are three to eight times their real size, and some of them never met: millions of years lay between the stegosaurs
and the tyrannosaurs.

For The Midnight Fair, `src/scenery/fair.ts` has every ride, and the track of the roller coaster with the speed that its height gives
the trains, `src/scenery/fairground.ts` the cloth, the neon, the lights that run and the fireworks, and `src/midnight.ts` the rules and
the tunes.

**World Against the Martians:** the tab after Real 3D. The same free flying, but in the open and with guns: no way through to follow, a
whole city to fight over, and one goes where one is needed. Open from the start, with a lent aircraft and seven lives.

| Level | What it is | Aircraft | Medals |
| --- | --- | --- | --- |
| Martians over London | In the book by H. G. Wells, of 1898, nobody had anything that could fly. Now it is 1917, and somebody has. Five acts at dusk over the Thames: cylinders fall and tripods climb out of them; flying machines come in over the barrage balloons; HMS Thunder Child steams up through Tower Bridge and needs cover; smoke throwers fill the streets with black smoke; and at last the Queen rises out of the river, on five legs and as high as a cathedral. Shoot out her five lungs, then get underneath and shoot her heart. | S.E.5a | any win, then how much of London is left |
| Martians over New York | The night before Halloween, 1938, when Orson Welles put the Martians on the wireless. This time it is not a play. From the harbour past Liberty and between the towers: tripods in Central Park, flying machines over Broadway, the Normandie leaving with four thousand children aboard and no guns, black smoke on Wall Street, and a spider with eight legs that walks out of the East River and climbs the Empire State Building. Shoot the five boilers on its back, then the heart at its tail. | P-26 Peashooter | any win, then how much of New York is left |
| Martians over San Francisco | December 1942, with fog in the Golden Gate and something walking through the water under it. The cruiser San Francisco is on her way home and needs cover, and the Kraken takes hold of the bridge. Shoot the bulbs on its six arms before it pulls the bridge down; the arms it has left over are for whoever flies. Then the eye. | P-38 Lightning | any win, then how much of San Francisco is left |
| Martians over Chicago | The winter of 1943: ice on the lake, snow on the roofs, trains going round the Loop. USS Wolverine, a paddle steamer with a flight deck on which the Navy really trained its pilots, has to get through. Then a great wheel in the clouds lets down a tornado that pulls at the aircraft and tears up the streets. Shoot the six engines that fly round it, then the heart under the wheel. | Wildcat | any win, then how much of Chicago is left |
| Martians over Washington | July 1952, on a clear day, when the radar at National Airport followed objects over the capital that nobody could explain. Saucers first, then tripods on the Mall, then the President's aircraft takes off and wants company. Last comes the mothership, three hundred metres across, which goes from one great building to the next and burns straight down. Shoot the eight generators under its rim, then fly under it and shoot the reactor. | F-86 Sabre | any win, then how much of Washington is left |
| Martians over Mexico City | 1956, in the evening: in over the canals of Xochimilco, with the Torre Latinoamericana just finished and Popocatépetl awake. The night train has to reach its station, the volcano throws rocks, and under the Zócalo lies a feathered serpent of metal, two hundred metres long. Put out the seven suns on its back, then shoot into its open jaws when it comes for you. | P-47 Thunderbolt | any win, then how much of Mexico City is left |

| Key | What it does |
| --- | --- |
| Arrows | Turn, climb and dive |
| Space | The guns. They get hot, and stop if they get too hot |
| X | A rocket, which finds its own way to what the sights are on. Eight at most, and they come back one by one |
| B | Brake, for a tight turn |
| Shift | Full speed |

Brackets show what there is to shoot at and how far off it is, a small ring where to aim at something that moves, and arrows
what is out of sight. A tripod gathers itself for a moment before it fires its heat-ray, which is the time to turn away. Burning
landmarks cost the city, and at nothing it is lost. A gasholder takes everything near it along. Crates on parachutes mend a hit and
fill the rockets, and one hit is mended after every act.

`src/hunter.ts` has what such a level needs whatever it is about: guns, heat, rockets, the sights, the radar, fire and
explosions. `src/flyer.ts` is the flying that it shares with Real 3D. `src/war.ts` is the battle that
all the cities have in common: cylinders, tripods, flying machines, rays, smoke, friends and crates, and `src/ally.ts` whoever has to be
covered. Each city is a `Plan` with its acts, its weather and its last enemy: `src/martians.ts` (London), `src/newyork.ts`,
`src/frisco.ts`, `src/chicago.ts`, `src/washington.ts` and `src/mexico.ts`. The last enemies are in `src/queen.ts`, `src/spider.ts`,
`src/kraken.ts`, `src/twister.ts`, `src/mothership.ts` and `src/serpent.ts`.

The cities themselves are in `src/scenery/` under the same names (London's in `london.ts`), on top of `city.ts`, which has coasts, hills,
streets, bridges and what one can fly into. `blocks.ts` has the houses, `vessels.ts` the ships, the train and the airliner, `fog.ts` the fog,
`martian.ts` the machines and how they walk, `mason.ts` walls, windows, snow and how they burn, and `sparks.ts` smoke, fire, tracers and
rays. A new city extends `Coast`, gets a `Plan`, and belongs in `SHOOTERS` in `src/strange.ts`.

No city is to scale: the sights stand closer together than they do. The Crystal Palace has been moved a long way, and so has the Pyramid
of the Sun, which is at Teotihuacan. Popocatépetl is nearer and on the wrong side of town, and the tower of the National Cathedral in
Washington was not finished until 1964.

Andes Mail takes liberties: the line's pilots crossed in Potez 25s, and the
night, the bonfires and the Breguet are the game's own. Whiteout was inspired by the flight that fetched a sick doctor
from the South Pole in April 2001, but the flares, whales and camp are invented; so are the course and rivals of the
Pylon Race, and the P-40s of 7 December 1941 flew from an airfield, not towards a carrier.

**Blue Skies:** the peaceful campaign, with no enemies, no guns and no bombs. Five small campaigns of three
flights each. The first flight of each is open from the start, and any medal opens the next. The
aircraft are lent, fuel does not run out, and only a crash can cost you one.

| Campaign | What you do | Aircraft |
| --- | --- | --- |
| Supply Run | Drop crates on the canvas crosses with X: villages in the country, hospital roofs in the city, ships and islands at sea | An-2, Twin Otter, Catalina |
| Sky Rings | Fly through giant rings: a gentle line, a corkscrew, then a wild one at dusk | Tiger Moth, Pitts Special, Hawk |
| Red and Blue | A slalom between giant poles: left of the red ones, right of the blue ones, inside the flag | Bonanza, Macchi M.C.72, Gee Bee |
| Fire Watch | Put out forest fires with X, three loads to a tank, and skim a lake to fill up again | Beaver, Catalina, CL-415 |
| Display Team | Hold your place in the formation, with smoke on while you are in it | Stearman, Gladiator, Hawk |

A cross, ring or pole marker turns green when you are on line. Every flight has a bronze, a silver and a
gold mark, and the best medal and score of each are kept. A course is the same every time, and is laid out to suit
how fast its aircraft can turn and climb. `src/peace.ts` holds the flights and runs them, and
`src/scenery/peace.ts` builds the rings, poles, roofs, ships, islands, fires and city streets.

**Daily challenge:** one aircraft, sky, boss and list of objectives a day, the same for everyone,
changing at midnight UTC. You have four minutes. Scores go on the day's own board: yours on this
device, and everybody's when the shared leaderboard is online.

**Jobs:** instead of targets to destroy, the civil aircraft (with the C-130, the C-17, the C-5 and the two passenger-carrying prototypes) get work to do, one job after
another. Seven record breakers have one of their own between fights:

- **Supplies:** drop crates with X on the canvas crosses. A cross turns green when a crate let go now would land on it.
- **Storm mail:** land to collect the mail, carry it 2.7 km through gusts and lightning, and land again within 100 seconds.
- **Rescues** (Beaver, Clipper, CL-415, Ca.60 and Spruce Goose, and the Catalina, Sunderland, S.6B and VVA-14 between fights): land on the water near an orange raft and wait while the crew paddles over.
- **Sea crossings:** Calais to Dover (Blériot, 37 km), Sangatte to Dover (Antoinette, 35 km), Fréjus to Bizerte (Morane-Saulnier, 780 km), Newfoundland to Ireland (Vimy, 3,040 km), New York to Paris (Spirit of St. Louis, 5,800 km), Hawaii to Fiji (Southern Cross, 5,077 km), Newfoundland to Northern Ireland (Vega, 3,230 km), Folkestone to Cap Gris-Nez (Gossamer Albatross, 36 km), Mexico City to New York (Conquistador del Cielo, 3,375 km), Casablanca to Los Angeles (Comanche, 12,340 km), Nagoya to Hawaii (Solar Impulse 2, 7,212 km) or right round the world (Voyager, 40,212 km), shortened to a few minutes of open sea at most. The top of the screen counts down the real distance. Land on the airfield on the far side; the next crossing is the way back.

**Battle damage:** the first hit leaves you trailing smoke, the next takes off a wingtip, and
when one more would finish you the engine burns and fuel leaks faster. Every landing repairs one hit.

**Winter and Christmas:** snow lies on the fields from 1 December to 20 March, and from 1 to 25
December Santa flies past now and then, staying beside you for about 45 seconds. Keep him company
for a present; shoot him and you are on the naughty list. Add `?snow=1` to the address to see both
at any time of year, or `?snow=0` to turn both off.

**High scores:** arcade-style 3-letter initials feed a **shared global leaderboard**
(Supabase, read/insert-only via row-level security), with a local top-10 fallback
when offline. The HUD shows your all-time personal best.

**Enemies of your own time:** WWI and civil aircraft meet biplanes, triplanes and
monoplanes. After that the enemy matches your aircraft, as lone fighters, bomber escorts, parked
aircraft and red-and-black aces:

| You fly | You meet | Their heavy bomber |
|---------|----------|--------------------|
| Types that fought over Europe (Swordfish, Spitfire, Hurricane, Il-2, Yak-3, Beaufighter, Hawker Typhoon, P-47, P-51, P-39, Meteor, Sunderland, Wellington, Lysander, Defiant, Blenheim, La-5, La-7, Yak-9, MiG-3, Pe-2, Po-2, P.11, D.520, B-26, A-26, B-24, Tempest, Halifax, Lancaster…) | Bf 109 (140 pts) | He 111 |
| Pacific types (P-40, Wildcat, Corsair, Hellcat, B-29, Avenger, Dauntless, Catalina, B-25…) | Zero (130 pts) | generic |
| Bf 109, Fw 190, Stuka, He 111, Ju 88, Zero, Me 262, Me 163, Ho 229, Bf 110, Storch, C.202, Do 17, Do 335, G4M, CR.42, SM.79, Ki-43, Ki-61, Ar 234, He 162, Condor, Me 323 | Corsair (140 pts) | B-17 |
| F-86 Sabre, Hawker Hunter, A-4 Skyhawk, Vampire, Skyraider, P-80 | MiG-15 (160 pts) | generic |
| MiG-15 | F-86 Sabre (160 pts) | B-17 |
| Jets of the 1960s, the F-104, F-105, F-111, Lightning, Viggen, Vulcan, X-15 and AC-130 | MiG-21 (180 pts) | generic |
| MiG-17, MiG-21, MiG-23, Tu-95 | F-4 Phantom (180 pts) | B-52 |
| Jets from the F-14 on | Su-27 (200 pts) | generic |
| Su-27, MiG-29, MiG-25, Su-57, Su-25, Tu-160, J-20 | F-15 Eagle (200 pts) | B-52 |

Early enemy air traffic is mixed too: biplanes (100 pts), fast monoplanes (120 pts),
tough triplanes (150 pts), and, in every era, huge slow **zeppelins** (300 pts, 7 hits) that lob
flak from their gondolas and go up in a chain of fireballs.

Fly your biplane over scrolling low-poly farmland. Bomb buildings and AA guns,
dogfight enemy planes at matching altitude, and manage your fuel — line up with a
runway and **dive to touch down**: the plane rolls out, refuels, and takes off again
automatically. Touch down early on the runway for a longer rollout and a fuller tank.

| Control | Action |
|---------|--------|
| ← → | Steer left / right |
| ↑ ↓ | Climb / dive (altitude) |
| SPACE | Machine guns (they overheat — watch the GUNS bar; three times slower against a boss); hold to circle a target in the AC-130 |
| B | Drop bombs (hold to walk a stick of bombs across a target) |
| X | Special weapon, on aircraft that have one; drops supplies from civil aircraft (✨ button on touch screens) |
| Z | Zoom in on your plane for 3 seconds (you keep flying) |
| M | Mute sound effects |
| N | Mute music |
| F | Fullscreen |

On phones and tablets a **virtual joystick** (left) and fire/bomb/zoom buttons (right)
appear automatically — drag the stick to steer and climb/dive.

**Mechanics carried over from the original:**

- **Altitude matters** — your real cast shadow shows your height; you can only hit
  enemies near your altitude, and bombs dropped from low altitude land more accurately.
- **Fuel management** — fuel drains constantly; running dry forces you into a descent
  (a runway underneath can still save you).
- **Landing** — a real touchdown-rollout-takeoff sequence on runways; the world slows
  while you're on the ground and the camera banks with your turns in flight.
- **Damage states** — a direct bomb hit flattens a target; a near miss leaves it
  charred, smoking, and out of action. Wreckage stays on the map instead of vanishing.
- **Room to roam** — fly up to 200 m either side of the middle. The camera follows, runways
  and enemies turn up wherever you are, and more targets are scattered across the country.
- **Living landscape** — the world drifts between biome regions as you fly:
  hedged farmland with crop rows and hay bales, dense forest, flower meadows, cactus
  steppe with stepped mesas, snowy alpine valleys, and a sandy coast. Regions blend into
  each other, hills rise on both sides, and lakes, canyons, villages, windmills, and
  castles punctuate the terrain.
- **Sky and light** — distant mountains, painted clouds and drifting cloud shadows; the
  sun sets ahead of you, then the moon, stars and lit windows come out.
- **Jet engines** — every jet has its own turbine whine and roar, with afterburner
  crackle at high power on the types that had one.
- **Rivers & roads** — long meandering rivers and country roads arrive from the
  distance, wander across the corridor and off to the sides (and back). Rivers
  carry bombable bridges and barges; roads carry truck convoys driving both
  directions, keeping to their side of the road.
- **Limited ordnance** — you carry 30 bombs; the ground crew rearms you during a
  landing rollout alongside refueling.
- **Solid structures** — flying into a building, factory, tank, depot, or ship is
  an instant crash. Bridge decks are solid too, but you can fly *under* them.
- **Overtakers** — a minute into the sortie, some enemy planes come from *behind*,
  blow past you, then swing around and attack head-on.
- **Ground contact** — touching the ground away from a runway is a crash, except in the Harrier
  (open ground) and the Catalina and Beaver (water).

**More to fight:** trains on winding railways (kill the locomotive to stop the
whole train), tethered observation balloons, named enemy aces with kill
announcements, bomber formations with fighter escorts, enemy airfields (hangars,
control tower, parked planes, a searchlit guard gun), and — on the coast —
warships and lighthouses.

**Sortie objectives & achievements:** every flight gets a target ("destroy 3
tanks") worth bonus points, with a fresh one after each completion. One-time
achievements (fly under a bridge, run the canyon low, dead-stick landing, down
an ace...) award career XP.

**Day & night:** a five-minute cycle from bright day through orange dusk into
night — when AA searchlights sweep the sky, lock onto you, and shoot faster.

**Photo mode:** press P in flight to freeze the world and orbit the camera
(arrows orbit, W/S zoom).

## Game size or true size

A second switch in the hangar sets how big the aircraft are in flight. It is remembered.

- **Game size** (as always): every aircraft comes out about as large as the next, so each is easy to see and fair to fly.
- **True size:** one unit is one metre for every aeroplane, yours and the enemy's. A Boeing 747 is six times as wide as
  the fighters around it, and the camera moves further back for the big ones. Fighters flick over or under a large
  aircraft at the last moment. Its real wings and fuselage count in a collision, but bullets only count in the middle of the
  fuselage, so that a jumbo is not shot down much sooner than usual. Balloons, airships, buildings and the giant bosses stay as they are.

The rules are in `src/truesize.ts`. Each model carries its own scale (`userData.metre`), so a new aircraft needs nothing extra.

## Aircraft models

A switch at the top right of the hangar gives three looks for every aircraft
(yours and the enemy's). The choice is remembered between sessions.

| Style | What you get |
|-------|--------------|
| **Classic** | Low-poly models in flat colours, laid out from the same dimensions as their detailed versions. |
| **Detailed** | Airframes lofted from real cross-sections and airfoil profiles: rounded fuselages, elliptical / tapered / rounded-tip wings with dihedral and sweep, proper fins and rudders, radial engines with visible cylinders, spinners, exposed inline cylinder heads and exhaust stacks, framed or bubble canopies with a pilot inside, V-strut undercarriages, spats, interplane and cabane struts with rigging wires. Skins are painted procedurally: doped-fabric rib tapes or panel lines, and period-correct roundels, crosses, stars, fin flashes and rudder stripes. |
| **Photoreal** | The same airframes in their historical liveries: PC10 over clear-doped linen on the Camel and Bristol, *Black Maria*'s black cowl on the Sopwith Triplane, Fokker streaked dope on the Dr.I, printed lozenge wings on a blue and red D.VII, varnished plywood on the Albatros, French five-colour camouflage on the SPAD, Army blue and yellow on the P-26, RAF Dark Earth / Dark Green with Sky undersides, with squadron codes on the Spitfire and Gladiator, Luftwaffe splinter with mottled flanks and a yellow nose on the Bf 109, late-war greens on the Me 262, two greys on the Ho 229, the Flying Tigers' shark mouth on the P-40, olive drab over neutral grey on the P-38, bare metal with invasion stripes on the Mustang, Navy tri-colour on the Avenger, Soviet green over blue on the I-16. Over that: sun-faded mottle, panel lines and rivet rows baked into normal maps, exhaust staining, chipped leading edges, roughness/metalness maps and sky reflections on canopies and bare metal. Heavier on the GPU; skins are built once and cached. |

**No pauses in flight.** `src/warm.ts` builds and draws one of everything while the menu is up,
because a graphics card can hold the game up for 50 to 400 ms the first time it meets a new kind of
surface. When you add a new object or effect, add it to the list there.

**Scratch-built aircraft.** All 317 aircraft have their own hand-modelled airframe
(`src/aircraft/scratch/`), used by every style. They are laid out in metres from
the real types' dimensions, still entirely in code with no asset files:

- **Wright Flyer** — two drooping wings, elevators in front, two pushing propellers on chains, the
  pilot lying beside the engine. Its wingtips warp in a turn.
- **Blériot XI** — open lattice tail, wing-warping wires over a pylon, fan-shaped Anzani engine.
- **Fokker E.III** — shoulder wing braced from a pylon and a lower frame, horseshoe
  cowl in engine-turned aluminium, all-moving comma rudder and tailplane, 1915-style
  iron crosses. It has no ailerons, so the wings visibly *warp* in a turn, as the
  real one's did.
- **Sopwith F.1 Camel** — flat top wing over a dihedralled lower wing, gun hump with
  twin Vickers, ply cockpit panels, PC10 over clear-doped linen, ailerons on both wings.
- **Fokker Dr.I** — three thick wings tied by one broad strut a side, open-bottomed cowl
  with its two cooling holes, aerofoil axle fairing, finless comma rudder, streaked
  olive dope with red cowl, struts and wheels.
- **Albatros D.III** — moulded ply fuselage behind a big spinner, exposed Mercedes six
  with its exhaust manifold, V struts to a narrow lower wing, radiator in the top wing.
- **SPAD S.XIII** — round shuttered radiator, cylinder-bank fairings, long flank
  exhausts, extra mid-bay struts, French multi-colour camouflage.
- **Sopwith Triplane** — three narrow wings on single full-height struts, ailerons on all three.
- **Bristol F.2B** — fuselage slung between the wings, gunner facing aft with a ring-mounted Lewis.
- **Fokker D.VII** — car-type radiator, N struts and no bracing wires, lozenge fabric.
- **Boeing P-26** — wire-braced low wing, spatted wheels, open ring cowl.
- **Gloster Gladiator** — enclosed cockpit on a biplane, cantilever sprung legs.
- **Polikarpov I-16** — barrel body, shuttered cowl, enormous wing fillets.
- **Spitfire Mk I** — true elliptical wing, one radiator to starboard, patched gun ports.
- **Bf 109 E** — square-framed canopy, strut-braced tailplane, twin wing radiators.
- **P-40B** — deep chin, shark mouth, gear fairings under the wing.
- **P-51D** — bubble canopy, belly scoop, dorsal fin, D-Day stripes.
- **P-38** — twin turbocharged booms, nose guns, single tailplane with oval fins.
- **TBF Avenger** — torpedo-bay belly, long greenhouse, ball turret.
- **A6M2 Zero** — small black cowl, long rounded wings, many-framed greenhouse, red discs on pale lacquer.
- **F4U-1D Corsair** — inverted gull wing, long nose, 4 m propeller, rockets, glossy sea blue.
- **B-17G Flying Fortress** — four engines, plexiglass nose, chin, top, ball and tail turrets,
  sweeping dorsal fin, bare metal with red bands and a Triangle L.
- **Me 262** — triangular shark-nosed fuselage, swept wing, underslung jets.
- **Ho 229** — all wing, with buried jets, a bat tail and tip drag-rudder slots.
- **Piper J-3 Cub** — yellow fabric and a black lightning bolt, cylinders in the breeze, two seats in line.
- **Cessna 172 Skyhawk** — strutted high wing, glazed cabin for four, swept fin, wheel spats.
- **Piper Cherokee** — stubby untapered low wing, one-piece moving tailplane.
- **Beechcraft Bonanza** — V-tail, tapered wing, retracting wheels.
- **DHC-2 Beaver** — radial engine, plank wing, amphibious floats.
- **Cessna 208 Caravan** — long turboprop nose, freight pannier, island-airline colours.
- **Beechcraft King Air 200** — two turboprops, T-tail, cabin windows.
- **Piper Aerostar** — needle nose, thin straight wing through the middle of the body, swept tail, white and pine green.
- **Learjet 35** — tip tanks, engines on the tail, T-tail.
- **Grumman AA-1** — sliding canopy, two seats side by side, castering nosewheel, white and
  orange paint with checkered tips.
- **Ju 87B Stuka** — cranked wing with flaps hung behind it, trousered legs with siren airscrews, yellow nose.
- **He 111H** — stepless glasshouse nose, dorsal and belly gunners, broad tapered wing.
- **P-47D Thunderbolt** — deep oval cowl in black and white checks, elliptical wings, eight guns.
- **Mosquito FB VI** — two seats side by side, two Merlins, four cannon and four guns in the nose, invasion stripes.
- **Lancaster B.I** — four Merlins, three turrets, oval twin fins, a Grand Slam slung in the open bomb bay.
- **PBY-5A Catalina** — boat hull under a pylon-mounted wing, waist blisters, tip floats, pre-war silver and chrome yellow.
- **F-86F Sabre** — lipped nose intake, swept wings and tail, six gun ports, yellow Korea bands.
- **MiG-15bis** — barrel body, split intake, wing fences, tailplane high on a huge fin.
- **F-4J Phantom II** — upturned wingtips, downturned tailplane, two crew, splitter-plate intakes, red and black tail.
- **MiG-21bis** — inlet cone, fat spine, small delta wing, brake-chute can under the fin.
- **AV-8B Harrier II** — half-round intakes with blow-in doors, drooping wing with outriggers, four
  nozzles that swing down to hover.
- **Su-27 Flanker** — drooping nose, engines in separate tunnels, long tail sting, splinter blues.
- **F-22A Raptor** — chined body, clipped-diamond wings and tailplanes, canted fins, flat nozzles.
- **AC-130H Spectre** — Hercules freighter with four guns in the port side, sensor ball, four-bladed propellers.
- **A-10C Warthog** — seven-barrelled cannon under a shark mouth, straight cranked wings hung with
  stores, engines high on the rear fuselage, twin fins.
- **F-14A Tomcat** — wings spread, fixed gloves, two crew, Phoenix missiles between the
  engines, black fins with skull and crossbones.
- **F-15C Eagle** — raked box intakes, upright twin fins on tail booms, snag-toothed tailplane.
- **F-16C Fighting Falcon** — frameless bubble canopy, chin intake, blended strakes, wingtip missiles.
- **F/A-18C Hornet** — curved leading-edge extensions, canted fins set ahead of the tailplane.
- **F-117A Nighthawk** — flat facets throughout, gold-tinted panes, grilled intakes, slot
  exhausts and a butterfly tail.
- **SR-71A Blackbird** — chines running from nose to delta wing, spiked inlets in mid-wing
  nacelles, inward-leaning all-moving fins, long afterburner plumes.
- **B-52H Stratofortress** — eight engines in four twin pods, drop tanks, chin turrets, tall
  fin with a gold band, and four-legged gear with wing outriggers.
- **Spirit of St. Louis** — no front window, a periscope, engine-turned cowl, N-X-211 on the wing.
- **Hawker Hurricane** — humped back, thick wing, eight guns, belly radiator, fabric ribs behind the cockpit.
- **Il-2M Sturmovik** — armoured nose, rear gunner, wheels in pods, rockets under a wooden wing.
- **Douglas DC-3** — swept leading edges, a row of cabin windows, polished metal in the game's own airline colours.
- **Bell X-1** — an orange bullet with four rocket chambers.
- **Mirage III** — delta wing, intake half-cones, blue, white and red rudder, two drop tanks and two missiles.
- **F-35B** — canted fins, lift-fan door, tail pipe that swings down to hover.
- **Concorde** — curved ogee wing, needle nose, four engines in two boxes.
- **B-2A Spirit** — saw-toothed flying wing, wraparound cabin windows, engines breathing and
  exhausting over the top.
- **Nieuport 17** — narrow lower wing on V struts, silver dope, a black heart on the side.
- **Fairey Swordfish** — three open cockpits, a forest of struts and wires, torpedo slung underneath.
- **Junkers Ju 52** — corrugated skin, three engines, flaps hung behind the wing.
- **Gee Bee R-1** — barrel body wider than its engine, cockpit against the fin, red and white scallops.
- **Fw 190A** — tight cowl with its cooling fan, black exhaust panels, yellow rudder and chin.
- **B-25J Mitchell** — solid nose with eight guns and a shark mouth, twin fins, wing level outboard of the engines.
- **Avro Vulcan B.2** — kinked delta, letterbox intakes in the wing roots, grey and green camouflage.
- **X-15** — black rocket with side tunnels, wedge fins above and below, one long flame.
- **Boeing 747** — upper-deck hump, four fans on pylons, the game's own airline colours.
- **Eurofighter Typhoon** — foreplanes ahead of a delta wing, chin intake, missiles under wing and body.
- **Santos-Dumont Demoiselle** — bamboo frame, silk wing, the pilot in his hat slung between the wheels.
- **S.E.5a** — car radiator on the nose, long exhausts, a Lewis gun on its rail above the wing.
- **Gotha G.IV** — two pusher engines on struts, three open cockpits, the gunner's tunnel under the tail.
- **Supermarine S.6B** — long floats, radiators for skin, blue and silver, race number 1.
- **Lockheed Vega** — wooden cigar with a strutless wing and spats, in Amelia Earhart's red and gold.
- **SBD Dauntless** — long greenhouse, perforated dive brakes, a bomb on its swinging cradle.
- **Me 163B Komet** — tailless swept wing, landing skid, a windmill on the nose; its wheels show only near the ground.
- **F-104 Starfighter** — bare-metal tube, tiny drooped wings with tip tanks, tailplane on top of the fin.
- **Saab 37 Viggen** — foreplanes, kinked delta, tandem wheels, four-colour splinter camouflage.
- **Lockheed Super Constellation** — dolphin body, three fins, tip tanks, four eighteen-cylinder radials.
- **Ford Trimotor** — corrugated skin, three bare radials, wheels hung below the outer two.
- **DH.89 Dragon Rapide** — pointed biplane wings, a glazed nose, wheels in trousers, green and silver.
- **Boeing 314 Clipper** — two-deck boat hull with stub wings to float on, three fins, orange upper wings.
- **Antonov An-2** — biplane with one wide strut a side, four-bladed propeller, bulging cockpit windows.
- **De Havilland Comet 4** — smooth nose, four jets buried in the wing roots, fuel pods on the leading edges.
- **Boeing 707** — four fans on pylons, bare metal and red stripes, the aerial pointing forward from the fin.
- **DHC-6 Twin Otter** — long nose, braced high wing, two turboprops, red and yellow for the snow.
- **Cirrus SR22** — smooth composite shape, wheels in spats, turned-up wingtips.
- **Canadair CL-415** — boat hull, engines on top of the wing, tip floats, extra fins on the tailplane, yellow and red.
- **Airbus A380** — two rows of windows, wingtip fences, rows of wheels under the belly.
- **Antonov An-225** — high wing that slopes down, six fans on pylons, a fin at each end of the tailplane, blue and yellow.
- **Stipa-Caproni** — a barrel for a body, with the engine and propeller inside it and two open cockpits on top.
- **Caproni Ca.60** — nine linen wings in three stacks, eight engines, a houseboat hull with picture windows.
- **V-173** — nearly round wing, two huge propellers, stalky wheels, yellow on top.
- **BV 141** — engine and tail on one side, glass cabin on the other, half a tailplane.
- **Kalinin K-7** — thick elliptical wing with windows in it, seven engines, gun pods round the wheels.
- **XP-55 Ascender** — propeller at the tail, elevator on the nose, fins out on swept wings.
- **Avrocar** — saucer with a grilled fan in the middle, two bubbles and a ring of outlets.
- **AD-1** — one straight wing on a pivot, right tip forward.
- **XF-85 Goblin** — an egg with folding wings, a hook on its nose and seven little fins.
- **Coléoptère** — a ring for a wing, red lip and red fins, four castors.
- **XFY Pogo** — delta wing, tall fins above and below, two propellers on one axis, castors at the tips.
- **H-4 Spruce Goose** — silver boat hull, eight radial engines, a tail as tall as a house.
- **X-3 Stiletto** — needle nose and tiny razor wings.
- **HL-10** — flat belly, three fins, no wings, four-barrelled rocket.
- **XF-84H Thunderscreech** — wide, square-tipped blades, T-tail, an extra fin behind the cockpit.
- **YB-49** — bare metal flying wing with eight jets and four small fins.
- **VVA-14** — three hulls joined by a slab of wing, two engines on its back.
- **Tacit Blue** — a smooth box with a sharp edge all round, V-tail, one intake in the roof.
- **X-29** — wings swept forward, canards in front, strakes behind.
- **XB-70 Valkyrie** — long white neck, canard, delta wing with drooped tips, six engines in one box.
- **Boeing 737** — engines flattened underneath, kinked fin, wingtips that curl up, two blues.
- **Airbus A320** — blunt nose, round engines, arrow-shaped fences on the wingtips, a sun on the tail.
- **Boeing 787** — wings that bow upward to long raked tips, saw-toothed cowlings, dark green belly.
- **B-29 Superfortress** — round glass nose, long thin wings, four-bladed propellers, four turrets with nobody in them.
- **F6F Hellcat** — deep hump-backed body, wings flat in the middle and raised outboard, three-tone blue.
- **B-24 Liberator** — slab-sided, thin high wing, two oval fins, turrets at both ends.
- **MiG-29** — broad root extensions with louvres in them, canted twin fins, grey and green.
- **C-130 Hercules** — black nose, wheels in bulges, tanks between the engines, brown and green camouflage.
- **U-2 Dragon Lady** — black, enormous wings with sensor pods, wheels in a line, props under the wings on landing.
- **B-1B Lancer** — body blended into the wing, four engines in pairs, small vanes at the nose.
- **Junkers Ju 88** — nose of small flat panes, round engine cowls as far forward as the crew, gondola to one side.
- **F4F Wildcat** — a barrel with square wings through the middle, wheels folded flat into the sides of the nose.
- **Hawker Typhoon** — huge chin radiator, four long cannon, eight rockets, invasion stripes.
- **A-4 Skyhawk** — small cropped delta, humped back, crooked refuelling probe, grey over white.
- **English Electric Lightning** — one engine above the other, fuel tanks on top of the wings, red spine and fin.
- **MiG-25** — square intakes, high wing, two fins, four big missiles; it wears Belenko's red 31.
- **Tu-95 Bear** — bare metal, swept wings, four pairs of propellers one behind the other.
- **Rafale** — delta wing with foreplanes above it, rounded intakes, fixed refuelling probe, tricolour rudder.
- **Tiger Moth** — red and silver, swept-back biplane wings, two open seats, petrol tank in the upper wing.
- **Boeing 777** — very long and round, two giant engines, six wheels a side, dark tail with golden dunes.
- **Yak-3** — tiny and slim, two greys with a white lightning flash, spinner in the French colours.
- **Bristol Beaufighter** — two huge round engines ahead of a stub nose, tailplanes tilted up, eight rockets.
- **Hawker Hunter** — gloss black, intakes in the wing roots, a sawtooth in the wing, two bulges under the nose.
- **MiG-17** — sharply swept wings with three fences each, open nose, a high tailplane, jungle camouflage.
- **F-105 Thunderchief** — intakes that point forward, long thin nose, six bombs in a bunch, camouflage.
- **F-111 Aardvark** — long flat nose with two seats side by side, wings spread, black belly, four laser-guided bombs.
- **Panavia Tornado** — enormous fin, square intakes, desert pink with a shark's mouth.
- **C-17 Globemaster III** — fat body, high wing with winglets, T-tail, wheels in long bulges.
- **Boeing 727** — three engines at the back, T-tail, red band and a gold line.
- **Douglas DC-10** — the third engine through the fin, a middle leg, stripes in mustard, orange and brown.
- **Etrich Taube** — see-through wings shaped like a seed, a fan of a tail, and a web of wires.
- **Deperdussin Monocoque** — a smooth wooden cigar with a huge round spinner.
- **Curtiss Jenny** — a flying circus, with somebody waving from the upper wing.
- **Hawker Fury** — silver, with a long polished nose and black and white checks.
- **Boeing Stearman** — blue and yellow, striped rudder, a bare round engine.
- **T-6 Texan** — Navy yellow, a long greenhouse of a canopy.
- **Fieseler Storch** — long stork's legs, slats, and a cabin that is nearly all glass.
- **Gloster Meteor** — two fat jets set in the wings, tailplane half way up the fin.
- **Pitts Special** — tiny, with a red and white sunburst.
- **Beechcraft Staggerwing** — deep red, the lower wing ahead of the upper one.
- **Vickers Vimy** — a big open bomber with two tails and four wheels under its middle.
- **Southern Cross** — blue and silver, three engines, one thick wooden wing.
- **DH.88 Comet** — slim and red, two seats far back, long pointed engines.
- **Macchi M.C.72** — red, on two long floats, with brass radiators and two propellers turning against each other.
- **Hughes H-1** — polished metal, blue wings with gold letters.
- **Douglas Skyrocket** — a white needle with swept wings.
- **Gossamer Albatross** — clear film over thin tubes, with the pilot pedalling inside.
- **Rutan Voyager** — a very long thin wing across three bodies, a propeller at each end.
- **SpaceShipOne** — a white bullet with round windows and stars, twin tails on booms.
- **Space Shuttle** — black tiles below, white above, three big rocket nozzles.
- **BAE Hawk** — red all over with white flashes, two seats in steps under one long hood.
- **F-5 Tiger II** — a needle nose, tiny wings with a missile at each tip, and the blues of an aggressor squadron.
- **F-100 Super Sabre** — bare metal, a flat oval mouth with a yellow and red lip.
- **F-8 Crusader** — a grinning shark over the intake and a rising sun on the fin.
- **A-6 Intruder** — a fat round nose, two seats side by side, bombs in clusters.
- **V-22 Osprey** — two huge rotors on engines that tip up for landing.
- **C-5 Galaxy** — a visor for a nose, a T-tail as high as a house, and rows of wheels.
- **P-39 Airacobra** — a car door, a cannon in the propeller hub, and exhausts behind the pilot.
- **Short Sunderland** — a white two-deck hull, turrets at both ends and a float under each wing.
- **Boeing 757** — long and slim on tall legs, with a green tail and winglets.
- **Bf 110** — a shark mouth, a glasshouse for three and two oval fins.
- **P-61 Black Widow** — gloss black, two tail booms and a turret on its back.
- **B-26 Marauder** — a round cigar of a body with the black and white bands of D-Day.
- **B-36 Peacemaker** — six propellers behind the wing, four jets near the tips.
- **B-58 Hustler** — a polished delta with four engine pods and one giant pod below.
- **B-47 Stratojet** — thin swept wings, red-lipped engine pods and wheels in line.
- **Saab Gripen** — grey, with canards and a blue and yellow band on the fin.
- **Mirage 2000** — a two-blue delta with half-cones in its intakes.
- **Sukhoi Su-57** — wide and flat, in splinters of blue, with fins that lean out.
- **MD-80** — a long polished tube with red, white and blue lines and both engines at the tail.
- **Airco DH.2** — an open tub with a gun in front, the engine behind it and the tail on four thin booms.
- **Ilya Muromets** — a wooden saloon with a glass front, four engines between very long wings, three fins and a promenade on the roof.
- **Polikarpov Po-2** — dark green, two open seats, bombs under the wing and a witch on her broom.
- **Vickers Wellington** — the woven lattice shows through its cloth; black below, a turret at each end.
- **Westland Lysander** — wings widest in the middle, wheels in big spats, a ladder on the side and a tank under the belly.
- **Dornier Do 17** — a stick of a body behind a great glass head, and two round fins.
- **Boulton Paul Defiant** — four guns in a turret behind the pilot, turned forward so that you can aim them.
- **Bristol Blenheim** — long glass nose between two radials with blistered cowlings, one gunner behind.
- **Lavochkin La-5** — green and black, with the long intake on top of its nose and the oil cooler under it.
- **Yakovlev Yak-9** — a 37 mm cannon sticks out through its red spinner.
- **PZL P.11** — gull wings of ribbed metal, a ring round nine bare cylinders, and the chequerboard of Poland.
- **Fiat CR.42** — a rigid zigzag of struts, spats, and sand with green and brown mottle.
- **Dewoitine D.520** — a long nose with a cannon through it, the pilot far back, a striped rudder.
- **Ki-43 Hayabusa** — bare metal under green mottle, yellow leading edges, a telescope for a gun sight.
- **Petlyakov Pe-2** — thin body, two round fins, red spinners and red dive brakes.
- **SM.79 Sparviero** — three engines, a hump, a tub below and a torpedo hung to one side.
- **Handley Page Halifax** — LV907, *Friday the 13th*, with yellow-edged square fins and a row of bombs for her missions.
- **Hawker Tempest** — the Typhoon's chin on a thin curved wing, with a taller tail.
- **Arado Ar 234** — a glass egg for a cockpit, a periscope, a bomb half sunk in the belly and take-off rockets.
- **F-84 Thunderjet** — round mouth with a splitter, tip tanks and a red nose.
- **F9F Panther** — glossy sea blue, tip tanks, six rockets, a tailplane halfway up the fin.
- **English Electric Canberra** — short broad wings with the black and yellow bands of Suez, and a goldfish-bowl canopy.
- **Blackburn Buccaneer** — desert pink, bulging sides, T-tail, and an air brake at the very end.
- **MiG-23** — letter-box intakes, wings on the shoulders, a keel under the tail.
- **F-106 Delta Dart** — a plain delta, a pinched waist, a blue band on a square-topped fin.
- **Tupolev Tu-22M** — raked intakes, a gun in the tail, and a missile eleven metres long under the belly.
- **Vickers Viscount** — four slim turboprops, big oval windows and a tilted tailplane.
- **Sud Caravelle** — engines on the tail, three-cornered windows, a fin that starts halfway down the back.
- **Airbus A350** — wingtips that curve up like sabres and a dark mask round the cockpit.
- **Solar Impulse 2** — 72 metres of dark blue solar cells, with four small electric motors under them.
- **TNCA Serie A** — clear varnished cloth, six bare cylinders, and the green, white and red of Mexico on the rudder.
- **Azcárate O-E-1** — a green sesquiplane with V struts, two open cockpits and *MÉXICO* on its side.
- **MiG-3** — a very long nose, the pilot almost at the tail, winter white with red wings.
- **Ki-61 Hien** — a long sharp nose, long thin wings and the red tail of the squadron that guarded Tokyo.
- **TBD Devastator** — yellow wings of ribbed metal, a red tail, a glasshouse for three and a torpedo hung nose down.
- **Fw 200 Condor** — four engines, a tub under the belly, a gun on the roof and the world with a yellow ring for a badge.
- **Me 323 Gigant** — six engines, ten wheels, braced wings and clamshell doors for a nose.
- **Heinkel He 162** — a jet on its back, drooped wingtips, two fins and a red arrow.
- **A-26 Invader** — two big engines hung low, a flat-sided body and eight machine guns in a solid nose.
- **F8F Bearcat** — a huge propeller on a tiny body, in the blue and gold of the Blue Angels.
- **P-80 Shooting Star** — tip tanks, a mouth beside each cockpit wall and polished metal everywhere.
- **FMA Pulqui II** — swept wings on the shoulders, a T-tail and Argentina's colours on the rudder.
- **FMA IA 58 Pucará** — long legs, a T-tail, two turboprops and jungle camouflage.
- **SEPECAT Jaguar** — missiles on top of the wings, a chisel nose and high legs.
- **Super Étendard** — Argentine Navy grey, with an Exocet under one wing and a tank under the other.
- **E-2 Hawkeye** — a radar dish seven metres across, four fins and two turboprops.
- **Northrop YF-23** — the dark first one: diamond wings, two slabs for a tail, and troughs for its exhaust.
- **Dornier Do X** — twelve engines in six pairs on top of the wing, and three decks of windows.
- **Vickers VC10** — four engines at the tail under a tall T-tail.
- **Extra 300** — a clear canopy, sights on the wingtips and bold display paint.
- **FMA Pulqui I** — red from end to end, with a red bullet inside the intake and a bubble far forward.
- **I.Ae. 30 Ñancú** — polished metal, two slim engines with black spinners and four blades each.
- **I.Ae. 24 Calquín** — dark green over pale with a wavy edge, and its number on the nose.
- **FMA IA 63 Pampa** — small and grey, a straight wing on top and one long canopy over two seats.
- **FMA I.Ae. 38** — a flying wing of 32 metres in plain metal, humps over its four pushing engines and a pale rudder near each tip.
- **FMA AeMB.1 Bombi** — one engine, a glass gun turret, slab-sided trousers on the wheels, and the sun on a blue and white rudder.
- **I.Ae. 22 DL** — white body, teal wings, a glasshouse for two and a golden sun.
- **IA 35 Huanquero** — brick brown, sand and green over blue, a cockpit right in the glass nose, two small square fins, and rockets under the wings.
- **IA 50 Guaraní II** — a black nose, tip tanks and one tall swept fin edged in black.
- **FMA El Boyero** — red, with yellow struts, stripes and wheels.
- **TNCA Microplano** — square wings, black struts and a round rudder with *Nº31* on it.
- **TNCA Parasol** — one long wing hung from a mast by wires, over a slim body with a blue top.
- **TNCA Sonora** — a black cowl, a strutless low wing and its name in huge letters.
- **Conquistador del Cielo** — cream, a red stripe, its name in black letter, and wheels in fairings.
- **Lascurain Aura** — a blunt dark nose, dark engine drums and wingtips, a white roof over a dark band of windows, and a tall curved fin.
- **Pegasus PE-210A** — small wings on the nose, swept ones behind with their tips turned up, a pushing propeller.
- **Sea Teziutlán** — blue with yellow wings, its name in white along the side and a green, white and red rudder.
- **Anahuac Tauro** — a braced low wing, a glass cab behind the tank and lightning on a leaning fin (its yellow and green are a guess).
- **Tonatiuh MX-1** — a tall square cab under a strutted wing, and a blue stripe with the anchor of the Navy.
- **Horizontec Halcón** — a smooth white shell, a wide bubble, dark slippers and a red swirl on the fin.
- **Piper Cherokee LV-LLS** — a 1974 Cruiser from Argentina, white with a blue and black band up the swept fin (its colours are a guess).
- **Piper Super Cub** — white with red stripes and tips, two seats in a row and fat tyres.
- **Piper Pawnee** — a cockpit set high behind the spray tank, struts above the wing and spray bars behind it.
- **Piper Comanche** — white with a blue band and a gold nose top, and a square blue fin.
- **Piper Navajo** — six big windows a side, a black nose tip and long engine pods.
- **Piper Seneca** — a plank wing, two engines, and red and navy stripes.
- **Piper Malibu** — a long thin wing, a navy belly and small square windows.
- **Piper Aztec** — teal and white, a pointed nose and rounded wing tips.
- **Piper Tomahawk** — a T tail, a bubble for two and three blue lines.
- **Piper Cheyenne 400** — tip tanks, a T tail and four blades a side (its colours and engine pods are a guess).
- **Piper Enforcer** — a Mustang with a turboprop, huge tip tanks and a load of rockets, in olive and brown.
- **Cessna Bird Dog** — olive, an orange nose, windows in the wing and smoke rockets under it.
- **Cessna A-37 Dragonfly** — jungle camouflage, two seats side by side, tip tanks and a refuelling probe.
- **Cessna Skymaster** — an O-2: one propeller in front, one behind, and two booms.
- **Cessna 150** — white with an orange nose and stripes, and a window all round the back.
- **Cessna Citation** — a straight wing, two engines on the tail, and navy and red bars on the fin.
- **Cessna Citation X** — a sharply swept wing, big engines and a swept T tail.
- **Cessna 195** — cream, a round maroon cowl and a wing without struts.
- **Cessna 310** — the Air Force's *Blue Canoe*: blue and white, with tip tanks (its shade of blue is a guess).
- **Cessna 185 Skywagon** — white and gold, a cargo pod under the belly and big wheels.
- **Cessna AGwagon** — red, a white cockpit on top, struts above the wing and a wire to the fin.
- **Lavochkin La-7** — Kozhedub’s number 27, with a red nose and his 62 stars.
- **Macchi C.202 Folgore** — desert sand with green smoke rings and a white band.
- **Dornier Do 335** — a propeller at each end and a tail like a cross.
- **Mitsubishi G4M** — a fat green cigar with a glass nose, a glass tail and a torpedo.
- **A-1 Skyraider** — navy grey and white, soot down its sides, and bombs under every bit of wing.
- **de Havilland Vampire** — a silver egg between two slim booms.
- **Saab Draken** — a double delta in green and blue with an orange number.
- **A-7 Corsair II** — a mouth under its chin, high wings and a blue tip to its fin.
- **Handley Page Victor** — all white, with crescent wings, a deep chin and a high tail.
- **Sukhoi Su-25** — three-colour camouflage, pods at the wingtips and ten loaded pylons.
- **Tupolev Tu-160** — a white swan with its wings spread and four great nozzles.
- **Chengdu J-20** — dark grey, with small front wings, fins that lean out and red stars with bars.
- **Lockheed TriStar** — blue-green and gold, with the third intake on the roof and its exhaust at the very end.
- **Airbus BelugaXL** — a whale with a smile, bright eyes and a blue back.
- **Tupolev Tu-144** — white with a blue line, engines close together, and its moustache unfolded.
- **B.E.2c** — plain linen, two tall exhausts, four wooden blades and the number of Leefe Robinson’s aircraft.
- **Sopwith Pup** — a bare metal nose, one gun and the number of the Pup that landed on HMS Furious.
- **Nieuport 28** — French camouflage, both guns on the left and the hat in the ring of the 94th.
- **Breguet 14** — a flat, slatted nose, a tall exhaust, windows in its sides and small bombs in rows.
- **Airco DH.4** — two men far apart, exhaust pipes along the nose and a four-bladed propeller.
- **Junkers J.I** — ribbed metal wings with no wires at all, a radiator on the roof and an armoured tub.
- **Caproni Ca.3** — two slim bodies, three fins, Italian colours and a gunner in a cage over the third engine.
- **Handley Page O/400** — dark green for the night, with a tail like a box kite and bombs in its belly.
- **Zeppelin-Staaken R.VI** — printed hexagons all over, four engines back to back, radiators on stalks and 18 wheels.
- **Fokker D.VIII** — one thick wing on struts, a red nose and a striped tail.
- **Felixstowe F.2A** — a wooden boat in white with black and red zigzags, under two great wings.
- **Santos-Dumont 14-bis** — two silk box kites joined by a long square body, the pilot standing in his basket.
- **Langley Aerodrome** — four silk wings on a frame of steel tube, with a propeller on each side.
- **Lilienthal Glider** — willow rods and scalloped cotton, with Lilienthal himself hanging in the middle.
- **Fabre Hydravion** — lattice beams along the wings, three wooden floats, and somebody sitting astride it all.
- **Antoinette VII** — a varnished boat with a copper V-8 in its bow and radiator tubes along its sides.
- **Cody Army Aeroplane** — bamboo, canvas, two belt-driven propellers and a Union Jack.
- **Coandă-1910** — a fan in a polished drum, a red body and a tail like an X.

The modern jets have all-moving tailplanes, afterburner flames, and pilots in helmets and visors.

The biplanes and triplanes have fabric that sags between the ribs; the later types
have panelled metal skins and retracting undercarriages. All have a pilot and
instruments, and the rotary engines spin with the propeller. To add another, describe
it as an `Airframe` (measurements, paint, fittings; `spad.ts` is a good template):
`assemble.ts` builds all three styles from that one description. Then register it in
`scratch/index.ts` and set `airframe` in `src/planes.ts`. `paint.ts` and `kit.ts` hold
the shared painting and geometry tools, and `classic.ts` the low-poly ones.

In the detailed and photoreal styles the planes also *move* like aircraft:
ailerons, elevators and rudder deflect with your inputs, the nose lags into a
turn, wings flex under a pull-up, the propeller blurs into a disc at speed,
exhausts flicker, the guns throw muzzle flashes, and retractable undercarriages
come down for landings and takeoffs.

**Drop-in real models (optional).** The photoreal style will use a real glTF
model for any aircraft you provide. Put `.glb` files under `public/models/` and
describe them in `public/models/manifest.json`, keyed by hangar id
(`spitfire`, `p51`, ...) or enemy tag (`enemy-bi`, `enemy-tri`, `enemy-mono`,
`enemy-ace`, `enemy-bomber`):

```json
{ "spitfire": { "file": "spitfire.glb", "rotY": 3.1416 } }
```

A loaded model is fitted automatically: its wingspan is laid along x, the nose
turned toward −z (the fin is taken as the tall end), then it is scaled to the
procedural airframe's span and centred on it. If the guess is wrong, add
`rotY` (radians) to the entry — `3.1416` for backwards, `1.5708` or `-1.5708`
for sideways — and `scale`, `x`, `y`, `z` to fine-tune. Set `"enabled": false` to
keep a model's files but fly the built-in one. Anything missing falls
back to the procedural build. The swap happens when the download finishes, so a
big model appears a few seconds into the first flight.

Free, downloadable, Creative Commons models exist on Sketchfab for every plane
in the hangar; `public/models/manifest.example.json` lists one suggestion per
aircraft with its source link (mostly CC-BY, one CC0 — credit the authors if
you redistribute). The workflow:

1. Sign in to Sketchfab (a free account is required to download).
2. Open a link from the example manifest and click **Download 3D Model → glTF**.
   You get a zip containing `scene.gltf`, `scene.bin` and a `textures` folder.
3. Extract the zip, and move that folder into `public/models/` renamed to the
   hangar id, e.g. `public/models/spitfire/scene.gltf`. (A single `.glb` saved
   as `public/models/spitfire.glb` works too.)
4. Run `npm run models`. It writes `public/models/manifest.json` for every
   model folder it finds, carrying over the source credits.
5. `npm run dev`, switch **MODELS** to Photoreal, pick the plane. If it flies
   backwards, set that entry's `"rotY"` to `3.1416` in `manifest.json` and
   reload; `scale`, `x`, `y`, `z` fine-tune the fit.
6. Shrink it before committing. Sketchfab exports are big (a single `scene.bin`
   can top 100 MB, which GitHub refuses outright, and every visitor downloads
   whatever you ship). One command compresses the mesh and caps the textures:
   ```bash
   npx @gltf-transform/cli optimize public/models/dr1/scene.gltf public/models/dr1/scene.glb --texture-size 1024
   ```
   then delete the original `scene.gltf`, `scene.bin` and `textures/` folder, and
   rerun `npm run models` so the manifest points at the new `.glb`. A few MB per
   plane is a good target.
7. Commit `public/models/` and push — the Pages workflow deploys it.

## Scoring

| Target | Points |
|--------|--------|
| Enemy ace | 500 |
| Castle | 400 |
| Heavy bomber | 350 |
| Zeppelin | 300 |
| Enemy triplane | 150 |
| Bridge | 150 |
| Factory | 125 |
| Enemy monoplane | 120 |
| Enemy biplane | 100 |
| Tank (mobile, fires back) | 100 |
| Ship (river barge) | 100 |
| Fuel depot | 100 |
| AA gun | 75 |
| Truck | 60 |
| Building | 50 |

## The 8-bit version

[`x16/`](x16/) holds a second, independent take on the same game: a ground-up
**65C02 assembly** port for the [Commander X16](https://www.commanderx16.com/),
the machine Blue Max would have been written for. None of the TypeScript carries
over — only the design.

It runs a diagonally scrolling VERA tile layer for the landscape, 55 sprites for
everything that moves, the KERNAL text layer as a transparent HUD, and the VERA
PSG for engine, guns, explosions and a three-voice theme. Terrain is generated on
the fly from a permutation hash, so the world is endless out of a 64×64 map. As
with the 3D version there are no external assets: every tile, sprite and palette
entry is drawn by a generator script.

Grab [`x16/BLUEMAX.PRG`](x16/BLUEMAX.PRG) and run it in
[x16-emulator](https://github.com/X16Community/x16-emulator) or on real hardware.
See [`x16/README.md`](x16/README.md) for controls and build instructions.

[`bluemax3d/`](bluemax3d/) is a second X16 build that goes after *this* game's
look instead: sky and horizon, the ground falling away in perspective, and the
aeroplane seen from behind with its shadow tracking underneath. VERA has no
Mode 7, so the perspective is done with raster bands — the vertical scroll is
rewritten on every band so each screen row samples the tilemap at a different
depth. Run [`bluemax3d/BLUEMAX3D.PRG`](bluemax3d/BLUEMAX3D.PRG); details in
[`bluemax3d/README.md`](bluemax3d/README.md).

## Development

```bash
npm install
npm run dev      # dev server at http://localhost:5173
npm run build    # type-check + production build to dist/
npm run thumbs   # re-record the hangar's spinning pictures (needs Chrome or Edge)
```

The hangar menu shows recordings of the models, so it opens without building any. They are
animated WebP files in `public/thumbs/<style>/`, made by `scripts/thumbs.mjs`. After adding or
changing an aircraft run `npm run thumbs -- <id>` and commit the result; a plane with no
recording is drawn live as a still picture instead.

## Deployment

Pushes to `master` auto-deploy to GitHub Pages via the workflow in
`.github/workflows/deploy.yml` (build → upload `dist/` → deploy).

## Scenery

Everything is generated in code, with no image or model files. `src/terrain.ts` builds the
land in chunks; `src/scenery/` holds the rest: `sky.ts`, `flora.ts` (plants and animals),
`lanes.ts` (rivers, roads, railways, hills), `buildings.ts`, `vehicles.ts`, and the shared
`materials.ts`, `textures.ts` and `kit.ts`. If frames stay slow for a few seconds the game
lowers the drawing resolution, then thins out the trees.

## Stack

- [Three.js](https://threejs.org/) — WebGL renderer (instanced plants, merged
  building meshes, shader-drawn ground and water, directional shadows, fog)
- WebAudio — fully procedural sound (propeller and jet engines, guns, bomb whistle, explosions,
  rain, thunder, the Stuka's siren) **and a generative adventure theme**: an 8-bar heroic loop with
  bass, chord pads, soaring lead, and percussion, all sequenced from oscillators;
  no audio files anywhere
- [TypeScript](https://www.typescriptlang.org/) — strict mode
- [Vite](https://vitejs.dev/) — dev server + bundler
- DOM/CSS HUD and modal overlays (no in-canvas UI); fills the browser window and
  supports fullscreen (F key or the ⛶ button)

import type * as THREE from 'three';
import { AGES, type Age, type AgeId } from './ages';
import type { Airframe } from './aircraft/types';
import type { BossKind } from './boss';
import { kill, type Conditions, type Goal, type Mission } from './missions';
import { makeBuilding, makeCar, makeChurch, makeControlTower, makeCottage, makeHangar, makeWarship } from './models';
import type { PlaneType } from './planes';
import * as S from './scenery/ages';
import * as B from './scenery/battles';
import { makeFlattop } from './scenery/carrier';
import { makeCoaster } from './scenery/peace';
import type { Biome } from './terrain';

/** The campaign of six great air battles, each flown in the order that it was fought. */

type Make = () => THREE.Group;

/** Attackers in formation, making for something the player is there to protect. */
export interface Raid {
  who: Airframe[];
  hp: number;
  /** How many come at once. */
  size: number;
  /** How fast they close, over and above the ground going by. */
  speed: number;
  /** What they are after, and how many of them reaching it is too many. */
  guard: string;
  bear: number;
  /** They tip over into a dive as they arrive. */
  dive?: boolean;
  /** They are fighters after somebody's bombers, and carry no bombs themselves. */
  hunters?: boolean;
}

/** Things standing about the country that are not targets. */
export interface Prop { make: Make; /** Seconds between one and the next. */ every: number; /** Ground it needs, half-width. */ r: number; /** How far from the player's own line, or anywhere. */ near?: number; /** At sea off a coast. */ sea?: boolean; /** Heading the same way. */ level?: boolean }

export interface Fight {
  raid?: Raid;
  /** The country below is the player's own: nothing in it shoots, and nothing the player drops can hurt it. */
  home?: boolean;
  scene?: 'cliffs' | 'london' | 'blitz';
  props?: Prop[];
  /** Wingmen, and bigger friends to look after. */
  wing?: number;
  charge?: Airframe;
  /** How long between enemy fighters, against 1 on any other flight. */
  foes?: number;
  /** Fuel used, against 1 on any other flight; 0 where there is nowhere to land. */
  thirst?: number;
  /** Heard as the raids come in. */
  radio?: string[];
  /** The ships or tanks a goal of its own kind asks for. */
  prize?: { key: string; make: Make; kind: 'warship' | 'tank' | 'factory'; hp: number; score: number; long?: number; /** Called out as each one comes into view. */ cry?: string };
}

export interface History {
  when: string; where: string; between: string;
  story: string[];
  figures: [string, string][];
  facts: string[];
  /** Where the game leaves the record behind. */
  honest: string;
  links: [string, string][];
}

export interface GreatBattle { id: string; name: string; years: string; line: string; missions: Mission[]; history: History }

// ---------------------------------------------------------------- helpers

const land = (on: 'runway' | 'deck' = 'runway'): Goal => ({ do: 'land', on, need: 1 });
const raiders = (need: number, one: string, many: string): Goal => ({ do: 'kill', key: 'raider', need, what: [one, many] });
const finale = (kind: BossKind, text: string): Goal => ({ do: 'boss', boss: kind, need: 1, text });

interface Order {
  id: string; title: string; date: string; year: number; plane: PlaneType; brief: string; goals: Goal[];
  biome: Biome; time?: number; weather?: number;
  /** What the period is taken from, and what is different this day. */
  age: Partial<Age>; fight: Fight;
}
const base = (id: AgeId): Age => AGES.find((a) => a.id === id)!;
function fly(from: AgeId, common: Partial<Age>, o: Order): Mission {
  const age: Age = { ...base(from), biomes: [o.biome], calm: (o.weather ?? 0) < 0.2, lighter: false, ...common, name: o.title, years: o.date, ...o.age };
  return { id: `battle-${o.id}`, title: o.title, year: o.year, plane: o.plane, brief: o.brief, goals: o.goals, sky: { biome: o.biome, time: o.time ?? 0.1, weather: o.weather ?? 0 } satisfies Conditions, age, battle: o.fight };
}
const foes = (fighters: Airframe[], heavy?: Airframe) => () => ({ fighters, heavy });
const giant = (name: string, heavy: Airframe, tough = 0.6): Age['boss'] => ({ kind: 'fortress', name, tough, wait: 1.35, heavy: () => heavy });
const none: Age['boss'] = { kind: 'fortress', name: '', tough: 1, wait: 1 };

// ---------------------------------------------------------------- Saint-Mihiel, 1918

const mihiel = (o: Order): Mission => fly('ww1', {
  rivals: foes(['d7', 'd7', 'd8', 'dr1'], 'gotha'), rival: { hp: 2, score: 130, speed: 38 }, aces: ['THE RED NOSE', 'BLUE SEVEN', 'THE BARON OF METZ'], boss: none,
  targets: [{ kind: 'aagun', share: 4 }, { kind: 'depot', share: 3 }, { kind: 'building', share: 4, make: S.makeRuin }, { kind: 'building', share: 3, make: S.makeCamp }],
}, o);

const SAINT_MIHIEL: GreatBattle = {
  id: 'mihiel', name: 'Saint-Mihiel', years: '1918', line: 'France, September 1918: the first great air armada',
  missions: [
    mihiel({ id: 'mihiel-1', title: 'Rain at Dawn', date: '12 September 1918', year: 1918, plane: 'dh4', biome: 'front', time: 0.02, weather: 0.62,
      brief: 'The offensive opens in wind and rain, with cloud almost on the ground. Nobody can fly high, so fly low: silence the guns that face the infantry, then burn the dumps behind them.',
      goals: [kill('aagun', 3), kill('depot', 2)], age: {}, fight: { thirst: 0.6, foes: 2.4 } }),
    mihiel({ id: 'mihiel-2', title: 'Eyes in the Sky', date: '12 September 1918', year: 1918, plane: 'spad', biome: 'front', time: 0.2, weather: 0.35,
      brief: 'Balloons are watching every road and calling down shells. A young American called Frank Luke burned his first one today. Take three, and mind the guns around them.',
      goals: [kill('balloon', 3), kill('plane', 2)], age: { lighter: true }, fight: { thirst: 0.6, wing: 1 } }),
    mihiel({ id: 'mihiel-3', title: 'The Road Out', date: '13 September 1918', year: 1918, plane: 'breguet14', biome: 'farmland', time: 0.12, weather: 0.25,
      brief: 'The Germans were already leaving the salient when the attack began, and now every road and railway out of it is full. Bomb the depots and the trucks before they get away.',
      goals: [kill('depot', 3), kill('car', 3, ['A TRUCK', 'TRUCKS'])],
      age: { biomes: ['farmland', 'front'], targets: [{ kind: 'depot', share: 5 }, { kind: 'aagun', share: 2 }, { kind: 'building', share: 3, make: S.makeCamp }, { kind: 'building', share: 3, make: S.makeRuin }] }, fight: { thirst: 0.6, wing: 1, foes: 1.8 } }),
    mihiel({ id: 'mihiel-4', title: 'Stay with the Bombers', date: '14 September 1918', year: 1918, plane: 'spad', biome: 'farmland', time: 0.16,
      brief: 'The sky has cleared, and the day bombers are going to the rail yards in the open. Fokkers will come for them in groups. Fly ahead of the Breguets and break up every attack.',
      goals: [raiders(12, 'A FOKKER', 'FOKKERS')], age: { biomes: ['farmland', 'front'] },
      fight: { thirst: 0.6, charge: 'breguet14', raid: { who: ['d7'], hp: 2, size: 3, speed: 32, guard: 'THE BREGUETS', bear: 7, hunters: true }, radio: ['FOKKERS, HIGH AND AHEAD', 'HERE THEY COME AGAIN'] } }),
    mihiel({ id: 'mihiel-5', title: 'The Fokkers', date: '15 September 1918', year: 1918, plane: 'spad', biome: 'front', time: 0.24,
      brief: 'The Germans are outnumbered, but the squadrons they have sent are among their best, in the best fighter of the war. Fight six of them, then the one who leads them.',
      goals: [kill('plane', 6), kill('ace', 1)], age: {}, fight: { thirst: 0.6, wing: 2 } }),
    mihiel({ id: 'mihiel-6', title: 'The Giant at Dusk', date: '16 September 1918', year: 1918, plane: 'spad', biome: 'front', time: 0.4,
      brief: 'The salient has gone after four years. One last visitor comes over at dusk: a bomber wider than a Superfortress, with a gun at every corner. Land, fill up, and bring it down.',
      goals: [land(), finale('fortress', 'BRING DOWN THE GIANT BOMBER')], age: { boss: giant('THE STAAKEN', 'staaken', 0.5) }, fight: { thirst: 0.6 } }),
  ],
  history: {
    when: '12–16 September 1918', where: 'Lorraine, north-east France', between: 'The United States and France against Germany',
    story: [
      'The Germans had held a wedge of land around the town of Saint-Mihiel since 1914. It cut the railway to Verdun and pointed into the French lines. General John Pershing had been given his own army at last, and the wedge was its first target.',
      'Colonel Billy Mitchell collected almost 1,500 aircraft from the American, French, British and Italian services, the largest force that had yet been put together for one battle. A third were to help the troops, and the rest to hit whatever lay behind the front and keep the Germans on the defensive.',
      'The first two days were wet and windy with very low cloud, so pilots flew close to the ground and used machine guns and light bombs. The Germans had already begun to withdraw, and the salient was cleared in about two days. When the sky opened on the 14th the fighting in the air became much harder.',
    ],
    figures: [['Aircraft gathered', '1,481'], ['Flown by Americans', 'About 600'], ['American troops', '550,000'], ['American casualties', 'About 7,000']],
    facts: [
      'Frank Luke shot down his first balloon on the opening day. In 18 days he destroyed 14 balloons and four aircraft, and he was killed before the month was out.',
      'Only about 40 per cent of the aircraft were flown by Americans. Most of the rest were French.',
      'Americans flew French fighters, because no American design was ready.',
    ],
    honest: 'No giant Staaken is recorded as having been shot down here; it is in the game to end the battle. The ace names are invented, and the dates of the later missions stand for a kind of flying rather than for one recorded flight.',
    links: [['National Museum of the US Air Force', 'https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/197440/st-mihiel-offensive/'], ['Air & Space Forces Magazine', 'https://www.airandspaceforces.com/article/the-dawn-of-american-airpower-at-st-mihiel/'], ['The legend of Frank Luke', 'https://www.airandspaceforces.com/article/0809luke/'], ['Encyclopedia.com', 'https://encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/st-mihiel-battle']],
  },
};

// ---------------------------------------------------------------- the Battle of Britain, 1940

const HOMES = [makeCottage, makeCottage, makeChurch, makeCottage, B.makeOast];
const britain = (o: Order): Mission => fly('ww2', {
  rivals: foes(['bf109', 'bf109', 'bf110'], 'he111'), rival: { hp: 2, score: 140, speed: 46 }, aces: ['GELBE VIER', 'DER FUCHS', 'ROTE DREI', 'WEISSE ELF'], boss: none,
  targets: [{ kind: 'building', share: 5, make: makeCottage }, { kind: 'building', share: 3, make: B.makeOast }, { kind: 'windmill', share: 2 }],
  town: { houses: HOMES, gap: 12 }, landmarks: [makeChurch], grass: true,
}, o);
const CONVOY: Prop = { make: () => makeCoaster(false), every: 3.4, r: 14, sea: true, level: true };
const STUKAS = { who: ['stuka' as Airframe], hp: 2, speed: 25, dive: true };
const HEAVIES = { who: ['he111' as Airframe, 'ju88' as Airframe], hp: 4, speed: 23 };

const BRITAIN: GreatBattle = {
  id: 'britain', name: 'Battle of Britain', years: '1940', line: 'England, summer 1940: the Few against the Luftwaffe',
  missions: [
    britain({ id: 'britain-1', title: 'The Channel Convoy', date: '10 July 1940', year: 1940, plane: 'hurricane', biome: 'coast', time: 0.14, weather: 0.2,
      brief: 'Coal for London goes by sea, past the white cliffs and within sight of France. Stukas are after the ships. Get them before they dive: once they have dropped, it is too late.',
      goals: [raiders(12, 'A STUKA', 'STUKAS'), kill('plane', 2)], age: { landmarks: [makeChurch] },
      fight: { home: true, scene: 'cliffs', props: [CONVOY], wing: 1, thirst: 0.6, raid: { ...STUKAS, size: 3, guard: 'THE CONVOY', bear: 8 }, radio: ['STUKAS ABOVE THE CONVOY', 'BANDITS, TWELVE O’CLOCK', 'THEY ARE LINING UP TO DIVE'] } }),
    britain({ id: 'britain-2', title: 'Eyes of the Coast', date: '12 August 1940', year: 1940, plane: 'spitfire', biome: 'coast', time: 0.08,
      brief: 'The tall masts on the cliffs are radar, and they are the reason that squadrons are waiting in the right place. Today the Luftwaffe tries to put them out. Keep the masts standing.',
      goals: [raiders(12, 'A RAIDER', 'RAIDERS')], age: { landmarks: [S.makeRadarMasts] },
      fight: { home: true, scene: 'cliffs', props: [{ make: S.makeRadarMasts, every: 7, r: 16, near: 70 }], wing: 1, thirst: 0.6, raid: { who: ['bf110', 'ju88'], hp: 3, size: 3, speed: 30, guard: 'THE RADAR', bear: 8 }, radio: ['LOW AND FAST, HEADING FOR THE MASTS', 'ANOTHER WAVE OFF THE COAST'] } }),
    britain({ id: 'britain-3', title: 'The Hardest Day', date: '18 August 1940', year: 1940, plane: 'hurricane', biome: 'farmland', time: 0.16,
      brief: 'They are coming for the airfields. More aircraft will be lost today, on both sides together, than on any other day of the battle. Meet the first raid, land to refuel among the craters, and go up again.',
      goals: [raiders(9, 'A BOMBER', 'BOMBERS'), land(), raiders(9, 'A BOMBER', 'BOMBERS')], age: { landmarks: [B.makeDispersal, makeHangar] },
      fight: { home: true, props: [{ make: B.makeDispersal, every: 8, r: 9, near: 60 }, { make: makeHangar, every: 9, r: 9, near: 80 }, { make: makeControlTower, every: 19, r: 6, near: 50 }, { make: B.makeInferno, every: 21, r: 10 }], wing: 2, thirst: 0.6, raid: { ...HEAVIES, who: ['do17', 'ju88'], size: 3, guard: 'THE AIRFIELDS', bear: 10 }, radio: ['SCRAMBLE! BOMBERS OVER THE HANGARS', 'HOLD THEM OFF WHILE THE OTHERS REFUEL', 'MORE OF THEM, SAME COURSE'] } }),
    britain({ id: 'britain-4', title: 'The Last Biplanes', date: 'August 1940', year: 1940, plane: 'gladiator', biome: 'coast', time: 0.2, weather: 0.3,
      brief: 'One squadron still flies biplanes. 247 Squadron guards Plymouth from a field too small for anything faster. In truth its Gladiators hardly met anyone. This is the raid they were waiting for.',
      goals: [raiders(8, 'A RAIDER', 'RAIDERS'), kill('plane', 2)], age: {},
      fight: { home: true, scene: 'cliffs', props: [{ ...CONVOY, every: 6 }, { make: makeWarship, every: 9, r: 18, sea: true }], wing: 2, thirst: 0.6, raid: { who: ['ju88', 'he111'], hp: 3, size: 2, speed: 20, guard: 'PLYMOUTH', bear: 6 }, radio: ['RAIDERS FOR THE DOCKYARD', 'TWO MORE, COMING UP THE SOUND'] } }),
    britain({ id: 'britain-7', title: 'Guns Behind', date: '26 August 1940', year: 1940, plane: 'defiant', biome: 'coast', time: 0.22, weather: 0.2,
      brief: 'Twelve Dorniers are crossing the coast of Kent, with fifty Messerschmitts above them. You fly a fighter that has all its guns in a turret. Against bombers it is deadly. Against fighters it is not, so be quick.',
      goals: [raiders(12, 'A DORNIER', 'DORNIERS')], age: { rivals: foes(['bf109'], 'do17') },
      fight: { home: true, scene: 'cliffs', wing: 2, thirst: 0.6, raid: { who: ['do17'], hp: 3, size: 3, speed: 23, guard: 'KENT', bear: 8 }, radio: ['DORNIERS OVER HERNE BAY', 'MESSERSCHMITTS, ABOVE AND BEHIND', 'GET ALONGSIDE THEM'] } }),
    britain({ id: 'britain-8', title: 'The Barges', date: 'September 1940', year: 1940, plane: 'blenheim', biome: 'ocean', time: 0.43,
      brief: 'The ports across the Channel are filling with river barges, cut open at the bow to land tanks. Without them there is no invasion. Go over in the dusk, low, and sink them on their way. Their escorts will be awake.',
      goals: [kill('barge', 4, ['A BARGE', 'BARGES']), kill('warship', 1)], age: { rivals: foes(['bf110', 'bf109'], 'he111') },
      fight: { thirst: 0.6, wing: 2, foes: 3, prize: { key: 'barge', make: B.makeBarge, kind: 'warship', hp: 2, score: 350, long: 16 } } }),
    britain({ id: 'britain-5', title: 'Battle of Britain Day', date: '15 September 1940', year: 1940, plane: 'spitfire', biome: 'farmland', time: 0.14,
      brief: 'Two great raids are heading for London in daylight, and every squadron in the south is up to meet them. Break up the formations over the river, then finish the one that leads them. Watch for the balloon cables.',
      goals: [raiders(14, 'A BOMBER', 'BOMBERS'), finale('fortress', 'BRING DOWN THE LEAD BOMBER')], age: { boss: giant('THE PATHFINDER', 'he111', 0.55) },
      fight: { home: true, scene: 'london', wing: 2, thirst: 0, raid: { ...HEAVIES, who: ['do17', 'he111'], size: 4, guard: 'LONDON', bear: 10 }, radio: ['TALLY-HO! BOMBERS OVER THE THAMES', 'THEY ARE FOLLOWING THE RIVER', 'WHERE ARE THEY ALL COMING FROM?'] } }),
    britain({ id: 'britain-6', title: 'The Blitz', date: '19 November 1940', year: 1940, plane: 'beaufighter', biome: 'farmland', time: 0.7,
      brief: 'Beaten by day, they come by night. Your Beaufighter carries one of the first radar sets that works. Tonight a crew using one brings down a Junkers in the dark. Follow the searchlights and do the same.',
      goals: [raiders(12, 'A NIGHT BOMBER', 'NIGHT BOMBERS')], age: { rivals: foes(['bf110'], 'he111') },
      fight: { home: true, scene: 'blitz', thirst: 0, raid: { ...HEAVIES, size: 3, speed: 19, guard: 'LONDON', bear: 8 }, radio: ['CONTACT AHEAD, SAME HEIGHT', 'SEARCHLIGHTS HAVE THEM', 'FIRES BY THE DOCKS'] } }),
  ],
  history: {
    when: '10 July – 31 October 1940', where: 'Southern England and the Channel', between: 'The Royal Air Force and its allies against the German Luftwaffe',
    story: [
      'France had fallen in June 1940, and Britain was next. To land an army Germany first had to win the sky, so through that summer the Luftwaffe tried to destroy RAF Fighter Command: ships in the Channel first, then the radar stations and airfields, and at last London itself.',
      'The defenders were outnumbered, but they had a system. Radar on the coast and observers inland reported each raid to a control room, which sent squadrons to the right place. Pilots did not have to waste fuel looking for the enemy.',
      'On 15 September two large daylight attacks on London were broken up with heavy losses. Two days later Hitler postponed the invasion. The bombing went on by night, as the Blitz, until May 1941. It was the first time that Germany had been stopped.',
    ],
    figures: [['RAF fighters ready at the start', '749'], ['Luftwaffe aircraft', '2,550'], ['RAF aircrew killed', '544'], ['Lost on 18 August', 'About 69 German, 68 British']],
    facts: [
      'Churchill gave the pilots their name on 20 August: “Never in the field of human conflict was so much owed by so many to so few.”',
      'About one in five of the Few came from outside Britain: Poles, New Zealanders, Canadians, Czechs, Belgians, Australians and more.',
      'Hurricanes outnumbered Spitfires and shot down more aircraft.',
      'On 26 August the Defiants of 264 Squadron went for twelve Dorniers over Kent, and were set upon by at least 50 Bf 109s. Soon afterwards Defiants were kept for the night.',
      'Bombers played their part too. From 6 September Blenheims and others attacked the barges gathered for the invasion, and Bomber Command lost 718 people during the battle.',
      'On the night of 19 November John Cunningham’s Beaufighter crew brought down a Ju 88 with the help of airborne radar.',
    ],
    honest: 'The lead bomber on 15 September is invented and far too big. 247 Squadron’s Gladiators saw almost no fighting, so their battle here is a what-if. The barges were mostly bombed in harbour, not at sea. A Defiant’s guns usually pointed backwards or to the side; in the game they face forward so that you can aim them.',
    links: [['RAF Museum: the Hardest Day', 'https://www.rafmuseum.org.uk/research/online-exhibitions/history-of-the-battle-of-britain/the-hardest-day/'], ['Imperial War Museums: eight dates', 'https://www.iwm.org.uk/history/8-important-dates-in-the-battle-of-britain'], ['National Archives', 'https://www.nationalarchives.gov.uk/explore-the-collection/explore-by-time-period/second-world-war/the-battle-of-britains-hardest-day'], ['RAF Benevolent Fund timeline', 'https://www.rafbf.org/battle-britain/about-battle-britain/battle-timeline'], ['247 Squadron', 'https://www.historyofwar.org/air/units/RAF/247_wwII.html'], ['John Cunningham', 'https://en.wikipedia.org/wiki/John_Cunningham_(RAF_officer)'], ['26 August 1940', 'https://battleofbritain1940.com/entry/monday-26-august-1940/'], ['RAF Museum: Bomber Command', 'https://rafmuseum.org.uk/research/online-exhibitions/history-of-the-battle-of-britain/bomber-command']],
  },
};

// ---------------------------------------------------------------- Midway, 1942

const midway = (o: Order): Mission => fly('ww2', {
  rivals: foes(['zero'], 'g4m'), rival: { hp: 2, score: 130, speed: 45 }, aces: ['AKAI TORA', 'KAZE', 'RAIJIN'], boss: none, targets: [],
}, o);
const NAVY: Prop = { make: makeWarship, every: 6, r: 24 };
const FLATTOP: Fight['prize'] = { key: 'flattop', make: makeFlattop, kind: 'warship', hp: 6, score: 1500, long: 38, cry: '⚓ CARRIER AHEAD: DIVE!' };

const MIDWAY: GreatBattle = {
  id: 'midway', name: 'Midway', years: '1942', line: 'The Pacific, June 1942: four carriers in one day',
  missions: [
    midway({ id: 'midway-1', title: 'Dawn over Midway', date: '4 June 1942', year: 1942, plane: 'wildcat', biome: 'ocean', time: 0.02,
      brief: 'Over a hundred Japanese aircraft are coming to flatten a small island with one runway and a few old fighters. Codebreakers knew they would. Meet the bombers over the reef.',
      goals: [raiders(12, 'A BOMBER', 'BOMBERS'), kill('plane', 2)], age: {},
      fight: { home: true, props: [{ make: B.makeAtoll, every: 9, r: 70, near: 90, level: true }], wing: 1, thirst: 0, raid: { who: ['kate', 'val'], hp: 2, size: 4, speed: 28, guard: 'MIDWAY', bear: 9 }, radio: ['MANY PLANES HEADING MIDWAY', 'BOMBERS IN VEES, ZEROS ABOVE'] } }),
    midway({ id: 'midway-2', title: 'Torpedo Eight', date: '4 June 1942', year: 1942, plane: 'tbf', biome: 'ocean', time: 0.08,
      brief: 'Six brand-new Avengers left Midway this morning with no fighters to protect them, and one came back. The squadron’s fifteen older aircraft, from the carrier Hornet, all went down. Fly for them: get through the Zeros and hit the escort ships.',
      goals: [kill('plane', 2), kill('warship', 3)], age: {}, fight: { wing: 2, thirst: 0.6, foes: 2.4 } }),
    midway({ id: 'midway-3', title: 'Five Minutes', date: '4 June 1942, 10:22', year: 1942, plane: 'sbd', biome: 'ocean', time: 0.14, weather: 0.15,
      brief: 'The Zeros are down at sea level after the torpedo bombers, and nobody is looking up. Below you are the Akagi, the Kaga and the Soryu, their hangars full of fuel and bombs. Dive.',
      goals: [kill('flattop', 3, ['A CARRIER', 'CARRIERS'])], age: {}, fight: { wing: 2, thirst: 0.6, foes: 2.4, prize: FLATTOP } }),
    midway({ id: 'midway-4', title: 'Yorktown', date: '4 June 1942, noon', year: 1942, plane: 'wildcat', biome: 'ocean', time: 0.2,
      brief: 'One Japanese carrier was missed, and her aircraft have followed ours home. First the dive bombers come for the Yorktown, then the torpedo bombers. Keep them off her, then get down on a deck.',
      goals: [raiders(7, 'A DIVE BOMBER', 'DIVE BOMBERS'), raiders(7, 'A BOMBER', 'BOMBERS'), land('deck')], age: {},
      fight: { home: true, props: [NAVY], wing: 1, thirst: 0.6, raid: { who: ['val', 'kate'], hp: 2, size: 3, speed: 30, dive: true, guard: 'THE YORKTOWN', bear: 8 }, radio: ['BOGEYS CLOSING ON THE YORKTOWN', 'TORPEDO PLANES, LOW'] } }),
    midway({ id: 'midway-5', title: 'The Fourth Carrier', date: '4 June 1942, 17:00', year: 1942, plane: 'sbd', biome: 'ocean', time: 0.38,
      brief: 'The Hiryu is the last of the four that attacked Pearl Harbor together with two others. A scout has found her, and the sun is going down behind you. Fill up on the carrier, then sink her.',
      goals: [land('deck'), finale('battleship', 'SINK THE HIRYU')], age: { boss: { kind: 'battleship', name: 'THE HIRYU', tough: 0.6, wait: 1.3, carrier: true } }, fight: { wing: 2, thirst: 0.6, foes: 1.8 } }),
    midway({ id: 'midway-6', title: 'The Last Cruiser', date: '6 June 1942', year: 1942, plane: 'sbd', biome: 'ocean', time: 0.1, weather: 0.25,
      brief: 'The invasion is off and the Japanese fleet is on its way home, with two cruisers that ran into each other in the dark. Catch the stragglers. The Mikuma will not get back. Then come aboard: it is over.',
      goals: [kill('warship', 4), land('deck')], age: {}, fight: { wing: 1, thirst: 0.6, foes: 2.6 } }),
  ],
  history: {
    when: '4–7 June 1942', where: 'The Pacific, north-west of Hawaii', between: 'The United States against Japan',
    story: [
      'Six months after Pearl Harbor, Admiral Yamamoto meant to draw the last American carriers into a trap by attacking Midway Atoll. American codebreakers had read enough of his signals to know where and roughly when, so three carriers were waiting north-east of the island.',
      'On the morning of 4 June Japanese aircraft bombed Midway. American torpedo bombers then attacked the fleet, squadron after squadron, and were nearly all shot down without scoring a hit. Around 10:20, with the defending fighters low and out of place, dive bombers from Enterprise and Yorktown arrived overhead. In a few minutes three carriers, Akagi, Kaga and Soryu, were burning beyond saving.',
      'The fourth, Hiryu, struck back at Yorktown twice before she too was set on fire that afternoon. Yorktown was torpedoed by a submarine two days later and sank on the 7th. Japan never made up the loss.',
    ],
    figures: [['Japanese carriers sunk', '4, and the cruiser Mikuma'], ['American ships sunk', 'Yorktown and Hammann'], ['Japanese killed', 'About 3,000'], ['Americans killed', 'About 307']],
    facts: [
      'Torpedo Squadron 8 sent 15 aircraft from the Hornet. All were lost, and of the 30 airmen only George Gay survived. He watched the dive bombers arrive from the water.',
      'Of six new Avengers sent from Midway itself, one returned.',
      'The Allies called Japanese aircraft by first names: the Aichi dive bomber was “Val” and the Nakajima torpedo bomber “Kate”.',
    ],
    honest: 'The carriers sail far closer together than they really did, and the Hiryu had nothing like so many big guns. The Avenger mission hits warships, which the real ones never managed that day. Midway’s fighters were mostly Buffaloes, with a handful of Wildcats.',
    links: [['Naval History and Heritage Command', 'https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-006/h-006-1.html'], ['US Naval Institute: Midway', 'https://www.usni.org/magazines/naval-history/1995/june/midway'], ['Torpedo Eight’s survivor', 'https://www.usni.org/magazines/naval-history-magazine/2017/june/torpedo-eights-celebrated-survivor'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Battle_of_Midway']],
  },
};

// ---------------------------------------------------------------- Kursk, 1943

const kursk = (o: Order): Mission => fly('ww2', {
  rivals: foes(['bf109', 'fw190'], 'he111'), rival: { hp: 2, score: 140, speed: 46 }, aces: ['GELBE VIER', 'SCHWARZE ACHT', 'DER FALKE'], boss: none, biomes: [o.biome],
  targets: [{ kind: 'tank', share: 6 }, { kind: 'aagun', share: 3 }, { kind: 'building', share: 3, make: B.makeIzba }, { kind: 'depot', share: 2 }],
  town: { houses: [B.makeIzba], gap: 13 }, landmarks: [B.makeIzba], works: S.makeTrench, grass: true, dirt: true,
}, o);
const WRECKS: Prop = { make: B.makeWreck, every: 5, r: 5 };
const OURS: Age['targets'] = [{ kind: 'building', share: 1, make: B.makeIzba }];

const KURSK: GreatBattle = {
  id: 'kursk', name: 'Kursk', years: '1943', line: 'Russia, July 1943: the last German offensive in the east',
  missions: [
    kursk({ id: 'kursk-1', title: 'Before Sunrise', date: '4 July 1943', year: 1943, plane: 'po2', biome: 'farmland', time: 0.86,
      brief: 'Tomorrow the tanks come. Tonight it is the turn of the slowest bomber in the world, a wooden trainer that carries its bombs through the dark. Hit their fuel and their guns, and let nobody sleep.',
      goals: [kill('depot', 2), kill('aagun', 2)], age: { rivals: foes(['bf110'], 'he111'), rival: { hp: 2, score: 160, speed: 40 }, targets: [{ kind: 'depot', share: 4 }, { kind: 'aagun', share: 3 }, { kind: 'building', share: 3, make: B.makeIzba }] }, fight: { thirst: 0.5, foes: 2.6 } }),
    kursk({ id: 'kursk-2', title: 'The Flying Tank', date: '5 July 1943', year: 1943, plane: 'il2', biome: 'front', time: 0.06,
      brief: 'The offensive has begun. Your Sturmovik is wrapped in armour and loaded with a new weapon: hundreds of small bombs that burn through the thin roof of a tank. Stop the column.',
      goals: [kill('tank', 6), kill('aagun', 2)], age: { biomes: ['front', 'farmland'] }, fight: { thirst: 0.6, wing: 2, foes: 2.2, props: [WRECKS] } }),
    kursk({ id: 'kursk-3', title: 'Stukas over the Trenches', date: '6 July 1943', year: 1943, plane: 'la5', biome: 'front', time: 0.12,
      brief: 'The infantry has dug thousands of kilometres of trenches, and the Stukas have come to open them. Get among them before they dive. Today a young pilot called Ivan Kozhedub shoots down his first aircraft, a Stuka, in a La-5 like yours.',
      goals: [raiders(16, 'A STUKA', 'STUKAS')], age: { targets: OURS },
      fight: { home: true, thirst: 0.6, wing: 1, props: [WRECKS], raid: { who: ['stuka'], hp: 2, size: 4, speed: 26, dive: true, guard: 'THE TRENCHES', bear: 10 }, radio: ['STUKAS OVER THE SECOND LINE', 'THE INFANTRY IS ASKING FOR HELP'] } }),
    kursk({ id: 'kursk-4', title: 'Ponyri Station', date: '7 July 1943', year: 1943, plane: 'p39', biome: 'farmland', time: 0.18,
      brief: 'A village railway station has changed hands again and again, and both sides are fighting for its water tower and its school. Bombers are on their way to settle it. Your American Airacobra has a cannon in its nose.',
      goals: [raiders(12, 'A BOMBER', 'BOMBERS'), kill('plane', 3)], age: { targets: OURS, landmarks: [S.makeWaterTower] },
      fight: { home: true, thirst: 0.6, wing: 1, props: [WRECKS, { make: S.makeWaterTower, every: 16, r: 7, near: 60 }], raid: { who: ['he111', 'ju88'], hp: 4, size: 3, speed: 24, guard: 'PONYRI', bear: 8 }, radio: ['HEINKELS FROM THE NORTH', 'THE STATION IS STILL OURS'] } }),
    kursk({ id: 'kursk-5', title: 'Prokhorovka', date: '12 July 1943', year: 1943, plane: 'il2', biome: 'farmland', time: 0.1, weather: 0.45,
      brief: 'Hundreds of tanks have run into each other in fields of wheat, under low cloud and smoke. The heavy ones are Tigers, and nothing on the ground stops them easily. Come in low, and aim well.',
      goals: [kill('tiger', 3, ['A TIGER TANK', 'TIGER TANKS']), kill('tank', 4)], age: { biomes: ['farmland', 'front'] },
      fight: { thirst: 0.6, wing: 2, foes: 2.4, props: [{ ...WRECKS, every: 2.4 }], prize: { key: 'tiger', make: B.makeHeavyTank, kind: 'tank', hp: 2, score: 400 } } }),
    kursk({ id: 'kursk-6', title: 'The Tide Turns', date: 'August 1943', year: 1943, plane: 'yak9', biome: 'farmland', time: 0.3,
      brief: 'The attack has failed, and now the Red Army is attacking. Your Yak-9 has a 37 mm cannon in its nose. Clear the sky ahead of it, refuel, and bring down the giant that they have sent to stop the advance.',
      goals: [kill('plane', 5), land(), finale('fortress', 'BRING DOWN THE GIANT')], age: { boss: { ...giant('THE ORYOL GIANT', 'he111', 0.24), wait: 1.8 } }, fight: { thirst: 0.6, wing: 2, foes: 1.7, props: [WRECKS] } }),
  ],
  history: {
    when: '5 July – 23 August 1943', where: 'Around Kursk, western Russia', between: 'The Soviet Union against Germany',
    story: [
      'After Stalingrad the front bulged westward around the city of Kursk. The Germans planned to cut the bulge off from north and south. The Soviets learned of it in good time and filled the bulge with trenches, mines and guns, one belt behind another.',
      'Before dawn on 5 July the Soviet air force tried to catch the German aircraft on their airfields. The raid was seen coming, and it cost many aircraft. For the first days the Luftwaffe had the better of it, above all in the south, but it could not be everywhere, and its fuel and crews ran down.',
      'In the north the attack stuck around Ponyri. In the south it reached Prokhorovka, where tank armies met on 12 July. Soon afterwards the offensive was called off, and Soviet counter-attacks took back Oryol, Belgorod and Kharkov. Germany never attacked on this scale in the east again.',
    ],
    figures: [['German aircraft', 'About 1,800'], ['Lost on 5 July', '176 Soviet, 26 German, by one count'], ['5th Guards Tank Army, 12 July', '359 tanks and guns hit, 207 lost for good'], ['Il-2s built in the war', 'About 36,000']],
    facts: [
      'The Il-2 brought a new weapon: small shaped-charge bombs, scattered by the hundred over a column of tanks.',
      'Ivan Kozhedub won his first victory here on 6 July. He went on to more than 60, more than any other Allied pilot.',
      'Prokhorovka was long called the greatest tank battle in history. Archives opened since show far fewer German tanks lost there than was believed.',
      'Po-2 crews glided in with the engine idling, so that the only warning was the wind in the wires.',
    ],
    honest: 'Your La-5 is the FN version, which was only just reaching the front, and the Yak-9 with the big cannon was just as new. The giant of the last mission is invented. Only a few of the German tanks were Tigers.',
    links: [['Smithsonian Air & Space: Kursk', 'https://www.smithsonianmag.com/air-space-magazine/kursk-180954670/'], ['The Tank Museum: the Prokhorovka myth', 'https://tankmuseum.org/?p=12801'], ['HistoryNet: Prokhorovka', 'https://historynet.com/a-new-deconstruction-of-prokhorovka/'], ['Battle of Prokhorovka', 'https://en.wikipedia.org/wiki/Battle_of_Prokhorovka'], ['Ivan Kozhedub', 'https://en.wikipedia.org/wiki/Ivan_Kozhedub'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Battle_of_Kursk']],
  },
};

// ---------------------------------------------------------------- MiG Alley, 1950–1953

const alley = (o: Order): Mission => fly('coldwar', {
  rivals: foes(['mig15'], 'b29'), rival: { hp: 2, score: 160, speed: 58 }, aces: ['CASEY JONES', 'HONCHO', 'KRASNY OREL', 'BURAN'], boss: none,
  targets: [{ kind: 'aagun', share: 3 }, { kind: 'depot', share: 3 }, { kind: 'tank', share: 3 }, { kind: 'building', share: 4, make: B.makeChoga }],
  town: { houses: [B.makeChoga], gap: 14 }, landmarks: [B.makeChoga], cars: [makeCar], engine: base('ww2').engine, wagon: base('ww2').wagon, dirt: true,
}, o);

const MIG_ALLEY: GreatBattle = {
  id: 'alley', name: 'MiG Alley', years: '1950–53', line: 'Korea, 1950 to 1953: the first war between jets',
  missions: [
    alley({ id: 'alley-7', title: 'The Bridges at Sinuiju', date: '9 November 1950', year: 1950, plane: 'panther', biome: 'coast', time: 0.12, weather: 0.15,
      brief: 'Chinese troops are crossing the Yalu, and the Navy has been sent to cut the bridges at its mouth. The Skyraiders carry the bombs, and your Panthers must keep the MiGs off them. No Navy pilot has shot one down yet. When it is over, find your ship.',
      goals: [raiders(10, 'A MIG', 'MIGS'), land('deck')], age: {},
      fight: { thirst: 0.6, wing: 2, foes: 2, charge: 'skyraider', raid: { who: ['mig15'], hp: 2, size: 2, speed: 42, guard: 'THE SKYRAIDERS', bear: 8, hunters: true }, radio: ['MIGS COMING ACROSS THE RIVER', 'SKYRAIDERS ARE STARTING THEIR DIVE', 'ONE ON YOUR TAIL, BREAK'] } }),
    alley({ id: 'alley-1', title: 'First Sabres', date: '17 December 1950', year: 1950, plane: 'f86', biome: 'alpine', time: 0.08,
      brief: 'The MiG-15 outclasses everything the United Nations has in Korea, so the newest American fighter has been hurried across the Pacific. Today Sabres meet MiGs for the first time. Win it.',
      goals: [kill('plane', 8)], age: {}, fight: { thirst: 0.6, wing: 1 } }),
    alley({ id: 'alley-2', title: 'Black Thursday', date: '12 April 1951', year: 1951, plane: 'f86', biome: 'forest', time: 0.14,
      brief: 'Forty-eight Superfortresses are on their way to the bridges over the Yalu, in formation and in daylight, as if it were 1945. The MiGs are waiting on the far bank. Stay ahead of the bombers.',
      goals: [raiders(14, 'A MIG', 'MIGS')], age: { biomes: ['forest', 'alpine'] },
      fight: { thirst: 0.6, wing: 1, charge: 'b29', raid: { who: ['mig15'], hp: 2, size: 3, speed: 44, guard: 'THE B-29s', bear: 9, hunters: true }, radio: ['DUST AT ANTUNG: THEY ARE TAKING OFF', 'MIGS, TWELVE O’CLOCK HIGH', 'BIG FRIENDS ARE UNDER ATTACK'] } }),
    alley({ id: 'alley-3', title: 'Low and Slow', date: 'Summer 1951', year: 1951, plane: 'skyraider', biome: 'forest', time: 0.18,
      brief: 'Below the jets there is another war. The big propeller-driven Skyraider can carry more than a wartime four-engined bomber often did, and wait about to use it. Hit the guns, the tanks and the fuel along the valley.',
      goals: [kill('aagun', 3), kill('tank', 3), kill('depot', 3)], age: { biomes: ['forest', 'farmland'] }, fight: { thirst: 0.6, wing: 1, foes: 2 } }),
    alley({ id: 'alley-4', title: 'The Meteors', date: '29 August 1951', year: 1951, plane: 'meteor', biome: 'forest', time: 0.1, weather: 0.25,
      brief: 'The Australians of 77 Squadron have swapped their Mustangs for British jets. The Meteor is strong and has four cannon, but the MiG climbs faster and turns better up high. This is their first meeting.',
      goals: [kill('plane', 8), kill('ace', 1)], age: {}, fight: { thirst: 0.6, wing: 2 } }),
    alley({ id: 'alley-5', title: 'From the Other Bank', date: '23 October 1951', year: 1951, plane: 'mig15', biome: 'farmland', time: 0.12,
      brief: 'Now see it from the other cockpit. B-29s are coming in daylight for the new airfield at Namsi. After today they will only ever come at night. You are a Soviet pilot, and officially you are not here.',
      goals: [raiders(8, 'A B-29', 'B-29s'), kill('plane', 2)],
      age: { rivals: foes(['f86'], 'b29'), aces: ['YALU KID', 'BIG TEX', 'SILVER FOX'], targets: [{ kind: 'building', share: 1, make: B.makeChoga }], landmarks: [makeHangar] },
      fight: { home: true, thirst: 0.6, wing: 2, props: [{ make: makeHangar, every: 12, r: 9, near: 70 }], raid: { who: ['b29'], hp: 7, size: 2, speed: 24, guard: 'NAMSI', bear: 6 }, radio: ['SUPERFORTRESSES, COURSE NAMSI', 'SABRES ON THE FAR SIDE'] } }),
    alley({ id: 'alley-8', title: 'The Dam', date: '23 June 1952', year: 1952, plane: 'f84', biome: 'forest', time: 0.2,
      brief: 'The truce talks are going nowhere, so tonight North Korea is to lose its electricity. Navy Panthers have just been over the guns around the Suiho dam, and some are still firing. Leave the dam alone. It is the power stations below it that you want.',
      goals: [kill('aagun', 2), kill('power', 3, ['A POWER STATION', 'POWER STATIONS'])], age: { targets: [{ kind: 'aagun', share: 1 }, { kind: 'depot', share: 4 }, { kind: 'building', share: 7, make: B.makeChoga }] },
      fight: { thirst: 0.6, wing: 2, foes: 3.4, prize: { key: 'power', make: B.makeDam, kind: 'factory', hp: 3, score: 600, cry: '⚡ DAM AHEAD: BOMB THE POWER STATION!' } } }),
    alley({ id: 'alley-6', title: 'The Honchos', date: 'Spring 1953', year: 1953, plane: 'f86', biome: 'alpine', time: 0.36,
      brief: 'The Americans called the best MiG pilots honchos, from the Japanese for squad leader, and guessed they were Russians. They were right. Meet their wingmen, land, and then take on two of them at dusk.',
      goals: [kill('plane', 6), land(), kill('ace', 2)], age: {}, fight: { thirst: 0.6, wing: 1 } }),
  ],
  history: {
    when: 'November 1950 – July 1953', where: 'North-west Korea, along the Yalu river', between: 'United Nations air forces, mostly American, against Chinese, Soviet and North Korean pilots',
    story: [
      'MiG Alley was what American pilots called the corner of North Korea next to the Chinese border. MiG-15s were based just across the Yalu, where the United Nations pilots were under orders not to follow. The MiGs could climb in safety, choose their moment, dive through and go home.',
      'The swept-wing MiG appeared in November 1950 and made every other fighter there out of date. The F-86 Sabre was rushed in, and on 17 December Bruce Hinton shot down the first MiG to fall to one. For the next two and a half years the two types fought each other at speeds and heights that nobody had fought at before.',
      'B-29s, which had burned Japan’s cities, could no longer live there by day. After heavy losses on 12 April and 23 October 1951, they went over to bombing by night.',
    ],
    figures: [['MiGs claimed by Sabres', '792'], ['Sabres lost in the air, as announced', '78'], ['Later estimates of the ratio', 'From about 2:1 to 6:1, not 10:1'], ['B-29s over Namsi', '8 or 9 sent, most lost or badly damaged']],
    facts: [
      'On 9 November 1950 William Amen, flying a Panther from the carrier Philippine Sea, shot down a MiG-15 during an attack on the Sinuiju bridges. It was the first MiG to fall to the Navy. An Air Force pilot had claimed one the day before, but later research suggests that it got away.',
      'On 23 June 1952, 35 Panthers attacked the guns around the Suiho dam, then Skyraiders bombed its power station, and 79 Thunderjets followed within the hour. That and raids on other dams wrecked nine tenths of the plants, and North Korea was without electricity for about two weeks.',
      'Soviet pilots flew many of the MiGs in Chinese or North Korean markings. Both sides kept quiet about it for decades.',
      'The Americans claimed ten MiGs for every Sabre. Later American reviews cut that sharply, and against Soviet pilots it may have been close to even.',
      '77 Squadron’s Meteors first fought MiGs on 29 August 1951. After a hard battle on 1 December they were moved to attacking ground targets.',
    ],
    honest: 'The ace names are American nicknames or invented. Suiho was one dam and not three, and no MiG came up to defend it that day, so you will meet only a few. The escorts stay much closer to the bombers than they did, and the MiGs come head-on because everything in this game does.',
    links: [['Wikipedia: the Panther in Korea', 'https://en.wikipedia.org/wiki/Grumman_F9F_Panther'], ['Wikipedia: attack on the Sui-ho Dam', 'https://en.wikipedia.org/wiki/Attack_on_the_Sui-ho_Dam'], ['Air & Space Forces Magazine: MiG Alley', 'https://www.airandspaceforces.com/article/0410alley/'], ['HistoryNet: showdowns in MiG Alley', 'https://historynet.com/showdowns-mig-alley/'], ['Korean War Educator: Black Tuesday', 'https://thekwe.org/topics/b29s/b29_black_tuesday/p_b29_black_tuesday.htm'], ['Australian War Memorial: 77 Squadron', 'https://www.awm.gov.au/wartime/86/article-five'], ['Smithsonian: the F-86', 'https://www.smithsonianmag.com/military-aviation/north-american-f-86-sabre-180975841/'], ['Air combat losses since 1945', 'https://en.wikipedia.org/wiki/Post%E2%80%93World_War_II_air-to-air_combat_losses']],
  },
};

// ---------------------------------------------------------------- El Mansoura, 1973

const delta = (o: Order): Mission => fly('coldwar', {
  rivals: foes(['f4', 'a4'], 'f4'), rival: { hp: 2, score: 180, speed: 58 }, aces: ['THE LEADER', 'KURNASS ONE', 'THE VETERAN'], boss: none,
  targets: [{ kind: 'building', share: 5, make: B.makeDeltaHouses }, { kind: 'building', share: 1, make: makeBuilding }],
  town: { houses: [B.makeDeltaHouses], gap: 19 }, landmarks: [B.makeMosque], cars: [S.makeFinCar, makeCar], dirt: true,
}, o);
const PALMS: Prop = { make: B.makePalms, every: 3, r: 8 };
const SHELTERS: Prop = { make: B.makeShelter, every: 7, r: 13, near: 80, level: true };

const MANSOURA: GreatBattle = {
  id: 'mansoura', name: 'El Mansoura', years: '1973', line: 'The Nile delta, 14 October 1973: fifty-three minutes',
  missions: [
    delta({ id: 'mansoura-1', title: 'Phantoms from the Sea', date: '14 October 1973, 15:15', year: 1973, plane: 'mig21', biome: 'delta', time: 0.24,
      brief: 'Observers on the coast report twenty Phantoms coming in over Port Said. It is a lure, to draw your fighters away from their base. Take off, and break up the first wave.',
      goals: [kill('plane', 8)], age: {}, fight: { home: true, thirst: 0.6, wing: 2, props: [PALMS] } }),
    delta({ id: 'mansoura-2', title: 'The Air Base', date: '14 October 1973, 15:30', year: 1973, plane: 'mig21', biome: 'delta', time: 0.27,
      brief: 'Now the real attack: Phantoms and Skyhawks, low over the fields from three directions, heading for the runways. Hit them before they get there. Bombs that are dropped early have failed as surely as bombs that never came.',
      goals: [raiders(14, 'A STRIKE AIRCRAFT', 'STRIKE AIRCRAFT')], age: {},
      fight: { home: true, thirst: 0.6, wing: 2, props: [PALMS, SHELTERS], raid: { who: ['f4', 'a4'], hp: 2, size: 3, speed: 38, guard: 'THE BASE', bear: 10 }, radio: ['LOW OVER THE CANAL, COMING FAST', 'SECOND WAVE FROM BALTIM', 'THEY ARE LINED UP ON THE RUNWAY'] } }),
    delta({ id: 'mansoura-3', title: 'Fifty-three Minutes', date: '14 October 1973, 16:00', year: 1973, plane: 'mig21', biome: 'delta', time: 0.32,
      brief: 'It has been going on for longer than anyone thought an air battle could. Pilots land, refuel and rearm in minutes, and go straight back. Do the same, and stay up until the last of them turns for home.',
      goals: [raiders(8, 'A STRIKE AIRCRAFT', 'STRIKE AIRCRAFT'), land(), raiders(8, 'A STRIKE AIRCRAFT', 'STRIKE AIRCRAFT'), kill('ace', 1)], age: {},
      fight: { home: true, thirst: 0.75, wing: 2, props: [PALMS, SHELTERS], raid: { who: ['f4', 'a4'], hp: 2, size: 3, speed: 40, guard: 'THE BASE', bear: 10 }, radio: ['ANOTHER WAVE, SAME DIRECTION', 'THIRTY MINUTES, AND STILL THEY COME'] } }),
  ],
  history: {
    when: '14 October 1973', where: 'The Nile delta, northern Egypt', between: 'Egypt against Israel, in the October War, also called the Yom Kippur or Ramadan War',
    story: [
      'On 6 October 1973 Egypt and Syria attacked Israeli forces in Sinai and on the Golan Heights, land that Israel had held since 1967. Eight days in, the Israeli Air Force set out to put the air bases of the delta out of action, Mansoura above all.',
      'By the Egyptian account more than a hundred Phantoms and Skyhawks came in several waves, and 62 MiG-21s went up to meet them. The fighting lasted about 53 minutes, extraordinarily long for jets, with MiGs landing, refuelling and taking off again while it went on.',
      'The two sides have never agreed about it. Egypt keeps 14 October as its Air Force Day. Israeli writers describe a much smaller affair, and some do not treat it as a separate battle at all.',
    ],
    figures: [['Length', 'About 53 minutes'], ['Egyptian fighters', '62 MiG-21s, by the Egyptian account'], ['Israeli aircraft lost', '17 by the Egyptian claim; 1 to 5 in other accounts'], ['Egyptian aircraft lost', 'About 6 by the Egyptian account']],
    facts: [
      'Egypt moved its Air Force Day from 2 November to 14 October because of this battle.',
      'The Egyptian air force was commanded by Hosni Mubarak, who became president eight years later.',
      'One Egyptian pilot, Mohamed Adoub, says that he shot down a Phantom from so close that the wreckage brought his own MiG down.',
    ],
    honest: 'You fly on the Egyptian side because most of the detailed accounts are Egyptian; the game does not say whose figures are right. The ace is invented, and the numbers you shoot down are a game’s numbers.',
    links: [['Wikipedia: Air battle of Mansoura', 'https://en.wikipedia.org/wiki/Air_battle_of_Mansoura'], ['ACIG: an account from both sides', 'https://acig.org/artman/publish/article_266.shtml']],
  },
};

export const GREAT_BATTLES: GreatBattle[] = [SAINT_MIHIEL, BRITAIN, MIDWAY, KURSK, MIG_ALLEY, MANSOURA];
export const BATTLE_MISSIONS: Mission[] = GREAT_BATTLES.flatMap((b) => b.missions);

/** The most that may get through, or the most hits that may be taken, for gold and for silver. */
export function limitsOf(m: Mission): [number, number] {
  const bear = m.battle?.raid?.bear;
  return bear ? [Math.floor((bear - 1) * 0.2), Math.floor((bear - 1) * 0.5)] : [1, 2];
}
export function battleMedal(m: Mission, through: number, hits: number): 1 | 2 | 3 {
  const [gold, silver] = limitsOf(m), n = m.battle?.raid ? through : hits;
  return n <= gold ? 3 : n <= silver ? 2 : 1;
}
/** The same as words: [gold, silver, bronze]. */
export function termsOf(m: Mission): [string, string, string] {
  const [gold, silver] = limitsOf(m), raid = m.battle?.raid;
  if (raid) return [gold ? `up to ${gold} get through` : 'nobody gets through', `up to ${silver}`, 'any win'];
  return [`hit no more than ${gold === 1 ? 'once' : `${gold} times`}`, 'twice', 'any win'];
}

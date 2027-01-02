import * as THREE from 'three';
import { seeded } from '../peace';
import { Building, Fitter, room, zoneBox, zoneCyl, type Coat, type Room } from './rooms';
import type { Way } from './route';
import { COMMON, shopOf, type Front } from './shops';
import type { Look } from './surfaces';

/**
 * The shape of the Giant Mall: ten times as large as any that was ever built, 4.6 kilometres from the front
 * door to the far side of the car park. x is across (to the right as one flies in), h is up from the street
 * and s is along, from the front doors.
 */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

export type Zone = 'lot' | 'entry' | 'main' | 'toys' | 'store' | 'shops' | 'books' | 'volts' | 'food' | 'foyer' | 'cinema' | 'hall' | 'arcade' | 'ice' | 'tower' | 'play' | 'market' | 'dock' | 'garage' | 'out';
export const NAMES: Record<Zone, string> = {
  lot: 'THE CAR PARK', entry: 'THE FRONT DOORS', main: 'MAIN STREET', toys: 'TOY PLANET', store: 'THE EMPORIUM', shops: 'FASHION GALLERY', books: 'CHAPTER & VERSE', volts: 'VOLT CITY', food: 'THE FOOD COURT', foyer: 'CINEMA FOYER', cinema: 'SCREEN ONE',
  hall: 'WEST HALL', arcade: 'PIXEL PALACE', ice: 'THE ICE RINK', tower: 'THE CLOCK TOWER', play: 'PLAYLAND', market: 'FRESH MARKET', dock: 'LOADING DOCK', garage: 'THE GARAGE', out: 'OPEN AIR',
};

/** Twice round the clock tower, and up. */
const TOWER = { x: -290, s: 3130, r: 87, from: 116, rise: 108, turns: 2 };
const spiral = (): [number, number, number, number][] => Array.from({ length: TOWER.turns * 8 + 1 }, (_, i) => { const a = (i / 8) * 2 * Math.PI; return [TOWER.x + Math.cos(a) * TOWER.r, TOWER.from + (i / 8) * TOWER.rise, TOWER.s + Math.sin(a) * TOWER.r, 20]; });

const at = (list: [number, number, number, number, Zone?][]): Way<Zone>['stops'] => list.map(([x, h, s, r, z]) => [x, h, -s, r, 1, z]);
const WAYS: Way<Zone>[] = [
  { id: 'lot', open: true, next: [1], stops: at([[40, 74, -640, 24, 'lot'], [30, 64, -480, 24], [10, 52, -330, 24], [0, 44, -190, 22], [0, 36, -70, 19], [0, 32, 30, 18]]) },
  { id: 'main', next: [2, 3], stops: at([
    [0, 32, 30, 18, 'entry'], [0, 34, 100, 24, 'main'], [-30, 42, 180, 26], [18, 32, 260, 26], [44, 62, 350, 24], [-10, 86, 440, 26], [-42, 94, 530, 24], [0, 70, 620, 26], [40, 40, 700, 26], [20, 30, 780, 24], [44, 27, 850, 20], [92, 27, 885, 17],
    [140, 28, 886, 20, 'toys'], [196, 40, 860, 24], [262, 56, 832, 26], [326, 52, 862, 26], [342, 42, 940, 24], [336, 37, 1010, 18], [335, 36, 1053, 16],
    [332, 36, 1110, 22, 'store'], [316, 34, 1200, 24], [290, 34, 1290, 24], [240, 34, 1334, 22], [208, 36, 1290, 20], [214, 60, 1225, 17], [222, 92, 1165, 17], [238, 118, 1115, 20], [290, 124, 1096, 22], [360, 122, 1126, 24], [392, 120, 1200, 24], [362, 122, 1290, 24], [296, 121, 1344, 20], [275, 120, 1396, 16],
    [275, 124, 1440, 24, 'shops'], [275, 126, 1470, 24]]) },
  { id: 'books', next: [4], stops: at([[275, 126, 1470, 24, 'shops'], [250, 125, 1500, 22], [203, 121, 1540, 19], [177, 118, 1584, 16], [172, 118, 1640, 18, 'books'], [146, 116, 1700, 18], [194, 120, 1770, 18], [146, 118, 1840, 18], [180, 120, 1890, 16], [190, 120, 1925, 16], [204, 122, 1965, 22, 'food'], [240, 126, 2005, 24], [275, 128, 2045, 26]]) },
  { id: 'volts', next: [4], stops: at([[275, 126, 1470, 24, 'shops'], [300, 125, 1500, 22], [347, 121, 1540, 19], [373, 118, 1584, 16], [378, 118, 1640, 18, 'volts'], [404, 116, 1700, 18], [356, 120, 1770, 18], [404, 118, 1840, 18], [370, 120, 1890, 16], [360, 120, 1925, 16], [346, 122, 1965, 22, 'food'], [310, 126, 2005, 24], [275, 128, 2045, 26]]) },
  { id: 'feast', next: [5, 6], stops: at([
    [275, 128, 2045, 26, 'food'], [304, 126, 2074, 26], [352, 122, 2120, 26], [372, 118, 2180, 26], [334, 114, 2246, 24], [260, 112, 2266, 24], [170, 111, 2250, 22], [100, 111, 2240, 19], [63, 111, 2239, 16], [0, 112, 2238, 22, 'foyer'], [-70, 114, 2238, 20], [-134, 117, 2237, 17],
    [-200, 128, 2236, 24, 'cinema'], [-280, 124, 2226, 26], [-356, 110, 2232, 24], [-404, 100, 2272, 22], [-418, 97, 2330, 18], [-418, 96, 2374, 16], [-408, 98, 2420, 22, 'hall'], [-366, 100, 2456, 24], [-332, 100, 2482, 24], [-322, 100, 2512, 24]]) },
  { id: 'arcade', next: [7], stops: at([[-322, 100, 2512, 24, 'hall'], [-334, 100, 2546, 22], [-374, 98, 2585, 19], [-398, 96, 2630, 16], [-400, 96, 2690, 17, 'arcade'], [-400, 96, 2800, 17], [-398, 97, 2900, 17], [-395, 96, 2960, 16], [-392, 99, 3012, 17], [-372, 101, 3036, 18, 'tower'], [-330, 104, 3045, 20], [-286, 106, 3046, 20], [-242, 108, 3057, 20], [-213, 112, 3092, 20], [-203, 116, 3130, 20]]) },
  { id: 'ice', next: [7], stops: at([[-322, 100, 2512, 24, 'hall'], [-310, 100, 2546, 22], [-254, 98, 2576, 19], [-205, 97, 2614, 16], [-199, 95, 2664, 17, 'ice'], [-164, 82, 2730, 24], [-232, 78, 2810, 24], [-160, 84, 2885, 24], [-184, 94, 2945, 17], [-190, 97, 2985, 16], [-192, 101, 3030, 20, 'tower'], [-196, 108, 3080, 20], [-203, 116, 3130, 20]]) },
  { id: 'climb', next: [8], stops: at([
    ...spiral().map((p, i): [number, number, number, number, Zone?] => (i ? p : [...p, 'tower'])), [-202, 331, 3192, 19], [-201, 329, 3252, 17], [-201, 327, 3292, 17],
    [-208, 320, 3344, 26, 'play'], [-250, 300, 3400, 28], [-318, 264, 3440, 28], [-360, 226, 3500, 28], [-338, 190, 3566, 28], [-276, 160, 3596, 26], [-200, 128, 3608, 24], [-142, 98, 3644, 21], [-119, 78, 3696, 17], [-119, 76, 3740, 16]]) },
  { id: 'market', next: [9], stops: at([
    [-119, 76, 3740, 16, 'market'], [-119, 75, 3800, 18], [-118, 75, 3866, 18], [-91, 78, 3922, 20], [-64, 76, 3978, 18], [-62, 75, 4050, 18], [-60, 75, 4106, 17], [-60, 70, 4140, 20, 'dock'], [-60, 46, 4190, 20], [-60, 30, 4240, 17], [-60, 28, 4268, 16],
    [-66, 28, 4304, 17, 'garage'], [-110, 28, 4360, 18], [-200, 28, 4400, 18], [-262, 28, 4460, 18], [-236, 28, 4540, 18], [-184, 27, 4600, 17], [-170, 27, 4650, 16]]) },
  { id: 'out', open: true, next: [], stops: at([[-170, 27, 4650, 16, 'out'], [-170, 34, 4720, 20], [-166, 44, 4800, 20], [-160, 60, 4900, 20], [-150, 100, 5090, 20]]) },
];
/** Where the finish stands, out on the road behind. */
export const GATE = 4800, GATE_X = -166;

const CREAM: Coat = ['gilt', 0xefe6d2], WALL: Coat = ['plain', 0xe9e1d0], MARBLE: Coat = ['marble', 0xe6dccb], ROOF: Coat = ['coffer', 0xeae2d0], SKY: Coat = ['skylight', 0x5d7f95], GREY: Coat = ['concrete', 0x9b9a94], OAK: Coat = ['oak', 0x94642f], WHITE: Coat = ['plain', 0xf0eee6];
const door = (id: string, zone: Zone, x: number, [h0, h1]: [number, number], s: [number, number], wall = CREAM, floor = MARBLE, roof = ROOF): Room => room(id, zone, [x - 23, x + 23], [h0, h1], s, wall, floor, roof);
export const ROOMS: Room[] = [
  room('entry', 'entry', [-46, 46], [0, 62], [-12, 66], CREAM, MARBLE, ROOF),
  room('main', 'main', [-95, 95], [0, 182], [52, 980], WALL, MARBLE, SKY),
  room('toysin', 'toys', [86, 120], [4, 50], [862, 908], ['plain', 0xe8b53a], ['check', 0xd94a34], ['plain', 0x2f7fb8]),
  room('toys', 'toys', [110, 400], [0, 112], [760, 1044], ['plain', 0x3f9fc4], ['check', 0xf0d68a], ROOF),
  room('toysout', 'toys', [312, 358], [14, 58], [1030, 1076], CREAM, MARBLE, ROOF),
  room('dept1', 'store', [140, 430], [0, 72], [1062, 1390], CREAM, MARBLE, ROOF),
  room('well', 'store', [176, 264], [60, 94], [1120, 1250], ['plain', 0xd8c49a], MARBLE, ROOF),
  room('dept2', 'store', [140, 430], [84, 166], [1062, 1390], ['gilt', 0xdfe6de], ['parquet', 0xb98a55], ROOF),
  door('deptout', 'store', 275, [98, 142], [1376, 1416]),
  room('shops', 'shops', [60, 470], [86, 176], [1402, 1580], WALL, MARBLE, SKY),
  door('booksin', 'books', 175, [96, 140], [1566, 1600], OAK, ['carpet', 0x2f5d4f], OAK),
  room('books', 'books', [80, 262], [84, 172], [1586, 1900], OAK, ['carpet', 0x2f5d4f], ['coffer', 0xcdb78c]),
  door('booksout', 'books', 190, [98, 142], [1886, 1944], OAK, ['carpet', 0x2f5d4f], OAK),
  door('voltsin', 'volts', 375, [96, 140], [1566, 1600], ['steel', 0x5b6b78], ['concrete', 0x6c7780], ['steel', 0x5b6b78]),
  room('volts', 'volts', [288, 470], [84, 172], [1586, 1900], ['steel', 0x4c5b68], ['marble', 0x8fa0aa], ['steel', 0x394650]),
  door('voltsout', 'volts', 360, [98, 142], [1886, 1944], ['steel', 0x5b6b78], ['concrete', 0x6c7780], ['steel', 0x5b6b78]),
  room('food', 'food', [76, 474], [68, 196], [1930, 2300], ['brick', 0xb5694a], ['check', 0xe9dcc2], SKY),
  room('foyerin', 'foyer', [36, 90], [88, 134], [2216, 2262], ['plain', 0x8c2f2b], ['carpet', 0x8c2f2b], ROOF),
  room('foyer', 'foyer', [-116, 50], [76, 156], [2150, 2330], ['plain', 0x8c2f2b], ['carpet', 0x8c2f2b], ROOF),
  room('cinein', 'cinema', [-164, -104], [94, 140], [2214, 2260], ['cloth', 0x6e1f1c], ['carpet', 0x8c2f2b], ['plain', 0x3a2420]),
  room('cinema', 'cinema', [-462, -150], [56, 192], [2120, 2366], ['cloth', 0x6e1f1c], ['carpet', 0x5a2320], ['plain', 0x2a2322]),
  door('cineout', 'cinema', -418, [74, 118], [2352, 2396], ['cloth', 0x6e1f1c], ['carpet', 0x8c2f2b], ['plain', 0x3a2420]),
  room('hall', 'hall', [-462, -120], [60, 152], [2382, 2626], WALL, MARBLE, ROOF),
  door('arcin', 'arcade', -400, [74, 118], [2612, 2664], ['plain', 0x1f2a36], ['carpet', 0x1f4a5c], ['plain', 0x1f2a36]),
  room('arcade', 'arcade', [-456, -344], [66, 134], [2650, 2964], ['plain', 0x22303d], ['carpet', 0x1f4a5c], ['plain', 0x18222c]),
  door('arcout', 'arcade', -395, [74, 118], [2950, 3014], ['plain', 0x1f2a36], ['carpet', 0x1f4a5c], ['plain', 0x1f2a36]),
  door('icein', 'ice', -200, [74, 118], [2612, 2664], ['plain', 0xd6e6ea], MARBLE, ROOF),
  room('ice', 'ice', [-320, -70], [52, 152], [2650, 2964], ['plain', 0xcfe2e8], ['rink', 0xdcf0f6], ['steel', 0xc8d3d6]),
  door('iceout', 'ice', -190, [74, 118], [2950, 3014], ['plain', 0xd6e6ea], MARBLE, ROOF),
  room('tower', 'tower', [-420, -160], [60, 424], [3000, 3260], WALL, MARBLE, SKY),
  door('towerout', 'tower', -201, [306, 352], [3246, 3294]),
  room('play', 'play', [-430, 60], [40, 410], [3280, 3710], ['mural', 0x2f86b4], ['check', 0x8fbf6a], SKY),
  door('marketin', 'market', -119, [54, 98], [3696, 3764], WHITE, MARBLE, ROOF),
  room('market', 'market', [-330, 70], [48, 130], [3750, 4096], WHITE, ['tiles', 0xe8e6de], ['steel', 0xdfe3e0]),
  door('dockin', 'dock', -60, [52, 98], [4082, 4130], GREY, GREY, GREY),
  room('dock', 'dock', [-130, 10], [2, 116], [4116, 4262], ['brick', 0xa06048], GREY, ['steel', 0x9aa09c]),
  door('garagein', 'garage', -60, [6, 50], [4248, 4290], GREY, GREY, GREY),
  room('garage', 'garage', [-420, 120], [2, 54], [4276, 4650], GREY, ['concrete', 0x7d7d79], GREY),
  door('garageout', 'garage', -170, [4, 50], [4636, 4674], GREY, GREY, GREY),
];
/** What one sees from outside: blocks, each from and to in x and s, and how high. */
export const BLOCKS: { x0: number; x1: number; s0: number; s1: number; top: number }[] = [
  { x0: -476, x1: 486, s0: 0, s1: 2990, top: 206 }, { x0: -440, x1: -140, s0: 2990, s1: 3270, top: 442 }, { x0: -446, x1: 76, s0: 3270, s1: 3724, top: 428 }, { x0: -446, x1: 136, s0: 3724, s1: 4660, top: 146 },
];

/** The roller coaster in Playland: where its track is after such a part of a round, and which way it goes. */
function coaster(k: number, out: V3): number {
  const a = k * 2 * Math.PI;
  out.set(-185 + Math.cos(a) * 214, 140 - Math.sin(a * 3) * 38, -(3495 + Math.sin(a) * 180));
  return Math.atan2(-Math.sin(a) * 214, -Math.cos(a) * 180);
}
/** The toy train goes round in the toy shop. */
function toyTrain(k: number, out: V3): number {
  const a = k * 2 * Math.PI;
  out.set(262 + Math.cos(a) * 46, 3, -(946 + Math.sin(a) * 46));
  return Math.atan2(-Math.sin(a), -Math.cos(a));
}

const GOLD = 0xd8a84a, BLACK = 0x24262a, RED = 0xc23a2c, ORANGE = 0xe8863a, YELLOW = 0xf0c040, GREEN = 0x4f9a52, TEAL = 0x2f9a94, BLUE = 0x2f6fb0, LINEN = 0xf3efe4, WOOD = 0x8a5f38;
/** The colours of the house. */
const GAY = [RED, ORANGE, YELLOW, GREEN, TEAL, BLUE, LINEN] as const;

/** Which way a shop front looks: along x or along s. */
type Side = 'x+' | 'x-' | 's+' | 's-';
class Mason extends Fitter {
  fronts: Front[] = [];
  private next = 0;
  /** One more shop, each with a name, a window and colours of its own; x and s are the middle of its foot. */
  shop(x: number, y: number, s: number, side: Side, w: number, h: number, room: string, name?: string): this {
    const shop = name ? shopOf(name) : this.next++ % COMMON, n: [number, number] = side === 'x+' ? [1, 0] : side === 'x-' ? [-1, 0] : side === 's+' ? [0, -1] : [0, 1];
    this.fronts.push({ x, y, z: -s, nx: n[0], nz: n[1], w, h, shop, room, window: true });
    return this;
  }
  /** Only the name, lit. */
  sign(x: number, y: number, s: number, side: Side, w: number, room: string, name: string): this {
    this.shop(x, y, s, side, w, w / 4, room, name);
    this.fronts[this.fronts.length - 1].window = false;
    return this;
  }
}

/** Everything in it. */
function fit(): Mason {
  const f = new Mason(), rnd = seeded('the giant mall'), pick = <T>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)];
  const turn = (x: number, s: number, yaw: number) => { const c = Math.cos(yaw), n = Math.sin(yaw); return (u: number, w: number): [number, number] => [x + u * c + w * n, s + u * n - w * c]; };
  // ---- what is needed again and again
  const palm = (x: number, y: number, s: number, high = 30): void => {
    f.cyl('marble', 0xd9cfbb, x, y, s, 5, 6, { r1: 6 }).cyl('plain', 0x6f5334, x, y + 6, s, 1.2, high - 9, { r1: 0.8 });
    for (let i = 0; i < 10; i++) { const a = i * 0.628; f.box('plain', i % 2 ? 0x3f7a46 : 0x5a9450, x + Math.sin(a) * 6, y + high - 3.4 - (i % 3) * 0.9, s - Math.cos(a) * 6, 2.4, 0.2, 13, { yaw: -a + Math.PI, tip: -0.42, ghost: true }); }
  };
  const bench = (x: number, y: number, s: number, yaw = 0): void => { f.box('planks', 0xb98d58, x, y + 4, s, 6, 1, 20, { yaw }).box('steel', 0x4a5258, x, y, s, 4, 4, 14, { yaw }); };
  const bin = (x: number, y: number, s: number): void => { f.cyl('steel', 0x6b767c, x, y, s, 2.4, 8).ball('brass', GOLD, x, y + 8, s, 2.3, 1.6, 2.3, { ghost: true }); };
  const column = (x: number, y0: number, y1: number, s: number, r: number, look: Look = 'marble', color = 0xe9dfcc): void => { f.cyl(look, color, x, y0, s, r, y1 - y0).cyl('brass', GOLD, x, y0, s, r * 1.35, 2.4).cyl('brass', GOLD, x, y1 - 2.4, s, r * 1.35, 2.4); };
  const lights = (room: string, x: number, y: number, s: number, far: number, color = 0xffe0b4, k = 1.1, r = 2.6): void => { f.ball('lamp', 0xffe6c0, x, y - 1, s, r, 1.5, r, { ghost: true }).lamp(room, x, y - 6, s, far, color, k); };
  const car = (x: number, y: number, s: number, yaw: number, color: number): void => {
    const to = turn(x, s, yaw), b = (look: Look, c: number, u: number, v: number, w: number, a: number, h: number, d: number, ghost = false): void => { const [px, ps] = to(u, w); f.box(look, c, px, y + v, ps, a, h, d, { yaw, ghost }); };
    b('paint', color, 0, 2.6, 0, 18, 6, 44); b('paint', color, 0, 8.6, -2, 16, 5.4, 22); b('glass', 0x9fb6c4, 0, 9, -2, 16.4, 3.8, 22.4, true); b('steel', 0xb8bcbc, 0, 2.2, 22.2, 17, 1.8, 1, true); b('steel', 0xb8bcbc, 0, 2.2, -22.2, 17, 1.8, 1, true);
    for (const q of [-1, 1]) { b('lamp', 0xffe9c0, q * 6.5, 5, 22.1, 3.4, 2, 0.6, true); b('neon', 0xc02818, q * 6.5, 5.4, -22.1, 3.6, 1.6, 0.6, true); for (const w of [-13, 13]) { const [px, ps] = to(q * 8.2, w); f.cyl('plain', 0x1c1d20, px, y + 3.6, ps, 3.6, 2.6, { axis: 'x', yaw, ghost: true }).cyl('steel', 0xaab0b2, px, y + 3.6, ps, 1.9, 2.9, { axis: 'x', yaw, ghost: true }); } }
  };
  const figure = (x: number, y: number, s: number, yaw: number, dress: number, high = 20): void => { // a mannequin
    const k = high / 20, skin = 0xe6ddd0;
    f.cyl('steel', 0x8a9094, x, y, s, 3.4 * k, 0.8, { ghost: true }).cyl('cloth', dress, x, y + 5 * k, s, 3 * k, 6.4 * k, { r1: 1.5 * k }).cyl('cloth', dress, x, y + 11 * k, s, 1.6 * k, 4.6 * k, { r1: 2.3 * k }).ball('plain', skin, x, y + 18.6 * k, s, 1.3 * k, 1.7 * k, 1.3 * k).cyl('plain', skin, x, y + 15.4 * k, s, 0.6 * k, 2 * k, { ghost: true });
    for (const q of [-1, 1]) { const [ax, as] = turn(x, s, yaw)(q * 2.7 * k, 0); f.cyl('plain', skin, ax, y + 8.6 * k, as, 0.5 * k, 6.6 * k, { ghost: true }); const [lx, ls] = turn(x, s, yaw)(q * 1.1 * k, 0); f.cyl('plain', skin, lx, y + 0.8, ls, 0.6 * k, 5 * k, { ghost: true }); }
  };
  const table = (x: number, y: number, s: number, seat: number): void => {
    f.cyl('plain', LINEN, x, y + 8, s, 7, 1).cyl('steel', 0x8a9094, x, y, s, 1, 8).cyl('plain', pick([RED, YELLOW, LINEN]), x + 2, y + 9, s - 1, 1, 2.6, { r1: 1.3, ghost: true }).cyl('plain', 0xe9e4d8, x - 2.4, y + 9, s + 1, 2, 0.3, { ghost: true });
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.7; f.cyl('plain', seat, x + Math.cos(a) * 11, y + 4.4, s + Math.sin(a) * 11, 2.8, 1).cyl('steel', 0x8a9094, x + Math.cos(a) * 11, y, s + Math.sin(a) * 11, 0.6, 4.4, { ghost: true }); }
  };
  const shelf = (look: Look, color: number, x: number, y: number, s: number, w: number, h: number, d: number): void => { f.box(look, color, x, y, s, w, h, d).box('steel', 0xd9d6cb, x, y + h, s, w + 1, 1.2, d + 1).box('steel', 0x8a9094, x, y, s, w + 1, 1.6, d + 1, { ghost: true }); };
  const balloons = (room: string, x: number, y: number, s: number, high: number): void => {
    f.move('swing', room, x, y, s, { far: 0.12, rate: 0.5, phase: rnd() * 6 }, [zoneBox(x, y, s, 24 + high * 0.14, high + 12, 24 + high * 0.14)], () => {
      for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 5.6 : 0; f.ball('paint', GAY[i % 6], Math.cos(a) * r, high + (i % 3) * 3, Math.sin(a) * r, 3.4, 4.2, 3.4); }
      f.cyl('plain', 0xd9d4c6, 0, 0, 0, 0.2, high, { ghost: true }).box('plain', BLACK, 0, 0, 0, 3, 3, 3);
    });
  };
  const chandelier = (room: string, x: number, roof: number, s: number, drop: number, r: number): void => {
    f.move('swing', room, x, roof, s, { far: 0.05, rate: 0.4, phase: rnd() * 6 }, [zoneCyl(x, roof - drop - r * 0.5, s, r + drop * 0.05 + 1, drop + r * 0.5)], () => {
      f.cyl('brass', GOLD, 0, -drop, 0, 0.4, drop);
      for (const [k, h] of [[1, 0], [0.66, 0.4], [0.33, 0.8]]) { f.cyl('brass', GOLD, 0, -drop + r * h, 0, r * k, 1); const n = Math.round(14 * k); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; f.ball('lamp', 0xffe6c0, Math.cos(a) * r * k, -drop + r * h + 2, Math.sin(a) * r * k, 1.1, 1.5, 1.1, { ghost: true }); } }
      f.ball('glass', 0xffe9c4, 0, -drop, 0, r * 0.6, r * 0.45, r * 0.6);
    });
    f.lamp(room, x, roof - drop - 5, s, 130, 0xffdcae, 1.2);
  };
  /** A flight of moving stairs, from one height to another. */
  const stairs = (x: number, y0: number, s0: number, y1: number, s1: number, wide = 22): void => {
    const n = 22;
    for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, y = y0 + (y1 - y0) * k, s = s0 + (s1 - s0) * k, d = Math.abs(s1 - s0) / n + 0.4; f.box('steel', 0x7d868a, x, y - 4, s, wide - 3, 5, d); for (const q of [-1, 1]) f.box('glass', 0xa9cdd6, x + (q * wide) / 2, y - 1, s, 0.8, 9, d, { ghost: true }).box('plain', BLACK, x + (q * wide) / 2, y + 8, s, 1.8, 1.4, d, { ghost: true }); }
  };
  /** The edge of an upper floor: a slab, a glass parapet and a brass rail. It runs along s, or across. */
  const gallery = (x: number, y: number, s: number, w: number, d: number, edge: 1 | -1, along = true): void => {
    f.box('marble', 0xe2d8c4, x, y, s, w, 5, d);
    const [ex, es] = along ? [x + (edge * w) / 2, s] : [x, s + (edge * d) / 2], [gw, gd] = along ? [0.6, d] : [w, 0.6];
    f.box('glass', 0xa9cdd6, ex, y + 5, es, gw, 9, gd, { ghost: true }).box('brass', GOLD, ex, y + 14, es, along ? 1.4 : w, 1.2, along ? d : 1.4, { ghost: true }).box('neon', 0xffc98a, along ? ex + edge * 0.3 : ex, y + 1.6, along ? es : es + edge * 0.3, along ? 0.8 : w, 1, along ? d : 0.8, { ghost: true });
  };
  const shutter = (room: string, x: number, top: number, s: number, far = 13): void => {
    f.move('door', room, x, top, s, { far, rate: 0.45, phase: 0 }, [zoneBox(x, top - far, s, 46, far, 5)], () => { f.box('shutter', 0xaeb4b4, 0, 0, 0, 45.6, 40, 2).box('plain', YELLOW, 0, 0, 0, 45.7, 2.2, 2.8); });
  };

  // ---- the car park in front, at dusk
  for (let i = 0; i < 46; i++) { const q = i % 2 ? 1 : -1, row = Math.floor(i / 2) % 4, s = -70 - Math.floor(i / 8) * 88 - (i % 3) * 3; if (rnd() < 0.82) car(q * (74 + row * 56), 0, s, (rnd() < 0.5 ? 0 : Math.PI) + Math.PI / 2, pick([RED, BLUE, LINEN, 0x9aa4a8, YELLOW, GREEN, BLACK, TEAL])); }
  for (const s of [-120, -290, -460]) for (const q of [-1, 1]) f.cyl('steel', 0x5a646a, q * 46, 0, s, 1.4, 62, { r1: 0.9 }).box('steel', 0x5a646a, q * 40, 61, s, 14, 1.4, 1.4).ball('lamp', 0xffdca4, q * 34, 59.6, s, 3, 1.6, 3).lamp('out', q * 34, 56, s, 150, 0xffc98a, 1.5);
  for (const q of [-1, 1]) for (const s of [-24, -70, -116]) palm(q * 62, 0, s, 40);
  for (const q of [-1, 1]) f.box('marble', 0xd9cfbb, q * 53, 0, -7, 13, 74, 16).box('neon', 0xffb45e, q * 46.6, 2, -14.6, 1, 68, 1, { ghost: true }).lamp('out', q * 70, 30, -34, 120, 0xffc98a, 1.3).lamp('out', q * 190, 60, -46, 170, 0xffc98a, 1);
  f.box('marble', 0xd9cfbb, 0, 74, -7, 119, 12, 16).box('neon', 0xffb45e, 0, 73, -14.8, 92, 1, 1, { ghost: true }).sign(0, 94, -2, 's-', 220, 'out', 'THE GIANT MALL').lamp('out', 0, 110, -60, 220, 0xffd9a4, 1.2);
  for (const [i, x] of [-400, -290, -180, 180, 290, 400].entries()) f.sign(x, 62, -1.2, 's-', 84, 'out', ['TOY PLANET', 'THE EMPORIUM', 'PIXEL PALACE', 'PLAYLAND', 'FOOD COURT', 'FRESH MARKET'][i]).shop(x, 0, -0.8, 's-', 88, 54, 'out');

  // ---- through the front doors
  for (const q of [-1, 1]) { palm(q * 37, 0, 20, 28); f.box('steel', 0xaab0b2, q * 44.6, 0, -6, 2, 56, 2).box('glass', 0xa9cdd6, q * 36, 0, -7, 17, 52, 0.6, { ghost: true }); }
  for (const s of [10, 44]) for (const x of [-26, 26]) lights('entry', x, 62, s, 80);

  // ---- Main Street: three floors of shops under a glass roof
  for (const q of [-1, 1]) {
    for (const y of [58, 116]) gallery(q * 83, y, 516, 24, 926, q > 0 ? -1 : 1);
    for (let i = 0; i < 19; i++) for (const [n, y] of [0, 63, 121].entries()) {
      const s = 98 + i * 46;
      if (q > 0 && n === 0 && Math.abs(s - 885) < 46) continue; // the toy shop is open
      f.shop(q * 94.6, y, s, q > 0 ? 'x-' : 'x+', 41, n === 2 ? 50 : 48, 'main');
      f.box('marble', [0xd9cfbb, 0xc9b28a, 0xe9e1d0][n], q * 93.4, y, s + 23, 3.2, n === 2 ? 60 : 53, 4.4);
    }
    for (let i = 0; i < 20; i++) { const s = 76 + i * 46; for (const y of [57, 115]) lights('main', q * 83, y + 1, s, 84, 0xffe0b4, 0.95); if (i % 2) lights('main', q * 78, 176, s, 90, 0xffe6c8, 0.8); }
    for (let s = 122; s < 960; s += 92) { if (q < 0 || s !== 858) column(q * 69, 0, 58, s, 2.6); column(q * 69, 63, 116, s, 2.4), column(q * 69, 121, 182, s, 2.2); }
  }
  f.sign(94, 52, 885, 'x-', 44, 'main', 'TOY PLANET').lamp('main', 80, 44, 885, 80, 0xffd08a, 1.4);
  for (const x of [-69, -23, 23, 69]) for (const y of [0, 63, 121]) f.shop(x, y, 979.4, 's-', 41, 48, 'main');
  for (const y of [58, 116]) gallery(0, y, 968, 142, 24, -1, false);
  f.sign(0, 104, 53, 's+', 70, 'main', 'WELCOME').cyl('plain', LINEN, 0, 148, 53.4, 15, 1.4, { axis: 'z', ghost: true });
  for (const [s, y] of [[222, 58], [504, 58], [596, 116], [764, 58]]) { f.box('marble', 0xe2d8c4, 0, y, s, 144, 5, 22); for (const q of [-1, 1]) f.box('glass', 0xa9cdd6, 0, y + 5, s + q * 11, 144, 9, 0.6, { ghost: true }).box('brass', GOLD, 0, y + 14, s + q * 11, 144, 1.2, 1.4, { ghost: true }).box('neon', 0xffc98a, 0, y + 1.6, s + q * 11.3, 144, 1, 0.8, { ghost: true }); lights('main', 0, y + 0.6, s, 70, 0xffe0b4, 0.9); }
  stairs(-46, 0, 640, 60, 752); stairs(50, 62, 420, 118, 528); stairs(-48, 62, 330, 118, 436);
  // The fountain, and what stands about.
  f.cyl('marble', 0xd9cfbb, 0, 0, 140, 30, 5).cyl('glass', 0x6fd0d8, 0, 5, 140, 27, 0.5, { ghost: true }).cyl('marble', 0xe9dfcc, 0, 5, 140, 3, 9).cyl('marble', 0xe9dfcc, 0, 13, 140, 8, 2, { r1: 10 }).lamp('main', 0, 12, 140, 60, 0x9fe0e6, 1);
  for (let i = 0; i < 14; i++) { const a = i * 0.4488; f.cyl('glass', 0xc9f0f4, Math.cos(a) * 20, 5, 140 + Math.sin(a) * 20, 0.9, 13 + (i % 2) * 5, { r1: 0.3, ghost: true }); }
  for (const s of [190, 300, 410, 520, 620, 720, 820, 930]) { palm(-16 + (s % 3) * 14, 0, s, 24); bench(-34, 0, s + 18, 1.571); bench(30, 0, s - 20, 1.571); bin(-44, 0, s); }
  for (const [x, s, c] of [[-38, 262, RED], [34, 380, TEAL], [-20, 470, YELLOW], [24, 570, BLUE], [-34, 850, ORANGE]]) { // little stands in the middle
    f.box('planks', WOOD, x, 0, s, 20, 10, 16).box('stripe', c, x, 24, s, 26, 2, 22).lamp('main', x, 20, s, 44, 0xffd08a, 1);
    for (const u of [-9, 9]) for (const w of [-7, 7]) f.cyl('brass', GOLD, x + u, 10, s + w, 0.5, 14, { ghost: true });
    for (let i = 0; i < 5; i++) f.ball('paint', GAY[(i + s) % 6], x - 7 + i * 3.5, 11.6, s - 3, 1.5);
  }
  for (const [x, s] of [[46, 180], [-54, 384], [34, 480], [-52, 812]]) balloons('main', x, 0, s, x > 0 ? 22 : 38);
  for (let i = 0; i < 9; i++) { const s = 130 + i * 92; f.box('cloth', GAY[i % 6], i % 2 ? 26 : -26, 136, s, 22, 34, 0.6, { ghost: true }).cyl('brass', GOLD, i % 2 ? 26 : -26, 170.6, s, 0.6, 25, { axis: 'x', ghost: true }); }
  f.move('slide', 'main', 0, 0, 300, { far: 40, rate: 0.14 }, [zoneBox(0, 0, 300, 102, 13, 15)], () => { f.box('paint', RED, 0, 2, 0, 20, 8, 12).box('plain', BLACK, 0, 0, 0, 18, 2, 10).box('glass', 0xa9cdd6, 4, 10, 0, 1, 4, 11, { ghost: true }).ball('lamp', 0xffe6c0, 10.4, 6, 3.6, 1).ball('lamp', 0xffe6c0, 10.4, 6, -3.6, 1); }); // the floor polisher
  for (const s of [330, 690]) chandelier('main', 0, 180, s, 34, 13);

  // ---- the toy shop
  const block = (x: number, y: number, s: number, w: number, c: number, yaw = 0): void => { f.box('planks', c, x, y, s, w, w, w, { yaw }).box('plain', LINEN, x, y + w * 0.14, s, w * 0.72, w * 0.72, w + 0.5, { yaw, ghost: true }).box('plain', LINEN, x, y + w * 0.14, s, w + 0.5, w * 0.72, w * 0.72, { yaw, ghost: true }).box('plain', c, x, y + w * 0.3, s, w * 0.38, w * 0.38, w + 0.9, { yaw, ghost: true }).box('plain', c, x, y + w * 0.3, s, w + 0.9, w * 0.38, w * 0.38, { yaw, ghost: true }); };
  const bear = (x: number, y: number, s: number, k: number, c: number): void => { // sits with its back to the far wall
    f.ball('cloth', c, x, y + 13 * k, s, 11 * k, 13 * k, 10 * k).ball('cloth', c, x, y + 31 * k, s - 1 * k, 9 * k).ball('cloth', 0xe8d2ac, x, y + 29 * k, s - 8.6 * k, 4 * k, 3.2 * k, 3 * k, { ghost: true }).ball('paint', BLACK, x, y + 30.4 * k, s - 11.4 * k, 1.3 * k, 1 * k, 1 * k, { ghost: true }).ball('cloth', 0xe8d2ac, x, y + 13 * k, s - 5 * k, 7 * k, 9 * k, 6.4 * k, { ghost: true });
    for (const q of [-1, 1]) f.ball('cloth', c, x + q * 7 * k, y + 39 * k, s, 3.4 * k, 3.4 * k, 2 * k).ball('paint', BLACK, x + q * 3.4 * k, y + 33.4 * k, s - 8.8 * k, 1 * k, 1.2 * k, 0.8 * k, { ghost: true }).ball('cloth', c, x + q * 12 * k, y + 17 * k, s - 5 * k, 4 * k, 8 * k, 4.4 * k).ball('cloth', c, x + q * 8 * k, y + 4.4 * k, s - 11 * k, 4.6 * k, 4.6 * k, 9 * k);
  };
  for (const [x, s, w, n] of [[136, 800, 20, 3], [160, 792, 20, 2], [382, 800, 22, 3], [150, 1020, 22, 4], [176, 1026, 20, 2], [212, 1030, 18, 1], [300, 778, 18, 2]]) for (let i = 0; i < n; i++) block(x + (rnd() - 0.5) * 4, i * w, s, w - i * 0.6, GAY[(i * 2 + s) % 6], (rnd() - 0.5) * 0.5);
  bear(262, 0, 1016, 1.25, 0xa8743e); bear(128, 0, 960, 0.8, 0xd9b98a); bear(386, 0, 1010, 0.8, 0x7a5234);
  shelf('goods', 0xffffff, 250, 0, 766, 90, 46, 11); shelf('goods', 0xffffff, 394, 0, 900, 11, 52, 90);
  f.cyl('steel', 0x8a9094, 262, 0, 946, 47, 0.8, { ghost: true }).cyl('check', 0xf0d68a, 262, 0.1, 946, 44, 0.9, { ghost: true }).cyl('plain', GREEN, 262, 1, 946, 14, 8, { r1: 7 });
  for (let i = 0; i < 4; i++) f.move('ride', 'toys', 262, 3, 946, { far: 0, rate: 0.055, phase: -i * 0.055, size: 60, path: toyTrain }, i ? [] : [zoneCyl(262, 0, 946, 54, 17)], () => {
    f.box('paint', [RED, BLUE, YELLOW, GREEN][i], 0, 1, 0, 8, i ? 6 : 7, 13);
    if (!i) f.cyl('paint', BLACK, 0, 7, -3, 1.4, 5, { r1: 2 }).box('paint', RED, 0, 8, 3.6, 8, 5, 5).ball('brass', GOLD, 0, 8.4, 0.4, 1.4); else f.ball('paint', GAY[i], 0, 8, 0, 3);
    for (const q of [-1, 1]) for (const w of [-4, 4]) f.cyl('brass', GOLD, q * 4.2, 1.2, w, 1.8, 0.8, { axis: 'x', ghost: true });
  });
  // A rocket, a robot, and balls that will not stop bouncing.
  f.cyl('paint', LINEN, 200, 6, 800, 8, 42).cyl('paint', RED, 200, 48, 800, 8, 16, { r1: 0.6 }).cyl('paint', RED, 200, 2, 800, 9.6, 5, { r1: 8 }).ball('glass', 0xa9cdd6, 200, 36, 807.6, 3, 3, 1.4, { ghost: true });
  for (let i = 0; i < 3; i++) { const a = i * 2.094; f.box('paint', RED, 200 + Math.sin(a) * 10, 0, 800 - Math.cos(a) * 10, 1.4, 17, 9, { yaw: -a }); }
  f.box('steel', 0x9fb0b8, 370, 10, 962, 22, 24, 14).box('steel', 0xb8c6cc, 370, 36, 962, 15, 13, 12).cyl('steel', 0x6b767c, 364, 0, 962, 3.6, 10).cyl('steel', 0x6b767c, 376, 0, 962, 3.6, 10).ball('lamp', 0xffc060, 366.6, 43, 955.8, 2, 2, 1, { ghost: true }).ball('lamp', 0xffc060, 373.4, 43, 955.8, 2, 2, 1, { ghost: true }).box('screen', 0x2f9a94, 370, 16, 954.7, 13, 9, 0.6, { ghost: true }).cyl('brass', GOLD, 370, 49, 962, 0.4, 6, { ghost: true }).ball('neon', RED, 370, 56, 962, 1.4);
  for (const [i, [x, s]] of [[168, 930], [184, 972], [318, 800], [292, 980]].entries()) f.move('pump', 'toys', x, 17, s, { far: 10, rate: 1.1, phase: i * 1.7 }, [zoneCyl(x, 0, s, 8, 35)], () => { f.ball('stripe', [RED, BLUE, GREEN, ORANGE][i], 0, 0, 0, 7); });
  for (const [x, s, c] of [[160, 860, RED], [236, 900, YELLOW], [300, 900, BLUE], [370, 850, GREEN]]) f.box('paint', c, x, 92, s, 20, 0.6, 20, { yaw: 0.785, tip: 0.5, ghost: true }).cyl('plain', 0xd9d4c6, x, 96, s, 0.15, 16, { ghost: true });
  for (const x of [150, 220, 290, 360]) for (const s of [800, 890, 980]) lights('toys', x, 112, s, 100, 0xffecc8, 1.15, 4);
  lights('toysin', 103, 50, 885, 60); lights('toysout', 335, 58, 1053, 60);

  // ---- the department store: scent and glass below, clothes above, and moving stairs between them
  for (const x of [170, 270, 384]) for (const s of [1090, 1180, 1275, 1368]) { if (x === 270 && s > 1100 && s < 1360) continue; column(x, 0, 72, s, 4); }
  const counter = (x: number, s: number, yaw: number): void => {
    f.box('marble', 0xe9dfcc, x, 0, s, 34, 4, 11, { yaw }).box('glass', 0xbfe0e4, x, 4, s, 33, 7, 10, { yaw }).box('brass', GOLD, x, 11, s, 34, 0.8, 11, { yaw });
    for (let i = -2; i <= 2; i++) { const [px, ps] = turn(x, s, yaw)(i * 6.4, 0), c = pick([0xe8a860, 0x8fc4b0, 0xd9776a, 0x7fb0cc, 0xe6cf8a]); f.cyl('glass', c, px, 11.8, ps, 1.9, 4 + rnd() * 3).ball('brass', GOLD, px, 18.6, ps, 1.1, 1.3, 1.1, { ghost: true }); }
  };
  for (const [x, s, yaw] of [[196, 1092, 0], [240, 1088, 0], [378, 1110, 0], [388, 1214, 1.571], [384, 1320, 1.571], [268, 1160, 1.571], [266, 1226, 1.571], [344, 1368, 0], [300, 1372, 0], [156, 1230, 1.571], [156, 1310, 1.571]]) counter(x, s, yaw);
  f.cyl('glass', 0xf0c890, 350, 0, 1262, 9, 26).cyl('brass', GOLD, 350, 26, 1262, 4, 4).ball('glass', 0xffe9c4, 350, 35, 1262, 6).cyl('marble', 0xd9cfbb, 350, 0, 1262, 14, 3); // the scent of the season
  for (const [x, s] of [[408, 1160], [412, 1260], [238, 1378], [150, 1150]]) { f.cyl('marble', 0xd9cfbb, x, 0, s, 9, 5); figure(x, 5, s, rnd() * 3, pick([RED, TEAL, YELLOW, BLUE]), 26); }
  stairs(214, 2, 1262, 84, 1146, 24); stairs(250, 2, 1262, 84, 1146, 20);
  for (const x of [170, 236, 302, 368, 414]) for (const s of [1100, 1180, 1270, 1350]) { if (x !== 236 || s > 1260 || s < 1110) lights('dept1', x, 72, s, 84, 0xffe6c0, 0.95); lights('dept2', x, 166, s, 92, 0xffe6c0, 1); }
  f.lamp('well', 220, 90, 1185, 90, 0xffe6c0, 1.3);
  const rack = (x: number, s: number, yaw: number, c: number): void => {
    f.cyl('steel', 0xb8bcbc, x, 100.6, s, 0.5, 38, { axis: 'x', yaw, ghost: true });
    for (let i = -5; i <= 5; i++) { const [px, ps] = turn(x, s, yaw)(i * 3.3, 0); f.box('cloth', i % 3 ? c : LINEN, px, 87.5, ps, 2, 12.5, 9, { yaw }); }
    for (const u of [-18.6, 18.6]) { const [px, ps] = turn(x, s, yaw)(u, 0); f.box('steel', 0x8a9094, px, 84, ps, 1, 17, 9, { yaw }); }
  };
  for (const [x, s, yaw, c] of [[300, 1160, 0, RED], [330, 1190, 0, BLUE], [292, 1220, 0, TEAL], [326, 1254, 0, YELLOW], [300, 1296, 0.4, GREEN], [168, 1300, 1.571, BLUE], [200, 1330, 1.571, ORANGE], [232, 1300, 1.571, RED], [416, 1100, 1.571, TEAL], [416, 1350, 1.571, ORANGE], [200, 1078, 0, GREEN]]) rack(x, s, yaw, c);
  for (const [x, s] of [[336, 1158], [356, 1222], [264, 1260], [420, 1160], [420, 1230], [420, 1290], [160, 1090], [166, 1364], [200, 1372], [360, 1372]]) { f.cyl('marble', 0xd9cfbb, x, 84, s, 6, 3); figure(x, 87, s, rnd() * 3, pick([RED, TEAL, YELLOW, BLUE, GREEN, LINEN]), 25); }
  for (const s of [1120, 1200, 1280, 1350]) f.box('goods', 0xffffff, 142.6, 92, s, 4, 40, 60).sign(429, 138, s, 'x-', 40, 'dept2', ['THE EMPORIUM', 'SILK & THIMBLE', 'COAT TALES', 'THE EMPORIUM'][(s - 1120) / 77 | 0]);
  for (const q of [-1, 1]) f.box('glass', 0xa9cdd6, 220 + q * 44.4, 84, 1185, 0.6, 9, 130, { ghost: true }).box('brass', GOLD, 220 + q * 44.4, 93, 1185, 1.4, 1.2, 130, { ghost: true });
  f.box('glass', 0xa9cdd6, 220, 84, 1250, 88, 9, 0.6, { ghost: true }).box('brass', GOLD, 220, 93, 1250, 88, 1.2, 1.4, { ghost: true });
  f.sign(335, 60, 1063, 's+', 44, 'dept1', 'THE EMPORIUM'); lights('deptout', 275, 142, 1396, 60); chandelier('dept1', 330, 72, 1240, 10, 9); chandelier('dept2', 330, 166, 1210, 14, 12);

  // ---- a gallery of fashion shops, where the way divides
  for (const x of [84, 130, 222, 420]) f.shop(x, 86, 1579.4, 's-', 42, 50, 'shops');
  f.shop(322, 86, 1579.4, 's-', 42, 50, 'shops').sign(175, 144, 1579, 's-', 50, 'shops', 'CHAPTER & VERSE').sign(375, 144, 1579, 's-', 50, 'shops', 'VOLT CITY');
  for (const x of [84, 132, 180, 228, 322, 370, 418]) f.shop(x, 86, 1402.6, 's+', 43, 50, 'shops');
  for (const s of [1430, 1491, 1552]) f.shop(60.6, 86, s, 'x+', 50, 50, 'shops').shop(469.4, 86, s, 'x-', 50, 50, 'shops');
  for (const x of [110, 440]) for (const s of [1440, 1540]) palm(x, 86, s, 34);
  for (const [x, s] of [[150, 1470], [400, 1470], [275, 1560]]) { f.cyl('marble', 0xd9cfbb, x, 86, s, 15, 5).ball('plain', 0x4f8a4a, x, 95, s, 12, 9, 12); for (let i = 0; i < 12; i++) f.ball('paint', pick([RED, YELLOW, ORANGE, LINEN]), x + Math.cos(i * 0.524) * 10.4, 97 + (i % 3) * 2, s + Math.sin(i * 0.524) * 10.4, 1.2, 1.2, 1.2, { ghost: true }); bench(x + 24, 86, s, 0); }
  for (const x of [95, 185, 275, 365, 445]) for (const s of [1440, 1545]) lights('shops', x, 176, s, 110, 0xffe6c8, 1.05, 4);
  chandelier('shops', 190, 175, 1490, 18, 12); chandelier('shops', 360, 175, 1490, 18, 12);

  // ---- books on the left
  for (const q of [0, 1]) shelf('books', 0xffffff, q ? 258 : 84, 84, 1743, 8, 74, 290);
  for (const [s, x0, x1] of [[1704, 186, 254], [1772, 88, 156], [1840, 186, 254]]) { shelf('books', 0xffffff, (x0 + x1) / 2, 84, s, x1 - x0, 62, 13); f.box('oak', 0x7a4c26, x0 > 150 ? x0 : x1, 84, s, 3, 66, 16).ball('lamp', 0xffdca4, x0 > 150 ? x0 : x1, 152.6, s, 2.4).lamp('books', x0 > 150 ? x0 - 8 : x1 + 8, 140, s, 90, 0xffc27a, 1.3); }
  for (const [x, s] of [[108, 1630], [234, 1640], [228, 1872], [104, 1874], [226, 1772], [108, 1706]]) { // piles of them
    let y = 84; for (let i = 0; i < 6; i++) { const h = 2.4 + rnd() * 2; f.box('plain', pick(GAY), x, y, s, 17 - i, h, 12 - i * 0.6, { yaw: (rnd() - 0.5) * 0.9 }); y += h; }
  }
  f.cyl('oak', 0x7a4c26, 214, 84, 1738, 9, 10).ball('globe', 0x2f7fa8, 214, 106, 1738, 12).cyl('brass', GOLD, 214, 94, 1738, 1, 3); // the world, for the travel books
  f.box('oak', 0x7a4c26, 118, 84, 1672, 30, 9, 16).box('plain', LINEN, 111, 94, 1672, 12, 1, 15, { tip: 0.0 }).box('plain', LINEN, 125, 94, 1672, 12, 1, 15);
  for (const x of [120, 171, 222]) for (const s of [1625, 1740, 1865]) lights('books', x, 172, s, 92, 0xffcf94, 0.95, 3);
  lights('booksin', 175, 140, 1583, 60, 0xffcf94); lights('booksout', 190, 142, 1915, 60, 0xffcf94); shutter('booksout', 190, 142, 1915);

  // ---- and everything with a plug on the right
  const telly = (x: number, y: number, s: number, side: 1 | -1, w: number, c: number): void => { f.box('plain', BLACK, x, y, s, 5, w * 0.78, w).box('screen', c, x + side * 2.8, y + w * 0.08, s, 0.4, w * 0.62, w * 0.88, { ghost: true }); };
  for (const q of [0, 1]) for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) telly(q ? 466 : 292, 90 + j * 24, 1612 + i * 28.5, q ? -1 : 1, 26, GAY[(i * 3 + j * 5 + q) % 6]);
  for (const [s, x0, x1] of [[1704, 296, 364], [1772, 394, 462], [1840, 296, 364]]) {
    const x = (x0 + x1) / 2, tip = x0 < 330 ? x1 : x0;
    f.box('steel', 0x394650, x, 84, s, x1 - x0, 60, 9).box('neon', 0x38c8c0, tip, 84, s, 1, 60, 1.4).lamp('volts', tip + (x0 < 330 ? 9 : -9), 120, s, 84, 0x8fe6e0, 1);
    for (const q of [-1, 1]) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) f.box('plain', BLACK, x - 16 + i * 32, 88 + j * 27, s + q * 5.4, 29, 24, 2).box('screen', GAY[(i + j * 2 + s + q) % 6], x - 16 + i * 32, 90 + j * 27, s + q * 6.6, 26, 19, 0.4, { ghost: true });
  }
  const radio = (x: number, y: number, s: number, yaw: number, c: number): void => { const to = turn(x, s, yaw); f.box('paint', c, x, y, s, 26, 14, 7, { yaw }); for (const q of [-1, 1]) { const [px, ps] = to(q * 8, 3.4); f.cyl('steel', 0x23282c, px, y + 6.6, ps, 4.4, 0.8, { axis: 'z', yaw, ghost: true }); const [cx, cs] = to(q * 8, 3.9); f.cyl('brass', 0xb8bcbc, cx, y + 6.6, cs, 1.8, 0.8, { axis: 'z', yaw, ghost: true }); } const [mx, ms] = to(0, 3.5); f.box('neon', 0xffb45e, mx, y + 9, ms, 5, 2, 0.5, { yaw, ghost: true }).box('brass', 0xb8bcbc, x, y + 17, s, 22, 1, 1, { yaw, ghost: true }); };
  for (const [x, s, yaw, c] of [[440, 1640, -1.2, RED], [316, 1640, 1.2, YELLOW], [444, 1712, -1.57, TEAL], [316, 1772, 1.57, BLUE], [440, 1850, -1.3, RED], [318, 1872, 1.2, LINEN]]) { f.cyl('steel', 0x6b767c, x, 84, s, 12, 9); radio(x, 93, s, yaw, c); }
  for (const s of [1640, 1740, 1850]) for (const x of [330, 428]) f.box('neon', 0xbfeef0, x, 170.6, s, 3, 1, 50, { ghost: true }).lamp('volts', x, 162, s, 100, 0xcfeef4, 0.95);
  lights('voltsin', 375, 140, 1583, 60, 0xcfeef4); lights('voltsout', 360, 142, 1915, 60, 0xcfeef4); shutter('voltsout', 360, 142, 1915);

  // ---- the food court, round a carousel
  const CX = 275, CS = 2160;
  f.cyl('planks', 0xb0503a, CX, 68, CS, 50, 4).cyl('brass', GOLD, CX, 72, CS, 5, 48);
  f.move('spin', 'food', CX, 72, CS, { far: 0, rate: 0.32, size: 52 }, [zoneCyl(CX, 68, CS, 53, 84)], () => {
    f.cyl('planks', 0xd9b070, 0, 0, 0, 46, 2).cyl('stripe', RED, 0, 48, 0, 50, 22, { r1: 3 }).cyl('brass', GOLD, 0, 44, 0, 50, 5).ball('brass', GOLD, 0, 73, 0, 4);
    for (let i = 0; i < 24; i++) { const a = i * 0.2618; f.ball('lamp', 0xffe2b0, Math.cos(a) * 50.4, 46.4, Math.sin(a) * 50.4, 1.2, 1.2, 1.2, { ghost: true }); }
    for (let i = 0; i < 12; i++) { // the horses
      const a = i * 0.5236, r = i % 2 ? 38 : 26, x = Math.cos(a) * r, z = Math.sin(a) * r, y = 11 + (i % 3) * 4, c = [LINEN, 0x8a5a34, BLACK, 0xd9b070][i % 4], to = turn(x, z, a);
      f.cyl('brass', GOLD, x, 2, z, 0.6, 43, { ghost: true }).ball('paint', c, x, y, z, 3.2, 3.8, 7.6, { yaw: a });
      const [hx, hz] = to(0, 7.4), [nx, nz] = to(0, 10.4), [sx, sz] = to(0, -0.4);
      f.ball('paint', c, hx, y + 5, hz, 2, 5, 2.6, { yaw: a }).ball('paint', c, nx, y + 8.4, nz, 1.7, 2, 3.6, { yaw: a }).box('cloth', GAY[i % 6], sx, y + 3, sz, 5, 1.6, 6, { yaw: a, ghost: true });
      for (const u of [-1.8, 1.8]) for (const w of [-4.6, 4.6]) { const [lx, lz] = to(u, w); f.cyl('paint', c, lx, y - 9, lz, 0.9, 7, { ghost: true }); }
    }
  });
  f.lamp('food', CX, 104, CS - 62, 110, 0xffc98a, 1.2).lamp('food', CX, 104, CS + 62, 110, 0xffc98a, 1.2).lamp('food', CX + 62, 104, CS, 110, 0xffc98a, 1.2).lamp('food', CX - 62, 104, CS, 110, 0xffc98a, 1.2);
  for (let i = 0; i < 44; i++) { const a = rnd() * 6.283, r = 84 + rnd() * 108, x = CX + Math.cos(a) * r, s = CS - 40 + Math.sin(a) * r * 0.9; if (x < 100 || x > 450 || s < 1954 || s > 2276 || f.pieces.some((p) => p.t === 'cyl' && Math.hypot(p.x - x, p.z + s) < 27 && p.y < 80)) continue; table(x, 68, s, pick([RED, TEAL, YELLOW, ORANGE])); }
  for (let i = 0; i < 7; i++) f.shop(104 + i * 57, 68, 2299.4, 's-', 52, 52, 'food');
  for (let i = 0; i < 6; i++) { f.shop(473.4, 68, 1962 + i * 60, 'x-', 54, 52, 'food'); if (i < 4) f.shop(76.6, 68, 1962 + i * 60, 'x+', 54, 52, 'food'); }
  for (const x of [108, 275, 436]) f.shop(x, 68, 1930.6, 's+', x === 275 ? 100 : 54, 52, 'food');
  f.sign(275, 146, 1931, 's+', 120, 'food', 'FOOD COURT');
  // Things to eat, far too large, turning over the tables.
  f.move('spin', 'food', 140, 130, 2010, { far: 0, rate: 0.25, size: 20 }, [zoneCyl(140, 122, 2010, 24, 74)], () => { // a hamburger
    f.ball('plain', 0xd08a3e, 0, 14, 0, 20, 12, 20).cyl('plain', 0x6a3a1f, 0, 5, 0, 20, 5).cyl('plain', 0xe9b23a, 0, 9.6, 0, 20.6, 1.4).cyl('plain', 0x6fae4a, 0, 3.4, 0, 21, 2).cyl('plain', 0xc9382a, 0, 11, 0, 19, 2).cyl('plain', 0xd08a3e, 0, -3, 0, 18, 6.4, { r1: 20 }).cyl('steel', 0x8a9094, 0, 25, 0, 0.5, 41, { ghost: true });
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 3 + i * 0.6; f.ball('plain', LINEN, Math.cos(a) * r, 14 + 12.2 * Math.sqrt(1 - (r / 20) ** 2), Math.sin(a) * r, 0.8, 0.5, 0.8, { ghost: true }); }
  });
  f.move('spin', 'food', 428, 124, 2000, { far: 0, rate: -0.3, size: 20 }, [zoneCyl(428, 106, 2000, 20, 90)], () => { f.cyl('planks', 0xd9a05a, 0, -16, 0, 1, 34, { r1: 13 }).ball('plain', 0xf3e3c4, 0, 22, 0, 14).ball('plain', 0xe58f7a, -5, 34, 2, 11).ball('plain', 0x8a5230, 6, 34, -3, 11).ball('paint', RED, 0, 47, 0, 3.4).cyl('steel', 0x8a9094, 0, 48, 0, 0.5, 24, { ghost: true }); }); // an ice cream
  f.move('spin', 'food', 150, 150, 2190, { far: 0, rate: 0.35, size: 20 }, [zoneCyl(150, 138, 2190, 22, 58)], () => { f.cyl('plain', 0xdda24e, 0, 0, 0, 20, 3).cyl('plain', 0xe9b23a, 0, 2.6, 0, 18, 1); for (let i = 0; i < 9; i++) f.cyl('plain', i % 3 ? 0xb8321f : 0x5f9a3e, Math.cos(i * 2.4) * (4 + i * 1.3), 3.4, Math.sin(i * 2.4) * (4 + i * 1.3), 2.6, 0.7, { ghost: true }); f.cyl('steel', 0x8a9094, 0, 3, 0, 0.5, 42, { ghost: true }); }); // a pizza
  f.move('spin', 'food', 420, 142, 2262, { far: 0, rate: 0.35, size: 20 }, [zoneCyl(420, 130, 2262, 20, 66)], () => { for (let i = 0; i < 16; i++) { const a = i * 0.3927; f.ball('plain', i % 2 ? 0xe58f7a : 0xe8977f, Math.cos(a) * 11, Math.sin(a) * 11, 0, 5.6).ball('paint', GAY[i % 6], Math.cos(a) * 12, Math.sin(a) * 12, 5, 1, 1, 1, { ghost: true }); } f.cyl('steel', 0x8a9094, 0, 16, 0, 0.5, 38, { ghost: true }); }); // a doughnut
  for (const x of [110, 195, 355, 440]) for (const s of [1975, 2065, 2165, 2260]) lights('food', x, 195, s, 130, 0xffe0b4, 1.15, 4);
  for (const [x, s] of [[100, 1950], [452, 1950], [452, 2284], [210, 1950], [340, 1950]]) palm(x, 68, s, 30);

  // ---- the cinema
  for (const s of [2172, 2308]) f.box('marble', 0xd9cfbb, -34, 76, s, 66, 11, 12).box('glass', 0xa9cdd6, -34, 87, s, 64, 9, 1, { ghost: true }).box('neon', 0xffb45e, -34, 112, s + (s < 2200 ? -14 : 14), 70, 2, 1);
  f.box('paint', RED, 26, 76, 2176, 18, 8, 14).box('glass', 0xffe9c4, 26, 84, 2176, 17, 20, 13).box('paint', RED, 26, 104, 2176, 19, 4, 15).lamp('foyer', 26, 96, 2190, 50, 0xffc060, 1.4); // popcorn
  for (let i = 0; i < 16; i++) f.ball('plain', 0xf6e6b8, 19 + (i % 4) * 4.6, 86 + (i % 3) * 2, 2171 + Math.floor(i / 4) * 3.4, 2.4, 2, 2.2, { ghost: true });
  for (let i = 0; i < 6; i++) { const s = i < 3 ? 2150.8 : 2329.2; f.box('brass', GOLD, -92 + (i % 3) * 26, 84, s, 21, 32, 1, { ghost: true }).box('screen', GAY[i], -92 + (i % 3) * 26, 86, s + (i < 3 ? 0.7 : -0.7), 18, 28, 0.6, { ghost: true }); }
  for (const x of [-90, -34, 20]) for (const s of [2190, 2290]) lights('foyer', x, 156, s, 90, 0xffcf94, 1.1, 3);
  for (const q of [-1, 1]) for (const x of [34, 14, -6, -26]) f.cyl('brass', GOLD, x, 76, 2239 + q * 30, 0.9, 12).ball('brass', GOLD, x, 88.6, 2239 + q * 30, 1.3, 1.3, 1.3, { ghost: true });
  f.sign(-115, 142, 2237, 'x+', 60, 'foyer', 'CINEMA').sign(50 - 0.6, 138, 2239, 'x-', 60, 'foyer', 'CINEMA').sign(77.2, 138, 2239, 'x+', 50, 'food', 'CINEMA');
  lights('foyerin', 63, 134, 2239, 60, 0xffcf94); lights('cinein', -134, 140, 2237, 50, 0xffb766, 0.7);
  for (let r = 0; r < 11; r++) { // rows of seats, going down to the screen
    const x = -176 - r * 20, y = 56 + (10 - r) * 2.6;
    f.box('carpet', 0x5a2320, x, 56, 2243, 20.2, y - 56 + 0.2, 244);
    for (let i = 0; i < 15; i++) { const s = 2136 + i * 15.2; if (Math.abs(s - 2242) < 9) continue; f.box('cloth', 0xa83228, x, y, s, 9, 6, 12).box('cloth', 0xa83228, x + 5, y + 4, s, 2.4, 11, 12); }
    for (const s of [2231, 2253]) f.box('neon', 0xffb45e, x - 9, y + 0.4, s, 0.8, 0.8, 2, { ghost: true });
  }
  f.box('movie', 0xffffff, -460.6, 84, 2240, 1, 92, 196, { ghost: true }).box('plain', BLACK, -461.4, 80, 2240, 1, 100, 206, { ghost: true }).lamp('cinema', -430, 130, 2190, 190, 0xdfe6ea, 1.2).lamp('cinema', -430, 130, 2290, 190, 0xdfe6ea, 1.2);
  for (const s of [2124, 2338]) for (let i = 0; i < 5; i++) f.cyl('cloth', RED, -456 + i * 3.4, 58, s + (s < 2200 ? i * 2 : 0), 3.4, 132);
  f.box('plain', BLACK, -153, 150, 2240, 8, 12, 14);
  for (const s of [2121.5, 2364.5]) for (const x of [-190, -260, -330]) f.box('brass', GOLD, x, 128, s, 6, 12, 2, { ghost: true }).lamp('cinema', x, 146, s + (s < 2200 ? 8 : -8), 70, 0xffa552, 0.9);
  f.sign(-418, 122, 2365.4, 's-', 30, 'cinema', 'WAY OUT'); lights('cineout', -418, 118, 2374, 55, 0xffcf94);

  // ---- the west hall, where it divides again
  for (const x of [-436, -344, -298, -252, -152]) f.shop(x, 60, 2625.4, 's-', 42, 50, 'hall');
  for (const x of [-366, -318, -270, -222, -174]) f.shop(x, 60, 2382.6, 's+', 43, 50, 'hall');
  for (let i = 0; i < 5; i++) { f.shop(-120.6, 60, 2408 + i * 48, 'x-', 43, 50, 'hall'); f.shop(-461.4, 60, 2430 + i * 44, 'x+', 40, 50, 'hall'); }
  f.sign(-400, 122, 2625, 's-', 54, 'hall', 'PIXEL PALACE').sign(-200, 122, 2625, 's-', 54, 'hall', 'ICE RINK');
  for (const [x, s, c] of [[-180, 2450, RED], [-230, 2520, TEAL], [-440, 2560, BLUE]]) { f.cyl('marble', 0xd9cfbb, x, 60, s, 15, 5); palm(x, 65, s, 30); f.cyl('stripe', c, x + 34, 84, s, 15, 6, { r1: 1 }).cyl('steel', 0xb8bcbc, x + 34, 60, s, 0.6, 24); table(x + 34, 60, s, c); }
  for (const [x, s] of [[-250, 2420], [-300, 2580], [-150, 2590]]) { bench(x, 60, s, 0.4); bin(x + 14, 60, s); }
  for (const x of [-430, -340, -250, -160]) for (const s of [2420, 2500, 2585]) lights('hall', x, 152, s, 100, 0xffe6c8, 1.05, 4);
  chandelier('hall', -240, 151, 2490, 12, 12); balloons('hall', -280, 60, 2440, 40);

  // ---- the arcade: dark, and full of light
  for (let i = 0; i < 17; i++) for (const q of [-1, 1]) {
    const x = -400 + q * 44, s = 2676 + i * 16.6, c = GAY[(i * 2 + (q > 0 ? 3 : 0)) % 6];
    f.box('paint', c, x, 66, s, 15, 13, 12.4).box('paint', c, x + q * 2.5, 79, s, 10, 17, 12.4).box('screen', GAY[(i + 3) % 6], x - q * 2.8, 81, s, 0.5, 10, 10.4, { ghost: true }).box('neon', c, x - q * 3, 92.4, s, 1, 3, 11.4, { ghost: true }).ball('neon', RED, x - q * 6, 80.4, s - 2.4, 0.9, 1.2, 0.9, { ghost: true });
    if (i % 2) f.lamp('arcade', x - q * 12, 88, s, 46, c === LINEN ? 0xdfe6ea : c, 1);
  }
  for (const [dx, c] of [[-38, 0x38c8c0], [-19, 0xff7a3a], [19, 0xffc23a], [38, 0x3a9ae8]]) f.box('neon', c, -400 + dx, 131.6, 2807, 1.2, 1.2, 300, { ghost: true });
  for (let i = 0; i < 7; i++) { const s = 2684 + i * 42, c = [0x38c8c0, 0xff7a3a, 0xffc23a][i % 3]; for (const q of [-1, 1]) f.box('neon', c, -400 + q * 54.6, 100, s, 1, 32, 1.4, { ghost: true }); f.lamp('arcade', -400, 126, s, 80, c, 0.75); }
  for (const [i, s] of [2720, 2790, 2860, 2924].entries()) { const x = -400 + (i % 2 ? 9 : -9); f.box('paint', [BLUE, RED, TEAL, ORANGE][i], x, 66, s, 13, 9, 24).box('glass', 0xbfe0e4, x, 75, s, 12, 1, 23, { ghost: true }).box('screen', GAY[i], x, 75, s + 12, 12, 10, 1.4).box('neon', YELLOW, x, 85, s + 12, 13, 1.4, 1.8, { ghost: true }); } // pinball
  for (let i = 0; i < 3; i++) { const s = 2752 + i * 70; f.move('swing', 'arcade', -400, 134, s, { far: 0.5, rate: 0.55, phase: i * 2 }, [zoneBox(-400, 116, s, 22, 18, 10)], () => { f.cyl('steel', 0x8a9094, 0, -10, 0, 0.4, 10, { ghost: true }).ball('brass', 0xd9dde0, 0, -13, 0, 4.4); }); } // mirror balls
  lights('arcin', -400, 118, 2638, 50, 0x8fe6e0, 0.9); lights('arcout', -395, 118, 2982, 50, 0x8fe6e0, 0.9); shutter('arcout', -395, 118, 2982, 12);

  // ---- the ice rink
  for (const q of [-1, 1]) { f.box('plain', LINEN, -195 + q * 86, 52, 2807, 2, 11, 268).box('plain', BLUE, -195 + q * 86, 61, 2807, 2.6, 2, 268, { ghost: true }); for (let r = 0; r < 3; r++) f.box('planks', [0xb98d58, 0xa87c48, 0xb98d58][r], -195 + q * (98 + r * 9), 52, 2807, 9, 5 + r * 5, 260); }
  for (const s of [2673, 2941]) for (const x of [-252, -138]) f.box('plain', LINEN, x, 52, s, 56, 11, 2).box('plain', BLUE, x, 61, s, 56, 2, 2.6, { ghost: true });
  for (let i = 0; i < 28; i++) { const a = i * 0.2244; f.box('plain', RED, -195 + Math.cos(a) * 26, 52, 2807 + Math.sin(a) * 26, 1, 0.2, 6, { yaw: a, ghost: true }); }
  for (const s of [2740, 2807, 2874]) f.box('plain', s === 2807 ? RED : BLUE, -195, 52, s, 168, 0.2, 2, { ghost: true });
  f.move('slide', 'ice', -195, 52, 2770, { far: 52, rate: 0.22 }, [zoneBox(-195, 52, 2770, 140, 24, 18)], () => { f.box('paint', BLUE, 0, 3, 0, 32, 11, 15).box('paint', LINEN, 9, 14, 0, 13, 5, 14).box('cloth', BLACK, -6, 14, 0, 5, 7, 7); for (const x of [-10, 10]) for (const z of [-7, 7]) f.cyl('plain', BLACK, x, 3.4, z, 3.4, 2, { axis: 'z', ghost: true }); f.ball('lamp', 0xffb040, -12, 16, 0, 1.6); }); // the machine that smooths the ice
  f.cyl('steel', 0x6b767c, -195, 138, 2850, 1, 14).box('plain', BLACK, -195, 116, 2850, 30, 22, 30); for (const [x, s, w, d] of [[0, -15.3, 27, 0.5], [0, 15.3, 27, 0.5], [-15.3, 0, 0.5, 27], [15.3, 0, 0.5, 27]]) f.box('screen', ORANGE, -195 + x, 118, 2850 + s, w, 18, d, { ghost: true });
  for (let i = 0; i < 12; i++) for (const q of [-1, 1]) f.box('cloth', GAY[i % 6], -195 + q * 104, 126, 2680 + i * 23, 0.5, 15, 12, { ghost: true });
  for (const x of [-290, -195, -100]) for (const s of [2690, 2770, 2850, 2930]) lights('ice', x, 152, s, 100, 0xdff0f4, 1.1, 4);
  lights('icein', -200, 118, 2638, 60); lights('iceout', -190, 118, 2982, 60); shutter('iceout', -190, 118, 2982, 12);

  // ---- up around the clock tower
  const { x: TX, s: TS } = TOWER;
  f.box('marble', 0xe2d8c4, TX, 60, TS, 46, 14, 46).box('brick', 0xa9583c, TX, 74, TS, 28, 290, 28);
  for (const y of [110, 172, 234, 296, 352]) f.box('marble', 0xe9dfcc, TX, y, TS, 33, 4, 33);
  for (const q of [-1, 1]) for (const y of [134, 318]) f.cyl('lamp', 0xfff0d0, TX + q * 14.3, y, TS, 11, 1, { axis: 'x', ghost: true }).cyl('lamp', 0xfff0d0, TX, y, TS + q * 14.3, 11, 1, { axis: 'z', ghost: true }).box('plain', BLACK, TX + q * 15, y, TS, 0.5, 8, 1, { ghost: true }).box('plain', BLACK, TX + q * 15, y - 0.5, TS + 2.4, 0.5, 1, 5.4, { ghost: true }).box('plain', BLACK, TX, y, TS + q * 15, 1, 8, 0.5, { ghost: true }).box('plain', BLACK, TX + 2.4, y - 0.5, TS + q * 15, 5.4, 1, 0.5, { ghost: true });
  f.cyl('brass', GOLD, TX, 364, TS, 21, 24, { r1: 1 }).ball('brass', GOLD, TX, 390, TS, 3);
  for (const [i, [dx, ds]] of [[22, 0], [-22, 0], [0, 22], [0, -22]].entries()) f.move('lift', 'tower', TX + dx, 76, TS + ds, { far: 118, rate: 0.07 + i * 0.013 }, [zoneBox(TX + dx, 74, TS + ds, 14, 278, 14)], () => { f.box('brass', GOLD, 0, 0, 0, 12, 1.6, 12).box('brass', GOLD, 0, 18, 0, 12, 1.6, 12).box('glass', 0xbfe0e4, 0, 1.6, 0, 11, 16.4, 11).ball('lamp', 0xffe6c0, 0, 16, 0, 1.6); });
  for (let k = 0; k < 5; k++) {
    const y = 64 + k * 62 - (k ? 0 : 4), skip = (x: number, s: number): boolean => (k === 0 && s < 3010 && (Math.abs(x + 395) < 46 || Math.abs(x + 190) < 46)) || (k === 4 && s > 3250 && Math.abs(x + 201) < 46);
    if (k) { for (const q of [-1, 1]) gallery(TX + q * 122, y - 5, TS, 16, 260, q > 0 ? -1 : 1); for (const q of [-1, 1]) gallery(TX, y - 5, TS + q * 122, 228, 16, q > 0 ? -1 : 1, false); }
    for (let i = 0; i < 5; i++) {
      const u = -100 + i * 50;
      for (const q of [-1, 1]) { f.shop(TX + q * 129.4, y, TS + u, q > 0 ? 'x-' : 'x+', 45, 46, 'tower'); if (!skip(TX + u, TS + q * 129.4)) f.shop(TX + u, y, TS + q * 129.4, q > 0 ? 's-' : 's+', 45, 46, 'tower'); }
      if (i % 2 === 0) for (const q of [-1, 1]) f.lamp('tower', TX + q * 108, y + 44, TS + u, 90, 0xffe0b4, 0.95).lamp('tower', TX + u, y + 44, TS + q * 108, 90, 0xffe0b4, 0.95).ball('lamp', 0xffe6c0, TX + q * 120, y + 55, TS + u, 2, 1.2, 2, { ghost: true }).ball('lamp', 0xffe6c0, TX + u, y + 55, TS + q * 120, 2, 1.2, 2, { ghost: true });
    }
  }
  for (const q of [-1, 1]) for (const w of [-1, 1]) { palm(TX + q * 56, 60, TS + w * 30, 26); bench(TX + q * 40, 60, TS + w * 70, 0.8 * q * w); }
  for (const q of [-1, 1]) lights('tower', TX + q * 70, 424, TS, 130, 0xffe6c8, 1, 4);
  lights('towerout', -201, 352, 3270, 60);

  // ---- Playland, a fair under a roof
  const WX = -84, WH = 158, WS = 3448;
  for (const q of [-1, 1]) for (const d of [-1, 1]) f.box('paint', LINEN, WX + q * 34, 40, WS + d * 17, 7, 60, 5).box('paint', LINEN, WX + q * 12, 92, WS + d * 17, 9, 68, 5);
  f.move('wheel', 'play', WX, WH, WS, { far: 0, rate: 0.13, size: 108 }, [{ t: 'cyl', x: WX, y: WH, z: -WS, a: 110, b: 14, c: 110, axis: 'z', look: 'plain', color: 0 }], () => {
    f.cyl('brass', GOLD, 0, 0, 0, 6, 38, { axis: 'z' });
    const N = 16;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 2 * Math.PI, b = ((i + 0.5) / N) * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a);
      for (const d of [-7, 7]) { for (let k = 1; k <= 7; k++) f.ball('paint', LINEN, c * k * 13, n * k * 13, d, 1.3 + 5.6 * Math.abs(c), 1.3 + 5.6 * Math.abs(n), 1.2); for (let k = -3; k <= 3; k++) { const e = b + k * 0.056; f.ball(k % 2 ? 'neon' : 'paint', k % 2 ? [0xff7a3a, 0xffc23a, 0x38c8c0][i % 3] : LINEN, Math.cos(e) * 97, Math.sin(e) * 97, d, 3, 3, 1.4); } }
      f.ball('paint', GAY[i % 6], c * 97, n * 97, 0, 7.4, 7.4, 5.6);
    }
  });
  const P = V(), Q = V();
  for (let i = 0; i < 110; i++) { // the track of the roller coaster, on its stilts
    const yaw = coaster(i / 110, P); coaster((i + 1) / 110, Q);
    const long = P.distanceTo(Q) + 1.5, tip = -Math.asin((Q.y - P.y) / P.distanceTo(Q));
    f.box('paint', RED, (P.x + Q.x) / 2, (P.y + Q.y) / 2 - 4.6, -(P.z + Q.z) / 2, 6.4, 3.4, long, { yaw, tip, ghost: true }).box('plain', RED, (P.x + Q.x) / 2, (P.y + Q.y) / 2 - 3.6, -(P.z + Q.z) / 2, 5, 1.4, long * 0.45, { yaw });
    for (const q of [-1, 1]) { const [rx, rs] = turn((P.x + Q.x) / 2, -(P.z + Q.z) / 2, yaw)(q * 3.2, 0); f.box('steel', 0xd9dde0, rx, (P.y + Q.y) / 2 - 1.6, rs, 0.8, 1, long, { yaw, tip, ghost: true }); }
    if (i % 5 === 0 && !(P.x > -180 && P.x < -60 && -P.z > 3600)) f.cyl('paint', LINEN, P.x, 40, -P.z, 1.5, P.y - 44);
  }
  for (let i = 0; i < 5; i++) f.move('ride', 'play', -185, 140, 3495, { far: 0, rate: 0.05, phase: -i * 0.0118, size: 240, path: coaster }, [], () => { f.box('paint', [YELLOW, BLUE, BLUE, BLUE, BLUE][i], 0, -1, 0, 8, 6, 12).box('cloth', BLACK, 0, 5, 1, 7, 4, 2).ball('lamp', 0xffe6c0, 0, 2, -6.4, 1.2, 1.2, 0.8, { ghost: true }); });
  f.cyl('paint', LINEN, -20, 40, 3600, 7, 250).cyl('paint', RED, -20, 290, 3600, 10, 12, { r1: 2 }).move('lift', 'play', -20, 60, 3600, { far: 102, rate: 0.35 }, [zoneCyl(-20, 40, 3600, 21, 246)], () => { for (let i = 0; i < 10; i++) { const a = i * 0.628; f.box('paint', GAY[i % 6], Math.cos(a) * 14, 0, Math.sin(a) * 14, 6, 9, 6, { yaw: -a }); } f.cyl('brass', GOLD, 0, 3, 0, 13, 3); }); // the drop tower
  f.cyl('paint', TEAL, -390, 40, 3330, 4, 84).move('spin', 'play', -390, 124, 3330, { far: 0, rate: 0.7, size: 40 }, [zoneCyl(-390, 76, 3330, 36, 60)], () => { f.cyl('stripe', TEAL, 0, 0, 0, 26, 12, { r1: 5 }); for (let i = 0; i < 12; i++) { const a = i * 0.5236; f.cyl('steel', 0xb8bcbc, Math.cos(a) * 28, -34, Math.sin(a) * 28, 0.25, 34, { ghost: true }).box('paint', GAY[i % 6], Math.cos(a) * 29, -38, Math.sin(a) * 29, 4, 5, 4, { yaw: -a }); } }); // chairs on chains
  for (const [x, s, c, r] of [[-260, 3330, RED, 24], [-320, 3350, YELLOW, 20], [-250, 3500, BLUE, 26], [-300, 3680, ORANGE, 22], [-380, 3650, GREEN, 26], [10, 3330, RED, 26], [-40, 3350, TEAL, 20], [20, 3680, YELLOW, 22]]) f.cyl('stripe', c, x, 40, s, r, 22).cyl('stripe', c, x, 62, s, r + 3, 20, { r1: 1 }).box('cloth', c, x + 4, 86, s, 8, 5, 0.4, { ghost: true }).cyl('brass', GOLD, x, 80, s, 0.4, 12, { ghost: true }).lamp('play', x, 74, s - r - 12, 70, 0xffc98a, 1.1);
  for (const [x, y, s] of [[-300, 40, 3560], [-210, 40, 3430], [-40, 40, 3520], [-330, 40, 3420]]) balloons('play', x, y, s, 40);
  for (const [x, y, s, c] of [[-140, 300, 3560, RED], [-60, 320, 3370, YELLOW], [-330, 330, 3620, TEAL], [-20, 250, 3540, BLUE]]) f.ball('stripe', c, x, y, s, 26, 30, 26).cyl('planks', 0xa9783e, x, y - 48, s, 5, 7, { r1: 6 }).cyl('stripe', c, x, y - 36, s, 6, 12, { r1: 17, ghost: true }); // air balloons, moored
  for (let i = 0; i < 14; i++) { const u = -410 + i * 34; f.box('cloth', GAY[i % 6], u, 372, 3330 + (i % 5) * 76, 20, 26, 0.5, { ghost: true }); }
  for (const x of [-380, -260, -140, -20]) for (const s of [3330, 3440, 3560, 3670]) lights('play', x, 409, s, 190, 0xffe6c8, 1.1, 5), f.lamp('play', x, 110, s, 120, 0xffd9a4, 0.9);
  for (let i = 0; i < 8; i++) { if (i !== 5) f.shop(-400 + i * 58, 40, 3709.4, 's-', 52, 50, 'play'); f.shop(-400 + i * 58, 40, 3280.6, 's+', 52, 50, 'play'); }
  f.sign(-201, 358, 3281, 's+', 110, 'play', 'PLAYLAND').sign(-119, 104, 3709, 's-', 60, 'play', 'FRESH MARKET');

  // ---- the supermarket
  for (const x of [-259, -203, -147, -91, -35, 21]) { shelf('goods', 0xffffff, x, 48, 3828, 12, 46, 84); shelf('goods', 0xffffff, x, 48, 4012, 12, 46, 74); }
  for (const x of [-231, -175, -119, -63, -7]) for (const s of [3800, 3984]) f.box('plain', GREEN, x, 110, s, 26, 9, 1, { ghost: true }).box('plain', LINEN, x, 113, s - 0.6, 20, 1.2, 0.4, { ghost: true }).box('plain', LINEN, x, 115.4, s - 0.6, 14, 1.2, 0.4, { ghost: true }).cyl('steel', 0x8a9094, x, 119, s, 0.3, 11, { ghost: true });
  for (const [x, c, c2] of [[-300, RED, GREEN], [-262, ORANGE, YELLOW], [10, YELLOW, GREEN], [46, GREEN, RED]]) { // fruit, in heaps
    f.box('planks', 0xa9783e, x, 48, 3922, 30, 9, 30);
    for (let j = 0; j < 3; j++) for (let a = 0; a < 4 - j; a++) for (let b = 0; b < 4 - j; b++) f.ball('paint', (a + b + j) % 2 ? c : c2, x - 10 + j * 3.4 + a * 6.8, 60 + j * 5, 3912 + j * 3.4 + b * 6.8, 3.4, 3.4, 3.4, { ghost: j < 2 });
  }
  for (let i = 0; i < 4; i++) { const x = -250 + i * 38 + (i > 2 ? 120 : 0); f.box('steel', 0x9aa4a8, x, 48, 4076, 14, 11, 26).box('plain', BLACK, x, 59, 4074, 10, 0.5, 20, { ghost: true }).box('neon', i % 2 ? GREEN : RED, x, 78, 4082, 7, 7, 1, { ghost: true }).cyl('steel', 0x8a9094, x, 59, 4082, 0.5, 19, { ghost: true }); }
  const trolley = (): void => { for (const q of [-1, 1]) f.box('steel', 0xb8bcbc, q * 5, 6, 0, 0.6, 9, 16).box('steel', 0xb8bcbc, 0, 6, q * 8, 10, 9, 0.6); f.box('steel', 0xb8bcbc, 0, 6, 0, 10, 0.8, 16).box('paint', RED, 0, 15, 9, 11, 1.2, 1.2); for (let i = 0; i < 5; i++) f.box('plain', GAY[i], -3 + (i % 2) * 5, 7, -5 + i * 2.6, 4, 8 + (i % 3) * 2, 3); for (const x of [-4, 4]) for (const z of [-6, 6]) f.cyl('plain', BLACK, x, 1.6, z, 1.5, 1, { axis: 'x', ghost: true }); };
  f.move('slide', 'market', -91, 48, 3908, { far: 64, rate: 0.28 }, [zoneBox(-91, 48, 3908, 140, 19, 20)], trolley).move('slide', 'market', -60, 48, 3942, { far: 58, rate: 0.34, phase: 2 }, [zoneBox(-60, 48, 3942, 128, 19, 20)], trolley);
  for (const q of [0, 1]) for (let i = 0; i < 5; i++) f.box('steel', 0xe6e9e8, q ? 66 : -326, 48, 3790 + i * 60, 8, 44, 56).box('goods', 0xffffff, q ? 61.6 : -321.6, 54, 3790 + i * 60, 1, 32, 50, { ghost: true }).box('neon', 0xdff4f8, q ? 61 : -321, 88, 3790 + i * 60, 1, 1.4, 52, { ghost: true }).lamp('market', q ? 50 : -310, 80, 3790 + i * 60, 50, 0xcfeef4, 0.8);
  for (let x = -290; x <= 50; x += 57) for (const s of [3780, 3850, 3922, 3995, 4065]) f.box('neon', 0xf2f6f0, x + 2, 128.6, s, 3, 1, 40, { ghost: true }).lamp('market', x + 2, 120, s, 86, 0xf4f2e4, 0.75);
  lights('marketin', -119, 98, 3730, 60); shutter('marketin', -119, 98, 3730, 12); f.sign(-60, 104, 4095.4, 's-', 30, 'market', 'WAY OUT'); lights('dockin', -60, 98, 4106, 60);

  // ---- down the loading dock and through the garage
  const crate = (x: number, y: number, s: number, w: number, h: number, yaw = 0): void => { f.box('planks', pick([0xb08a58, 0x9a7648, 0xc09a68]), x, y, s, w, h, w, { yaw }).box('plain', 0x8a7350, x, y + h * 0.45, s, w + 0.5, 2, w + 0.5, { yaw, ghost: true }); };
  for (const [x, s, n] of [[-112, 4140, 4], [-110, 4170, 2], [-8, 4136, 5], [-10, 4166, 3], [-112, 4236, 3], [-8, 4232, 2]] as const) for (let i = 0; i < n; i++) crate(x + (rnd() - 0.5) * 4, 2 + i * 17, s + (rnd() - 0.5) * 4, 20, 16.6, (rnd() - 0.5) * 0.4);
  f.box('concrete', 0x8a8a84, -60, 2, 4124, 140, 44, 16).box('stripe', YELLOW, -60, 46, 4131, 138, 1, 2, { ghost: true });
  f.move('swing', 'dock', -86, 116, 4196, { far: 0.1, rate: 0.5 }, [zoneBox(-86, 70, 4196, 24, 46, 24)], () => { f.cyl('steel', 0x4a5258, 0, -24, 0, 0.5, 24).box('planks', 0xb08a58, 0, -42, 0, 15, 15, 15).box('plain', BLACK, 0, -27, 0, 3, 3, 3); });
  for (const y of [40, 100]) for (const q of [-1, 1]) f.ball('lamp', 0xffdca4, -60 + q * 67, y, 4200, 2.4).lamp('dock', -60 + q * 58, y, 4200, 100, 0xffc98a, 1.2);
  f.lamp('garagein', -60, 44, 4268, 60);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { // pillars, and a car in nearly every bay
    const x = -396 + i * 62, s = 4318 + j * 72;
    if (toWay(x, s) < 25) continue;
    f.box('concrete', 0xa8a7a0, x, 2, s, 9, 52, 9).box('plain', [RED, TEAL, YELLOW, BLUE, GREEN][j], x, 12, s, 9.4, 8, 9.4, { ghost: true });
  }
  const bays: [number, number][] = []; for (let i = 0; i < 9; i++) for (const s of [4300, 4354, 4428, 4500, 4572, 4628]) bays.push([-400 + i * 62 + 31, s]);
  for (const [x, s] of bays) { if (toWay(x, s) < 40 || x > 110 || rnd() < 0.16) continue; car(x, 2, s, rnd() < 0.5 ? 0 : Math.PI, pick([RED, BLUE, LINEN, 0x9aa4a8, YELLOW, GREEN, BLACK, TEAL, ORANGE])); }
  for (let i = 0; i < 8; i++) for (const s of [4320, 4392, 4464, 4536, 4608]) f.box('neon', 0xf2f0dc, -365 + i * 62, 52.6, s, 3, 1, 34, { ghost: true }).lamp('garage', -365 + i * 62, 45, s, 76, 0xf0ecd0, 0.85);
  for (const [x, r] of [[-130, 1.8], [-122, 1.1], [-20, 2.2]]) f.cyl('paint', r > 1.5 ? RED : LINEN, x, 50, 4463, r, 370, { axis: 'z', ghost: true });
  f.sign(-170, 50.4, 4649, 's-', 15, 'garage', 'WAY OUT'); f.lamp('garageout', -170, 44, 4655, 60);

  // ---- and out at the back
  for (const q of [-1, 1]) f.cyl('planks', 0x5a3a22, GATE_X + q * 24, 0, GATE, 1.3, 62).cyl('steel', 0x5a646a, GATE_X + q * 50, 0, 4720, 1.4, 62).ball('lamp', 0xffdca4, GATE_X + q * 50, 63, 4720, 3).lamp('out', GATE_X + q * 50, 60, 4720, 150, 0xffc98a, 1.4).lamp('out', GATE_X + q * 30, 50, GATE - 10, 120, 0xffc98a, 1.2);
  for (const [x, s] of [[-300, 4740], [-40, 4750], [-290, 4900], [-30, 4880]]) car(x, 0, s, 0.1, pick(GAY)), palm(x + 50, 0, s + 20, 40);
  f.sign(-170, 92, 4661, 's+', 110, 'out', 'THE GIANT MALL');
  return f;
}
/** The way through the garage, which no car may stand in. */
const GARAGE: [number, number][] = [[-60, 4268], [-66, 4304], [-110, 4360], [-200, 4400], [-262, 4460], [-236, 4540], [-184, 4600], [-170, 4650]];
const seg = (x: number, s: number, a: [number, number], b: [number, number]): number => { const dx = b[0] - a[0], ds = b[1] - a[1], k = THREE.MathUtils.clamp(((x - a[0]) * dx + (s - a[1]) * ds) / (dx * dx + ds * ds), 0, 1); return Math.hypot(a[0] + dx * k - x, a[1] + ds * k - s); };
const toWay = (x: number, s: number): number => Math.min(...GARAGE.slice(1).map((p, i) => seg(x, s, GARAGE[i], p)));

export class Mall extends Building<Zone> {
  readonly fronts: readonly Front[];
  constructor() {
    const f = fit();
    super(ROOMS, f);
    this.fronts = f.fronts;
    this.open(WAYS, GATE);
  }
  hull(x: number, y: number, z: number): number {
    let v = Infinity;
    for (const b of BLOCKS) v = Math.min(v, Math.max(b.x0 - x, x - b.x1, b.s0 + z, -z - b.s1, y - b.top));
    return v;
  }
  /** Outdoors there is a street to run into. */
  protected beyond(x: number, y: number, z: number): number { return Math.max(-this.hull(x, y, z), -y); }
}

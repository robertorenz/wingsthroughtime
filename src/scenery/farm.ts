import * as THREE from 'three';
import { seeded } from '../peace';
import { COATS, kindOf } from './beasts';
import { Beast, type Animal, type Mood } from './flesh';
import { Building, Fitter, gapTo, room, zoneBox, type Coat, type Room } from './rooms';
import type { Step, Way } from './route';

/**
 * The shape of the Giant's Farm, some fifty times as large as life. x is across (to the right as one flies in),
 * h is up from the grass and s is along, from the first cow. Most of it is out of doors; the barns are `Room`s.
 */

type V3 = THREE.Vector3;
const { PI, sin, cos, hypot, max, min, abs } = Math;

export type Zone = 'lane' | 'pasture' | 'cows' | 'run' | 'hens' | 'pigs' | 'yard' | 'stable' | 'loft' | 'air' | 'corn' | 'pond' | 'fold' | 'oak' | 'out';
export const NAMES: Record<Zone, string> = {
  lane: 'THE LANE', pasture: 'COW PASTURE', cows: 'THE COWSHED', run: 'THE CHICKEN RUN', hens: 'THE HEN HOUSE', pigs: 'THE PIGSTY', yard: 'THE FARMYARD', stable: 'THE STABLE', loft: 'THE HAYLOFT', air: 'OVER THE FIELDS', corn: 'THE CORNFIELD', pond: 'THE DUCK POND', fold: 'COUNTING SHEEP', oak: 'THE OLD OAK', out: 'THE LAST FIELD',
};

const at = (list: [number, number, number, number, Zone?][]): Way<Zone>['stops'] => list.map(([x, h, s, r, z]) => [x, h, -s, r, 1, z]);
const WAYS: Way<Zone>[] = [
  { id: 'field', next: [1, 2], stops: at([
    [30, 76, -660, 26, 'lane'], [18, 62, -500, 26], [4, 50, -350, 24], [0, 44, -240, 21], [0, 34, -140, 22, 'pasture'], [0, 22, -30, 17], [0, 17, 60, 13], [16, 22, 140, 17], [66, 38, 230, 24], [84, 38, 340, 22], [64, 24, 440, 17], [56, 17, 530, 13], [34, 22, 610, 17],
    [-24, 42, 710, 24], [-62, 60, 830, 26], [-34, 56, 950, 26], [0, 50, 1080, 24], [0, 46, 1180, 20], [0, 46, 1250, 18, 'cows'], [10, 46, 1340, 19], [-10, 50, 1450, 19], [10, 46, 1560, 19], [-10, 50, 1670, 19], [0, 48, 1770, 18], [0, 46, 1840, 18], [0, 50, 1930, 24, 'run']]) },
  { id: 'hens', next: [3], stops: at([[0, 50, 1930, 24, 'run'], [-44, 50, 1990, 24], [-130, 42, 2080, 20], [-186, 34, 2160, 15], [-190, 34, 2212, 15, 'hens'], [-190, 42, 2280, 18], [-222, 54, 2360, 19], [-162, 58, 2450, 19], [-214, 52, 2540, 18], [-190, 38, 2610, 16], [-190, 34, 2654, 15], [-150, 46, 2740, 22, 'yard'], [-70, 56, 2830, 26], [0, 60, 2910, 26]]) },
  { id: 'pigs', next: [3], stops: at([[0, 50, 1930, 24, 'run'], [44, 52, 1990, 24], [130, 54, 2080, 22], [186, 50, 2160, 19], [190, 50, 2212, 18, 'pigs'], [194, 66, 2290, 19], [222, 74, 2370, 20], [164, 78, 2460, 20], [210, 74, 2550, 20], [190, 58, 2610, 18], [190, 48, 2654, 18], [150, 50, 2740, 22, 'yard'], [70, 58, 2830, 26], [0, 60, 2910, 26]]) },
  { id: 'yard', next: [4, 5], stops: at([
    [0, 60, 2910, 26, 'yard'], [10, 40, 2980, 20], [18, 20, 3040, 14], [18, 17, 3100, 13], [18, 20, 3160, 14], [14, 46, 3230, 22], [4, 84, 3330, 24], [0, 76, 3430, 24], [0, 50, 3520, 20], [0, 46, 3562, 18, 'stable'], [6, 44, 3650, 17], [-6, 46, 3760, 17], [4, 46, 3870, 17], [0, 64, 3950, 19], [0, 112, 4030, 19], [0, 165, 4088, 18], [0, 204, 4150, 20, 'loft'],
    [22, 222, 4220, 20], [-22, 220, 4320, 20], [6, 220, 4430, 18], [0, 218, 4528, 18], [0, 216, 4620, 24, 'air'], [0, 212, 4700, 26]]) },
  { id: 'corn', next: [6], stops: at([[0, 212, 4700, 26, 'air'], [-56, 176, 4790, 26], [-144, 98, 4910, 24], [-188, 48, 5000, 20], [-190, 42, 5070, 15, 'corn'], [-190, 40, 5180, 14], [-190, 40, 5280, 14], [-170, 40, 5326, 15], [-148, 40, 5372, 14], [-148, 40, 5480, 14], [-168, 42, 5526, 15], [-190, 42, 5572, 14], [-190, 46, 5660, 16], [-130, 58, 5760, 24], [-46, 62, 5860, 26], [0, 60, 5940, 26]]) },
  { id: 'pond', next: [6], stops: at([[0, 212, 4700, 26, 'air'], [56, 176, 4790, 26], [144, 98, 4910, 24], [190, 46, 5000, 20], [200, 28, 5080, 17, 'pond'], [200, 21, 5160, 15], [200, 20, 5230, 14], [188, 28, 5310, 18], [226, 30, 5400, 18], [176, 32, 5490, 18], [196, 36, 5580, 20], [150, 50, 5680, 22], [66, 60, 5810, 26], [0, 60, 5940, 26]]) },
  { id: 'home', next: [], stops: at([[0, 60, 5940, 26, 'fold'], [0, 54, 6030, 22], [6, 50, 6130, 20], [-6, 52, 6240, 20], [0, 60, 6350, 24], [10, 68, 6450, 26, 'oak'], [0, 64, 6560, 22], [-6, 60, 6650, 20], [0, 62, 6740, 20], [-10, 62, 6820, 22], [0, 58, 6900, 22, 'out'], [0, 52, 6990, 22], [0, 66, 7080, 24], [0, 110, 7270, 24]]) },
];
/** Where the finish stands. */
export const GATE = 6990;

// ---------------------------------------------------------------- the buildings

/** A house with a pitched roof, its ridge along s; `wide` is how far the roof hangs over. Doors are where the rooms come through its gables. */
export interface Barn { x0: number; x1: number; s0: number; s1: number; eave: number; ridge: number; wall: Coat; trim: number; roof: number; /** Its rooms reach up under the roof. */ hollow: boolean }
const RED = 0xa8382a, LINEN = 0xf0e9da, STONE: Coat = ['stone', 0xb9ab94];
export const BARNS: Barn[] = [
  { x0: -212, x1: 212, s0: 1250, s1: 1840, eave: 150, ridge: 240, wall: ['board', RED], trim: LINEN, roof: 0x6f7a80, hollow: true },
  { x0: -332, x1: -48, s0: 2205, s1: 2650, eave: 118, ridge: 186, wall: ['board', 0xd9a441], trim: LINEN, roof: 0x8a4a34, hollow: true },
  { x0: 38, x1: 352, s0: 2205, s1: 2650, eave: 116, ridge: 182, wall: STONE, trim: 0x6a4a30, roof: 0x8a4a34, hollow: true },
  { x0: -207, x1: 207, s0: 3560, s1: 4530, eave: 240, ridge: 346, wall: ['board', RED], trim: LINEN, roof: 0x6f7a80, hollow: true },
  { x0: -760, x1: -500, s0: 2860, s1: 3260, eave: 170, ridge: 300, wall: ['board', 0xe9e2d0], trim: 0x2f6a5c, roof: 0x8a4a34, hollow: false },
  { x0: 560, x1: 760, s0: 3500, s1: 3800, eave: 110, ridge: 190, wall: ['board', 0x2f6a5c], trim: LINEN, roof: 0x6f7a80, hollow: false },
];
/** How high the roof is over a place. */
export const roofOver = (b: Barn, x: number): number => b.ridge - ((b.ridge - b.eave) * abs(x - (b.x0 + b.x1) / 2)) / ((b.x1 - b.x0) / 2);

const BOARDS: Coat = ['planks', 0x9a6c42], STRAW: Coat = ['litter', 0xd9b561], PALE: Coat = ['planks', 0xb98a58], MUD: Coat = ['mud', 0x6a4c34], LIME: Coat = ['stone', 0xd8cdb6];
export const ROOMS: Room[] = [
  room('cowin', 'cows', [-46, 46], [0, 98], [1238, 1262], BOARDS, STRAW, BOARDS), room('cows', 'cows', [-206, 206], [0, 236], [1256, 1834], BOARDS, STRAW, BOARDS), room('cowout', 'cows', [-46, 46], [0, 98], [1828, 1852], BOARDS, STRAW, BOARDS),
  room('henin', 'hens', [-218, -162], [5, 64], [2193, 2216], PALE, STRAW, PALE), room('hens', 'hens', [-326, -54], [5, 182], [2211, 2644], PALE, STRAW, PALE), room('henout', 'hens', [-218, -162], [5, 64], [2638, 2662], PALE, STRAW, PALE),
  room('pigin', 'pigs', [152, 228], [0, 92], [2193, 2216], LIME, MUD, BOARDS), room('pigs', 'pigs', [44, 346], [0, 178], [2211, 2644], LIME, MUD, BOARDS), room('pigout', 'pigs', [152, 228], [0, 92], [2638, 2662], LIME, MUD, BOARDS),
  room('stin', 'stable', [-48, 48], [0, 104], [3548, 3572], BOARDS, STRAW, BOARDS), room('stable', 'stable', [-201, 201], [0, 158], [3566, 4524], BOARDS, STRAW, BOARDS),
  room('hatch', 'loft', [-48, 48], [150, 180], [4012, 4166], BOARDS, BOARDS, BOARDS), room('loft', 'loft', [-201, 201], [172, 342], [3566, 4524], BOARDS, PALE, BOARDS), room('loftout', 'loft', [-46, 46], [172, 264], [4518, 4542], BOARDS, PALE, BOARDS),
];

/** What grows on a piece of ground: its colour, and how thick the grass is. */
export const POND = { x: 196, s: 5340, a: 190, b: 290 };
export const CORN = { x0: -430, x1: 30, s0: 5084, s1: 5650 };
/** The rows of corn stand that far apart, with an alley between each two; two of them are open further on. */
export const ROWS = Array.from({ length: 11 }, (_, i) => -169 + (i - 6) * 42);
export const rowGap = (x: number, s: number): boolean => Math.abs(x + 169) < 2 && ((s > 5292 && s < 5366) || (s > 5490 && s < 5562));
const wave = (x: number, s: number): number => sin(x / 83 + sin(s / 61)) * 0.5 + sin(s / 97 + sin(x / 47) * 1.3) * 0.5;
const G = new THREE.Color(), H = new THREE.Color();
export function ground(x: number, s: number, out: THREE.Color): number {
  const n = wave(x, s), edge = (d: number, soft = 24): number => THREE.MathUtils.smoothstep(d + n * 14, 0, soft), mix = (c: number, k: number): void => { out.lerp(H.setHex(c), k); };
  let grass = 1;
  out.setHex(0x5f8f3a).lerp(G.setHex(0x87a348), 0.5 + 0.5 * n * 0.9);
  const far = edge(abs(x) - 620, 60);
  if (far > 0) { // other people's fields, in squares
    const i = Math.floor((x + n * 20) / 430), j = Math.floor((s + n * 20) / 560), v = abs(sin(i * 91.3 + j * 47.7) * 4375.5) % 1, hedge = max(0, 1 - min(abs(((x + n * 20) / 430) % 1), 1 - abs(((x + n * 20) / 430) % 1)) * 26, 1 - min(abs(((s + n * 20) / 560) % 1), 1 - abs(((s + n * 20) / 560) % 1)) * 30);
    mix([0xd9b548, 0x7ba548, 0xa98a5a, 0x5c8f44, 0xc9a54e, 0x8fb25a][Math.floor(v * 6)], far);
    mix(0x36592c, hedge * far);
  }
  const bare = (c: number, k: number): void => { if (k > 0) { mix(c, k); grass *= 1 - k; } };
  bare(0xb39468, (1 - edge(abs(x - (s < -240 ? 4 - (s + 240) * 0.055 : 0)) - 24)) * (1 - edge(s + 60, 120)));
  bare(0xa88c60, (1 - edge(abs(x) - 60, 50)) * edge(s - 1060, 90) * (1 - edge(s - 1900, 40)) * 0.9);
  bare(0xb89c70, (1 - edge(abs(x) - 430, 90)) * edge(s - 1850, 60) * (1 - edge(s - 3600, 60)) * 0.95);
  for (const b of BARNS) if (x > b.x0 - 14 && x < b.x1 + 14 && s > b.s0 - 14 && s < b.s1 + 14) bare(0x8a7048, 1);
  bare(0x74563a, (1 - edge(max(CORN.x0 - 20 - x, x - CORN.x1 - 20, CORN.s0 - 20 - s, s - CORN.s1 - 20))));
  const wet = hypot((x - POND.x) / POND.a, (s - POND.s) / POND.b);
  bare(0x6d5a3c, 1 - THREE.MathUtils.smoothstep(wet + n * 0.03, 1, 1.16));
  bare(0xa89468, (1 - edge(abs(x) - 110, 50)) * edge(s - 5990, 60) * (1 - edge(s - 6340, 60)) * 0.55);
  return grass;
}
/** How high the land is: level all along the way, with hills on either side. */
export function rise(x: number, s: number): number {
  const d = max(0, abs(x) - 760, -1100 - s, s - 7500);
  return d ? THREE.MathUtils.smoothstep(d, 0, 1500) * (150 + 110 * sin(x / 610 + s / 900) + 80 * sin(s / 470 + 1)) : 0;
}

// ---------------------------------------------------------------- all that stands there

const WOOD = 0xa9794a, DARK = 0x6a4a30, IRON = 0x4a5054, STEEL = 0x9aa4a8, BLACK = 0x24262a, YELLOW = 0xf0c040, GREEN = 0x4f9a52, ORANGE = 0xe8863a;

/** Round and round: two straights of length `l`, `w` apart, joined by half circles. Returns how far along which straight it is. */
function lap(u: number, x: number, s: number, l: number, w: number, out: V3): { yaw: number; lane: number; k: number } {
  const r = abs(w) / 2, turn = PI * r, all = 2 * l + 2 * turn, side = Math.sign(w);
  let d = (((u % 1) + 1) % 1) * all;
  if (d < l) { out.set(x, 0, -(s + d)); return { yaw: 0, lane: 0, k: d / l }; }
  d -= l;
  if (d < turn) { const a = d / r; out.set(x + side * (r - cos(a) * r), 0, -(s + l + sin(a) * r)); return { yaw: -side * a, lane: -1, k: 0 }; }
  d -= turn;
  if (d < l) { out.set(x + w, 0, -(s + l - d)); return { yaw: PI, lane: 1, k: d / l }; }
  const a = (d - l) / r;
  out.set(x + side * (r + cos(a) * r), 0, -(s - sin(a) * r));
  return { yaw: PI - side * a, lane: -1, k: 0 };
}

interface Fit { f: Fitter; herd: Animal[] }
function fit(): Fit {
  const f = new Fitter(), herd: Animal[] = [], rnd = seeded('the giant farm'), pick = <T>(l: readonly T[]): T => l[Math.floor(rnd() * l.length)];
  type More = Partial<Omit<Animal, 'mood'>> & { mood?: Partial<Mood> };
  const put = (kind: string, coat: string, x: number, s: number, yaw: number, k: number, o: More = {}): void => { herd.push({ kind, x, s, yaw, k, room: 'out', y: 0, dyes: COATS[coat], ...o, mood: { down: 0, pace: 0, seed: rnd(), ...o.mood } }); };
  const graze = { mood: { down: 1 } };
  const post = (x: number, s: number, h: number, w = 7): void => { f.box('planks', WOOD, x, -2, s, w, h + 2, w); };
  const fence = (x0: number, s0: number, x1: number, s1: number, h = 46): void => {
    const long = hypot(x1 - x0, s1 - s0), n = Math.max(1, Math.round(long / 74)), yaw = Math.atan2(x1 - x0, -(s1 - s0));
    for (let i = 0; i <= n; i++) post(x0 + ((x1 - x0) * i) / n, s0 + ((s1 - s0) * i) / n, h);
    for (let i = 0; i < n; i++) for (const y of [0.42, 0.78]) f.box('planks', WOOD, x0 + ((x1 - x0) * (i + 0.5)) / n, h * y, s0 + ((s1 - s0) * (i + 0.5)) / n, 2.6, 6, long / n, { yaw });
  };
  const bale = (x: number, s: number, lying = false): void => { if (lying) f.cyl('hay', 0xd9b561, x, 0, s, 40, 62); else f.cyl('hay', 0xd9b561, x, 39, s, 40, 66, { axis: 'x' }); };
  const block = (r: number, x: number, y: number, s: number, turned = false): void => { f.box('hay', 0xdcb95f, x, y, s, turned ? 88 : 46, 38, turned ? 46 : 88, { yaw: r }); for (const q of [-1, 1]) f.box('plain', RED, x + (turned ? q * 22 : 0), y - 0.2, s + (turned ? 0 : q * 22), turned ? 1.4 : 46.6, 38.5, turned ? 46.6 : 1.4, { yaw: r, ghost: true }); };
  const lantern = (id: string, x: number, y: number, s: number, far = 190, k = 1.5, long = 30): void => { f.cyl('steel', IRON, x, y + 5, s, 0.4, long, { ghost: true }).ball('lamp', 0xffdca4, x, y, s, 4.5, 5.5, 4.5, { ghost: true }).cyl('plain', IRON, x, y + 4, s, 6, 3, { r1: 2, ghost: true }).lamp(id, x, y - 4, s, far, 0xffc27a, k); };
  /** A window in a side wall; outside it is dark, inside the morning comes in. */
  const pane = (id: string, side: 1 | -1, wall: number, y: number, s: number, w = 34, h = 36): void => {
    f.box('pane', 0xdff0f6, wall - side * 0.5, y, s, 1, h, w, { ghost: true }).box('pane', 0xdff0f6, wall + side * 6.9, y, s, 1, h, w, { ghost: true }).lamp(id, wall - side * 26, y + h / 2 - 6, s, 170, 0xdbe9f2, 1.05);
    for (const q of [-1, 1]) for (const d of [0, 1]) f.box('plain', LINEN, wall + (d ? side * 7.2 : -side * 0.8), y - 2, s + q * (w / 2 + 2), 2, h + 4, 4, { ghost: true }).box('plain', LINEN, wall + (d ? side * 7.2 : -side * 0.8), q > 0 ? y + h : y - 4, s, 2, 4, w + 8, { ghost: true });
  };
  const churn = (x: number, s: number, y = 0): void => { f.cyl('steel', STEEL, x, y, s, 9, 24).cyl('steel', STEEL, x, y + 24, s, 9, 7, { r1: 5 }).cyl('steel', STEEL, x, y + 31, s, 6, 4); };
  const pail = (x: number, s: number, c = STEEL): void => { f.cyl('steel', c, x, 0, s, 6.5, 15, { r1: 8.5 }); };
  const tree = (x: number, s: number, k: number): void => put(rnd() < 0.5 ? 'treeA' : 'treeB', 'tree', x, s, rnd() * 6.28, k);

  // ---- down the lane and in at the gate
  for (const q of [-1, 1]) {
    f.box('planks', DARK, q * 66, -2, -240, 11, 138, 11).cyl('planks', WOOD, q * 66, 136, -240, 8, 5, { r1: 2 });
    fence(q * 74, -240, q * 430, -230); fence(q * 70, -250, q * 92, -700);
  }
  f.box('planks', DARK, 0, 118, -240, 148, 8, 7);
  const hinge = (x: number, yaw: number): void => { for (let i = 0; i < 5; i++) f.box('planks', LINEN, x + sin(yaw) * 46, 8 + i * 11, -240 + cos(yaw) * 46, 2.6, 5, 92, { yaw: -yaw }); for (const d of [4, 46, 88]) f.box('planks', LINEN, x + sin(yaw) * d, 4, -240 + cos(yaw) * d, 3.4, 54, 5, { yaw: -yaw }); };
  hinge(-60, -0.5); hinge(60, 0.5);
  put('cock', 'cock', 66, -240, 2.4, 78, { y: 140 });
  f.box('planks', WOOD, 112, 0, -330, 7, 60, 7).cyl('paint', RED, 112, 70, -330, 11, 30, { axis: 'z' }).box('paint', RED, 112, 59, -330, 22, 11, 30).box('paint', YELLOW, 124, 70, -322, 1.4, 14, 5); // the letter box
  for (const [x, s, k] of [[-190, -560, 38], [230, -470, 34], [-260, -330, 30], [300, 140, 40], [-330, 700, 42], [330, 1100, 36], [-420, 1240, 40], [480, 2350, 36], [-470, 2420, 38], [-430, 3700, 40], [420, 4100, 38], [-400, 4620, 36], [380, 4700, 34], [420, 5620, 40], [-300, 6060, 34], [330, 6220, 36], [-310, 6900, 42], [290, 7060, 36], [160, 7300, 34]]) tree(x, s, k);
  for (let i = 0; i < 26; i++) { const q = i % 2 ? 1 : -1; put('bush', 'bush', q * (400 + rnd() * 160), -500 + i * 300 + rnd() * 90, rnd() * 6, 22 + rnd() * 22); }

  // ---- the cows: under the first and the third, between their legs
  put('cow', 'cow', -5, 60, -PI / 2, 58);
  put('cow', 'cow', -150, 210, 0.5, 56, graze);
  put('red', 'red', 200, 180, 2.5, 56);
  put('cow', 'cow', 62, 530, PI / 2, 58);
  put('cow', 'cow', -112, 440, 2.1, 56, graze); put('red', 'red', 206, 420, -2.2, 56, graze); put('cow', 'jersey', -210, 620, -0.9, 52); put('horned', 'jersey', 150, 720, 1.9, 54, graze); put('cow', 'cow', 52, 860, 0.3, 56); put('cow', 'cow', -196, 900, -1.8, 56, graze); put('bull', 'bull', 250, 560, 1.1, 64);
  put('cow', 'cow', 118, 40, 1.2, 30); put('cow', 'red', -96, 760, 0.2, 29, graze); // calves
  put('donkey', 'donkey', 176, 980, 2.2, 52); put('goat', 'goat', -160, 1060, -1, 52, { y: 78.5 }); put('goat', 'goat', 236, 800, 2.1, 50);
  bale(-160, 1060); bale(150, 1130); bale(-300, 330); bale(300, 900, true); bale(-320, 1010, true); bale(330, 300);
  f.cyl('steel', STEEL, -90, 0, 300, 26, 20).cyl('pond', 0x3f7a78, -90, 19, 300, 24, 1.4, { ghost: true }); // a tub to drink from
  fence(-430, -230, -440, 1160); fence(430, -230, 440, 1160); fence(-440, 1160, -214, 1240); fence(440, 1160, 214, 1240);

  // ---- the cowshed: one row with its tails to the gangway, one with its heads
  for (let i = 0; i < 6; i++) {
    const s = 1322 + i * 90;
    put(i % 3 === 1 ? 'red' : 'cow', i % 3 === 1 ? 'red' : 'cow', -128, s, PI / 2, 54, { room: 'cows' });
    put(i % 3 === 2 ? 'horned' : 'cow', i % 3 === 2 ? 'jersey' : 'cow', 138, s, PI / 2, 54, { room: 'cows' });
    for (const q of [-1, 1]) { for (const y of [34, 62]) f.cyl('steel', STEEL, q * 136, y, s + 45, 1.6, 128, { axis: 'x' }); f.cyl('steel', STEEL, q * 72, 0, s + 45, 2.2, 68).box('planks', DARK, q * 196, 0, s, 20, 26, 78).box('hay', 0xc9a54e, q * 196, 25, s, 15, 5, 72, { ghost: true }); pane('cows', q as 1 | -1, q * 206, 82, s + (q > 0 ? 45 : 0)); }
    f.box('planks', DARK, 0, 150, s + 45, 410, 11, 9).box('planks', DARK, 0, 156, s + 45, 9, 82, 7);
    if (i % 2 === 0) lantern('cows', 0, 122, s + 44, 210, 1.3);
  }
  for (const [x, s] of [[-64, 1290], [-64, 1272], [66, 1284], [-58, 1812], [62, 1806], [78, 1816]]) churn(x, s);
  pail(58, 1372); pail(-52, 1500, 0x5a7f9a); f.cyl('planks', WOOD, -50, 16, 1478, 9, 3).cyl('planks', WOOD, -50, 0, 1478, 1.6, 16); // the milking stool
  f.move('swing', 'cows', 0, 150, 1592, { far: 0.16, rate: 0.55 }, [zoneBox(0, 90, 1592, 44, 60, 30)], () => { f.cyl('steel', IRON, 0, -32, 0, 0.5, 32).cyl('steel', 0x5a7f9a, 0, -48, 0, 7, 16, { r1: 9 }); });
  f.lamp('cowin', 0, 80, 1246, 110, 0xe6eef0, 1).lamp('cows', 0, 60, 1284, 150, 0xe6eef0, 1).lamp('cowout', 0, 80, 1846, 110, 0xe6eef0, 1).lamp('cows', 0, 60, 1806, 150, 0xe6eef0, 1);

  // ---- hens: outside, and at home
  for (const [x, s, yaw, c, cock] of [[-60, 1955, 0.6, 'hen', 0], [70, 2040, -2, 'white', 0], [10, 2090, 2.6, 'speckled', 0], [-40, 2150, 1.1, 'cock', 1], [-250, 2000, -1.4, 'hen', 0], [-300, 2090, 2, 'white', 0], [270, 2010, 1.5, 'hen', 0], [0, 2250, -0.4, 'white', 0], [-6, 2400, 3, 'hen', 0], [310, 2120, 2.4, 'speckled', 0]] as const) put(cock ? 'cock' : 'hen', c, x, s, yaw, cock ? 82 : 74);
  for (const q of [-1, 1]) f.box('planks', WOOD, -190 + q * 22, 0, 2162, 3, 3, 60, { ghost: true });
  f.box('planks', WOOD, -190, 0, 2184, 54, 5, 22);
  for (let i = 0; i < 6; i++) f.box('planks', DARK, -190, 0.5, 2150 + i * 6, 48, 1.4, 1.6, { ghost: true });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { // nests, two rows of them
    const s = 2262 + i * 62, y = 24 + j * 52;
    f.box('planks', WOOD, -306, y, s, 38, 3, 58).box('planks', WOOD, -306, y, s + 31, 38, 46, 3).box('planks', WOOD, -288.5, y, s, 3, 11, 58).box('hay', 0xdcb95f, -307, y + 3, s, 34, 5, 56, { ghost: true });
    if ((i + j) % 3) put('hen', pick(['hen', 'white', 'speckled']), -304, s, -PI / 2, 62, { room: 'hens', y: y + 1 });
    else for (let e = 0; e < 4; e++) f.ball('paint', e % 2 ? 0xf3ead8 : 0xd9a878, -305 + (e % 2) * 9, y + 11, s - 12 + e * 8, 3.2, 3.2, 4.2, { ghost: true });
  }
  for (let i = 0; i < 4; i++) { const s = 2270 + i * 104, y = 62 + (i % 2) * 26; f.cyl('planks', WOOD, -86, y, s, 2.4, 92, { axis: 'z' }); for (const e of [-1, 1]) f.cyl('planks', DARK, -86, 0, s + e * 44, 2, y); put('hen', pick(['hen', 'white', 'speckled']), -86, s - 22, PI / 2 + (rnd() - 0.5), 62, { room: 'hens', y: y + 1.6 }); if (i % 2) put('hen', pick(['hen', 'white']), -86, s + 24, PI / 2 + (rnd() - 0.5), 62, { room: 'hens', y: y + 1.6 }); }
  for (const [s, y] of [[2310, 116], [2410, 16], [2500, 122], [2590, 112]]) f.cyl('planks', WOOD, -190, y, s, 2.6, 268, { axis: 'x' }); // across the room
  put('hen', 'white', -190, 2410, 0.2, 40, { room: 'hens', y: 18 }); put('cock', 'cock', -150, 2500, 1.2, 66, { room: 'hens', y: 124 }); put('hen', 'hen', -232, 2590, -2, 62, { room: 'hens', y: 114 });
  put('hen', 'speckled', -240, 2290, 1, 62, { room: 'hens', y: 5 }); put('hen', 'hen', -142, 2350, -2.4, 62, { room: 'hens', y: 5 }); put('hen', 'white', -226, 2470, 2.8, 62, { room: 'hens', y: 5 }); put('hen', 'hen', -130, 2590, 0.4, 62, { room: 'hens', y: 5 });
  for (let i = 0; i < 4; i++) pane('hens', 1, -54, 92, 2262 + i * 104, 30, 22), i % 2 && lantern('hens', -190, 138, 2262 + i * 104, 190, 1.2);
  f.lamp('henin', -190, 54, 2206, 70, 0xe6eef0, 1).lamp('hens', -190, 50, 2236, 130, 0xe6eef0, 1).lamp('henout', -190, 54, 2650, 70, 0xe6eef0, 1).lamp('hens', -190, 50, 2622, 130, 0xe6eef0, 1);

  // ---- pigs
  for (const s of [2316, 2424, 2532]) f.box('stone', 0xb9ab94, 195, 0, s, 302, 26, 8);
  for (const [x, s, yaw, c, k, down] of [[104, 2268, 2.2, 'pig', 62, 0], [290, 2262, -0.7, 'saddle', 62, 1], [286, 2372, 1.4, 'pig', 64, 0], [108, 2380, -1.2, 'pig', 62, 1], [102, 2482, 0.3, 'saddle', 62, 0], [292, 2478, 2.6, 'pig', 62, 1], [110, 2590, -2, 'pig', 62, 0], [286, 2588, 1.9, 'pig', 64, 0]] as const) put('pig', c, x, s, yaw, k, { room: 'pigs', mood: { down } });
  for (const [s, n] of [[2370, 4], [2478, 5]] as const) for (let i = 0; i < n; i++) put('piglet', i % 2 ? 'saddle' : 'pig', 196, s, 0, 30, { room: 'pigs', mood: { pace: 2.1, seed: 0.01 + i / 10 }, reach: i ? [] : [zoneBox(196, 0, s, 110, 30, 84)], path: (t, p) => { const a = -t * 0.9 + i * 0.62; p.set(196 + cos(a) * 42, 0, -(s + sin(a) * 30)); return { yaw: Math.atan2(-sin(a) * 42, -cos(a) * 30) }; } });
  f.box('planks', DARK, 322, 0, 2316, 34, 16, 84).box('mud', 0xa9824e, 322, 15, 2316, 28, 2, 78, { ghost: true }).box('planks', DARK, 66, 0, 2532, 34, 16, 84).box('mud', 0xa9824e, 66, 15, 2532, 28, 2, 78, { ghost: true });
  for (let i = 0; i < 4; i++) { for (const q of [-1, 1]) pane('pigs', q as 1 | -1, q > 0 ? 346 : 44, 70, 2262 + i * 106, 30, 26); f.box('planks', DARK, 195, 116, 2270 + i * 104, 302, 9, 8); if (i % 2) lantern('pigs', 195, 104, 2262 + i * 104, 190, 1.2, 14); }
  f.lamp('pigin', 190, 80, 2206, 90, 0xe6eef0, 1).lamp('pigs', 190, 60, 2236, 140, 0xe6eef0, 1).lamp('pigout', 190, 80, 2650, 90, 0xe6eef0, 1).lamp('pigs', 190, 60, 2622, 140, 0xe6eef0, 1);

  // ---- the yard: a tractor to fly under, geese on parade, and the washing
  const wheel = (x: number, s: number, r: number, w: number): void => { f.cyl('plain', BLACK, x, r, s, r, w, { axis: 'z' }).cyl('paint', YELLOW, x, r, s, r * 0.58, w + 2, { axis: 'z' }).cyl('paint', RED, x, r, s, r * 0.2, w + 6, { axis: 'z' }); for (let i = 0; i < 18; i++) { const a = (i * PI) / 9; f.box('plain', BLACK, x + cos(a) * r, r + sin(a) * r - 1.5, s, 5, 3, w, { ghost: true }); } };
  for (const q of [-1, 1]) wheel(-62, 3100 + q * 58, 50, 24), wheel(86, 3100 + q * 42, 27, 14);
  f.cyl('steel', IRON, -62, 50, 3100, 5, 96, { axis: 'z' }).cyl('steel', IRON, 86, 27, 3100, 3, 76, { axis: 'z' }).box('steel', IRON, 86, 27, 3100, 10, 26, 12).box('paint', RED, -50, 44, 3100, 60, 34, 44).box('paint', RED, 44, 48, 3100, 132, 12, 30).box('paint', RED, 50, 60, 3100, 112, 30, 34).cyl('paint', RED, 50, 90, 3100, 17, 112, { axis: 'x' }).box('steel', 0xd8dcd8, 107, 54, 3100, 3, 44, 30);
  for (let i = 0; i < 7; i++) f.box('plain', BLACK, 109, 58 + i * 5.4, 3100, 1, 2.4, 26, { ghost: true });
  for (const q of [-1, 1]) f.ball('lamp', 0xfff0d0, 100, 84, 3100 + q * 23, 5, 5, 5, { ghost: true }).cyl('paint', RED, -62, 52, 3100 + q * 58, 56, 20, { axis: 'z', ghost: true }).box('paint', RED, -62, 96, 3100 + q * 58, 78, 8, 30);
  f.box('paint', YELLOW, -60, 78, 3100, 34, 7, 34).box('paint', YELLOW, -77, 84, 3100, 6, 24, 34).cyl('steel', BLACK, -14, 96, 3100, 1.4, 24).cyl('plain', BLACK, -14, 119, 3100, 14, 2.4).cyl('steel', IRON, 62, 104, 3112, 3, 50).cyl('steel', IRON, 62, 152, 3112, 3.8, 6);
  for (let i = 0; i < 8; i++) put('goose', 'goose', 0, 3330, 0, 50, { mood: { pace: 1.1, seed: 0.03 + i / 9 }, reach: i ? [] : [zoneBox(0, 0, 3330, 560, 48, 120)], path: (t, p) => { const w = lap(t * 0.014 + i * 0.052, 0, 0, 430, 66, p), x = -p.z - 215; p.set(x, 0, -(3297 + p.x)); return { yaw: w.yaw - PI / 2 }; } });
  put('dog', 'dog', -130, 2960, -2.3, 78); put('cat', 'cat', 150, 2960, 2.4, 92, { y: 44 });
  put('hen', 'hen', 220, 3040, -1, 74); for (let i = 0; i < 7; i++) put('chick', 'chick', 0, 0, 0, 82, { mood: { pace: 1, seed: i / 7 }, reach: i ? [] : [zoneBox(214, 0, 3040, 110, 14, 110)], path: (t, p) => { const a = t * 0.35 + i * 0.3; p.set(214 + cos(a) * (40 + (i % 2) * 6), 0, -(3040 + sin(a) * 44)); return { yaw: Math.atan2(sin(a) * 42, cos(a) * 44) }; } });
  f.box('stone', 0xb9ab94, 150, 0, 2960, 90, 42, 34).box('pond', 0x3f7a78, 150, 41, 2975, 78, 1, 0.5, { ghost: true }).cyl('steel', 0x2f6a5c, 220, 0, 2960, 5, 74).cyl('steel', 0x2f6a5c, 220, 74, 2960, 8, 10, { r1: 3 }).cyl('steel', 0x2f6a5c, 208, 58, 2960, 2.6, 24, { axis: 'x' }).box('steel', 0x2f6a5c, 236, 62, 2960, 32, 3, 3);
  for (const x of [-360, -120]) f.cyl('planks', WOOD, x, 0, 3190, 4, 136).box('planks', WOOD, x, 130, 3190, 30, 5, 5);
  f.cyl('plain', LINEN, -240, 133, 3190, 0.5, 240, { axis: 'x', ghost: true });
  const hang = (x: number, make: () => void): void => { f.move('swing', 'out', x, 133, 3190, { far: 0.03, rate: 0.5, phase: x }, [zoneBox(x, 40, 3190, 54, 92, 46)], make); };
  hang(-318, () => { f.box('shirt', RED, 0, -50, 0, 38, 48, 1.6); for (const q of [-1, 1]) f.box('shirt', RED, q * 25, -34, 0, 15, 28, 1.6); });
  hang(-250, () => { f.box('cloth', 0x2f5f8f, 0, -40, 0, 30, 40, 1.6); for (const q of [-1, 1]) f.box('cloth', 0x2f5f8f, q * 8.5, -84, 0, 13, 46, 1.6).box('cloth', 0x2f5f8f, q * 9, 0, 0, 4, 6, 1); });
  hang(-190, () => { for (const q of [-1, 1]) f.box('cloth', q > 0 ? YELLOW : GREEN, q * 11, -36, 0, 10, 34, 1.6).box('cloth', q > 0 ? YELLOW : GREEN, q * 11 + 5, -40, 0, 20, 10, 1.6); });
  hang(-146, () => { f.box('cloth', LINEN, 0, -44, 0, 34, 44, 1.4); });
  f.cyl('steel', 0xb9c2c4, 470, 0, 2960, 62, 300).ball('steel', 0xc9d2d4, 470, 300, 2960, 62, 46, 62).cyl('steel', 0xb9c2c4, 470, 0, 3110, 48, 230).ball('steel', 0xc9d2d4, 470, 230, 3110, 48, 36, 48); // silos
  for (let i = 0; i < 12; i++) f.box('plain', IRON, 407, 14 + i * 24, 2960, 2, 2, 16, { ghost: true });
  // A wind pump over the pigs' end of the yard.
  for (const q of [-1, 1]) for (const e of [-1, 1]) f.box('steel', STEEL, 430 + q * 16, 0, 2100 + e * 16, 4, 250, 4);
  for (let i = 1; i < 6; i++) for (const q of [-1, 1]) f.box('steel', STEEL, 430, i * 42, 2100 + q * 16, 34, 2.4, 2.4, { ghost: true }).box('steel', STEEL, 430 + q * 16, i * 42, 2100, 2.4, 2.4, 34, { ghost: true });
  f.box('paint', RED, 430, 250, 2136, 3, 34, 52).cyl('steel', IRON, 430, 264, 2100, 4, 50, { axis: 'z' });
  f.move('wheel', 'out', 430, 264, 2072, { far: 0, rate: 0.9, size: 70 }, [], () => { for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; for (const r of [22, 36, 50, 62]) f.box('steel', i % 2 ? LINEN : 0xd9dde0, cos(a) * r, sin(a) * r - 5, 0, 9 + r * 0.1, 10 + r * 0.1, 1.2, { ghost: true }); } f.cyl('steel', IRON, 0, 0, 0, 7, 5, { axis: 'z' }); });
  // A cart with pumpkins.
  f.box('planks', WOOD, 300, 34, 3260, 120, 5, 62); for (const q of [-1, 1]) { f.box('planks', WOOD, 300, 39, 3260 + q * 30, 120, 20, 3); f.cyl('planks', DARK, 270, 27, 3260 + q * 40, 27, 6, { axis: 'z' }).cyl('planks', DARK, 336, 27, 3260 + q * 40, 27, 6, { axis: 'z' }); }
  for (let i = 0; i < 8; i++) f.ball('paint', ORANGE, 254 + (i % 4) * 30, 50 + (i > 5 ? 20 : 0), 3246 + Math.floor(i / 4) * 27, 16, 13, 15).cyl('plain', GREEN, 254 + (i % 4) * 30, 62 + (i > 5 ? 20 : 0), 3246 + Math.floor(i / 4) * 27, 2, 7, { ghost: true });
  for (const [x, s] of [[-250, 3480], [-292, 3486], [250, 3490]]) f.cyl('planks', WOOD, x, 0, s, 19, 46).cyl('steel', IRON, x, 8, s, 19.6, 4, { ghost: true }).cyl('steel', IRON, x, 34, s, 19.6, 4, { ghost: true });
  f.box('planks', DARK, -560, 0, 2853, 60, 100, 6, { ghost: true }); for (const x of [-710, -630, -540]) f.box('pane', 0x9fc4d4, x, 110, 2857, 34, 36, 3, { ghost: true }); for (const s of [2920, 3020, 3120, 3210]) for (const y of [40, 110]) f.box('pane', 0x9fc4d4, -497, y, s, 3, 36, 34, { ghost: true });

  // ---- the stable, and through the hatch into the hay
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) {
    const s = 3618 + i * 84, c = pick(['bay', 'grey', 'chestnut', 'black']);
    put('horse', c, q * 124, s, (q * PI) / 2, 55, { room: 'stable' });
    f.box('planks', WOOD, q * 72, 0, s, 6, 66, 70).box('planks', DARK, q * 68.6, 28, s, 1, 6, 66, { ghost: true }).box('planks', DARK, q * 72, 0, s + 42, 9, 150, 9).box('planks', WOOD, q * 137, 0, s + 42, 126, 92, 5).box('planks', DARK, q * 72, 138, s, 9, 12, 84);
    pane('stable', q as 1 | -1, q * 201, 96, s, 32, 30);
  }
  for (const q of [-1, 1]) f.box('planks', DARK, q * 72, 0, 3576, 9, 150, 9);
  for (let i = 0; i < 4; i++) lantern('stable', 0, 128, 3640 + i * 96, 190, 1.15, 26);
  f.move('swing', 'stable', 0, 158, 3592, { far: 0.12, rate: 0.5 }, [zoneBox(0, 104, 3592, 40, 54, 26)], () => { f.cyl('steel', IRON, 0, -34, 0, 0.5, 34).cyl('plain', IRON, 0, -40, 0, 8, 6, { r1: 3 }).ball('lamp', 0xffdca4, 0, -46, 0, 5, 7, 5); });
  for (const [x, y, s, r] of [[-120, 0, 4070, 0.2], [-120, 38, 4074, 0.1], [-170, 0, 4080, 0], [124, 0, 4070, -0.2], [170, 0, 4084, 0.1], [126, 38, 4080, 0], [-130, 0, 4230, 0], [130, 0, 4250, 0.3]]) block(r, x, y, s);
  for (const q of [-1, 1]) pane('stable', q as 1 | -1, q * 201, 90, 4060, 40, 34);
  for (const s of [3990, 4200, 4330, 4450]) lantern('stable', 0, 120, s, 200, 1.1, 34);
  f.box('planks', DARK, 52, 0, 4150, 5, 190, 5).box('planks', DARK, 52, 0, 4128, 5, 190, 5); for (let i = 0; i < 12; i++) f.box('planks', WOOD, 52, 12 + i * 15, 4139, 3, 3, 22, { ghost: true }); // the ladder
  for (const [x, y, s, r] of [[-150, 172, 4060, 0], [-150, 210, 4064, 0.1], [-102, 172, 4050, 0], [150, 172, 4070, 0], [104, 172, 4064, 0.1], [150, 210, 4074, -0.1], [-130, 172, 4200, 0], [-168, 172, 4210, 0], [-140, 210, 4206, 0.2], [120, 172, 4240, 0], [166, 172, 4250, 0.1], [140, 210, 4240, 0], [-120, 172, 4360, 0.1], [-166, 172, 4370, 0], [-140, 210, 4362, 0], [126, 172, 4400, -0.1], [168, 172, 4410, 0], [-130, 172, 4480, 0], [0, 172, 3900, 0], [-50, 172, 3890, 0], [50, 172, 3896, 0], [0, 210, 3894, 0.1]]) block(r, x, y, s);
  for (const s of [3960, 4080, 4200, 4320, 4440]) f.box('planks', DARK, 0, 258, s, 404, 10, 9).box('planks', DARK, 0, 266, s, 9, 74, 8).lamp('loft', 0, 250, s, 190, 0xffcf94, 0.9);
  put('cat', 'cat', 46, 4320, 2.9, 88, { room: 'loft', y: 266 });
  f.move('swing', 'loft', 0, 258, 4440, { far: 0.3, rate: 0.5 }, [zoneBox(0, 232, 4440, 90, 40, 20)], () => { f.cyl('planks', 0xc9a878, 0, -18, 0, 0.8, 18).cyl('steel', IRON, 0, -24, 0, 2, 7); });
  for (let i = 0; i < 5; i++) for (const q of [-1, 1]) pane('loft', q as 1 | -1, q * 201, 190, 3950 + i * 120, 34, 32);
  f.lamp('stin', 0, 88, 3560, 120, 0xe6eef0, 1).lamp('stable', 0, 60, 3590, 150, 0xe6eef0, 0.9).lamp('loftout', 0, 240, 4530, 120, 0xe6eef0, 1.1).lamp('loft', 0, 226, 4494, 170, 0xe6eef0, 1.1);
  f.box('planks', DARK, 0, 300, 4560, 9, 9, 60).cyl('planks', 0xc9a878, 0, 272, 4584, 0.8, 30, { ghost: true }); // the hoist over the hayloft door

  // ---- the pond: under the footbridge, among the ducks
  for (const q of [-1, 1]) for (const e of [-1, 1]) f.cyl('planks', DARK, 200 + q * 52, -4, 5230 + e * 15, 4, 84);
  f.box('planks', WOOD, 200, 50, 5230, 330, 6, 40); for (const e of [-1, 1]) { f.box('planks', WOOD, 200, 76, 5230 + e * 17, 330, 5, 4); for (let i = 0; i < 9; i++) f.box('planks', WOOD, 44 + i * 39, 50, 5230 + e * 17, 5, 30, 5); }
  for (const q of [-1, 1]) f.box('planks', WOOD, 200 + q * 190, 0, 5230, 60, 50, 40);
  for (let i = 0; i < 5; i++) put('duck', i % 2 ? 'duck' : 'goose', 0, 0, 0, 46, { y: -12, mood: { pace: 0, seed: i / 5 }, reach: i ? [] : [zoneBox(200, 0, 5400, 190, 22, 210)], path: (t, p) => { const a = t * 0.13 + i * 0.42; p.set(200 + cos(a) * 92, -12 + sin(t * 1.6 + i) * 0.6, -(5400 + sin(a) * 96)); return { yaw: Math.atan2(sin(a) * 92, cos(a) * 96) }; } });
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = 0.3 + rnd() * 0.6, x = POND.x + cos(a) * POND.a * r, s = POND.s + sin(a) * POND.b * r; if (abs(s - 5230) < 40) continue; f.cyl('leaf', 0x4f8f48, x, 0.8, s, 12 + rnd() * 9, 1, { ghost: true }); if (i % 4 === 0) { f.ball('paint', 0xf6efe4, x, 5, s, 6, 4, 6, { ghost: true }).ball('paint', YELLOW, x, 7.5, s, 2.6, 2.6, 2.6, { ghost: true }); } }
  for (let i = 0; i < 70; i++) { const a = rnd() * 6.28, r = 0.93 + rnd() * 0.16, x = POND.x + cos(a) * POND.a * r, s = POND.s + sin(a) * POND.b * r, h = 70 + rnd() * 56; if (abs(x - 200) < 46 && (s < 5130 || s > 5540)) continue; f.cyl('plain', 0x6f8f3f, x, -3, s, 1.3, h).cyl('cloth', 0x5a3820, x, h - 24, s, 3.4, 20, { ghost: true }); } // bulrushes

  // ---- sheep, over one hurdle after another
  for (const q of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const s = 6060 + i * 74; for (const y of [8, 22]) f.box('planks', LINEN, q * 64, y, s, 46, 5, 3); for (const e of [-1, 1]) f.box('planks', LINEN, q * 64 + e * 23, 0, s, 4, 34, 4); }
    for (let i = 0; i < 7; i++) put(i % 3 ? 'jumper' : 'jumper', i % 3 === 2 ? 'pale' : 'sheep', 0, 0, 0, 48, { mood: { pace: 1, seed: (i * 0.137 + (q > 0 ? 0.06 : 0)) % 1 }, reach: i ? [] : [zoneBox(q * 64, 0, 6170, 40, 112, 330), zoneBox(q * 172, 0, 6170, 46, 60, 330)], path: (t, p) => { const w = lap(t * 0.03 + i / 7 + (q > 0 ? 0.05 : 0), q * 64, 6023, 296, q * 108, p); const u = w.k * 4; if (w.lane === 0) { const a = (u % 1) * PI; p.y = Math.max(0, sin(a)) * 46; return { yaw: w.yaw, nose: cos(a) * 0.45 }; } p.y = abs(sin(t * 6 + i)) * 3; return { yaw: w.yaw }; } });
  }
  put('ram', 'sheep', -214, 5990, -1.4, 54); put('sheep', 'pale', 224, 6010, 2, 52, graze); put('sheep', 'sheep', -250, 6230, -0.6, 52, graze); put('sheep', 'sheep', 262, 6330, 1.2, 52); put('sheep', 'pale', -120, 6420, 2.5, 52, graze); put('sheep', 'sheep', 110, 6440, -2.6, 27); put('sheep', 'pale', 138, 6400, -2.2, 27, graze);

  // ---- the giant, asleep under his tree
  put('sleeper', 'giant', -8, 6652, 0.05, 92);
  put('giant', 'giant', -112, 7090, PI + 0.25, 92, { away: true });
  put('treeA', 'tree', 138, 6740, 0.4, 42);
  f.cyl('planks', WOOD, 116, 0, 6590, 16, 34).ball('paint', RED, 116, 41, 6590, 8, 8, 8).cyl('paint', 0x7aa9c0, 92, 0, 6612, 8, 30).cyl('paint', 0x7aa9c0, 92, 30, 6612, 8, 7, { r1: 4 }); // his lunch
  f.box('planks', 0xc9a878, -86, 3, 6660, 4, 4, 150, { yaw: 0.12 }); for (let i = -1; i < 2; i++) f.box('steel', STEEL, -95 + i * 7, 3.5, 6750, 2, 2, 34, { yaw: 0.12 }); // and his fork
  put('dog', 'dog', -110, 6560, 2.2, 70);
  bale(-230, 6560); bale(-250, 6640, true); bale(230, 6900); bale(-170, 6980);

  // ---- and out over the last field
  for (const q of [-1, 1]) fence(q * 60, GATE, q * 420, GATE + 20);
  put('horse', 'grey', 190, 7060, 2.4, 56, graze); put('horse', 'bay', -200, 7120, -2.2, 56); put('cow', 'cow', 120, 7230, 1, 56, graze);
  for (const [x, y, s, k] of [[-900, 760, 900, 210], [1100, 900, 2100, 260], [-1300, 820, 3300, 280], [700, 980, 4400, 240], [-700, 900, 5600, 260], [1200, 800, 6400, 250], [-200, 1050, 8200, 300], [900, 860, -200, 220], [300, 1100, 3000, 230], [-1500, 940, 7000, 320], [1600, 1000, 8300, 340]]) put('cloud', 'cloud', x, s, 0.2, k, { y });
  return { f, herd };
}

export class Farm extends Building<Zone> {
  readonly beasts: Beast[];
  /** Those close by. */
  private close: Beast[] = [];
  constructor() {
    const { f, herd } = fit();
    super(ROOMS, f);
    this.beasts = herd.map((a) => new Beast(a, kindOf(a.kind === 'red' ? 'cow' : a.kind === 'donkey' ? 'donkey' : a.kind)));
    this.open(WAYS, GATE);
  }
  hull(x: number, y: number, z: number): number {
    let v = Infinity;
    for (const b of BARNS) v = min(v, max(b.x0 - x, x - b.x1, b.s0 + z, -z - b.s1, (y - roofOver(b, x)) * 0.8));
    return v;
  }
  protected beyond(x: number, y: number, z: number): number { return max(-this.hull(x, y, z), -y); }

  /** The roofs from below, and the animals. */
  private more(x: number, y: number, z: number): number {
    let v = -40;
    for (const b of BARNS) if (b.hollow && x > b.x0 && x < b.x1 && -z > b.s0 && -z < b.s1) v = max(v, (y - roofOver(b, x) + 8) * 0.8);
    if (y < 112 && x > CORN.x0 && x < CORN.x1 && -z > CORN.s0 - 4 && -z < CORN.s1 + 4 && !rowGap(ROWS[max(0, min(10, Math.round((x - ROWS[0]) / 42)))], -z)) v = max(v, 5 - abs(x - ROWS[max(0, min(10, Math.round((x - ROWS[0]) / 42)))]));
    if (this.laying) {
      for (const b of this.beasts) {
        if (abs(b.at.z - z) > b.r + 40 && !b.is.reach) continue;
        if (b.is.reach) { for (const r of b.is.reach) v = max(v, -gapTo(r, x, y, z)); continue; }
        v = max(v, -b.gap(x, y, z, true));
      }
      return v;
    }
    for (const b of this.close) v = max(v, -b.gap(x, y, z));
    return v;
  }
  at(x: number, y: number, z: number): number { return max(super.at(x, y, z), this.more(x, y, z)); }
  view(x: number, y: number, z: number): number { return max(super.view(x, y, z), this.more(x, y, z)); }

  /** Whoever is over or beside a barn has not been through it. */
  find(p: V3, last?: Step<Zone>): Step<Zone> {
    if (!last || this.laying) return super.find(p, last);
    if (this.hull(p.x, p.y, p.z) < 4) return super.find(p, last);
    const way = this.ways[last.way];
    let best = last, d = Infinity;
    for (const w of this.ways.keys()) if (w === last.way || way.next.includes(w) || this.ways[w].next.includes(last.way)) for (let i = this.ways[w].from; i <= this.ways[w].to; i++) {
      const s = this.steps[i], e = s.at.distanceToSquared(p);
      if (e < d && Math.abs(s.q - last.q) < 80 && this.hull(s.at.x, s.at.y, s.at.z) > 0) { d = e; best = s; }
    }
    return best;
  }

  stir(time: number, dt: number, p: V3): void {
    super.stir(time, dt, p);
    this.close.length = 0;
    for (const b of this.beasts) {
      const d = b.at.distanceTo(p) - b.r;
      if (d < 1500 || b.is.path) b.stir(time, dt, p);
      if (d < 170 && !b.is.away) this.close.push(b);
    }
  }
}

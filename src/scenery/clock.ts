import { seeded } from '../peace';
import { Building, Fitter, room, zoneBox, zoneCyl, type Coat, type Piece, type Room } from './rooms';
import type { Way } from './route';
import type { Look } from './surfaces';

/**
 * The shape of the Great Clock: clockwork as large as a town, in through the winding hole in the dial and out at the
 * top under the great bell. x is across (to the right as one flies in), h is up from the street and s is along, from the
 * dial. Wheels that touch have teeth that fit: see `gear` and `mate`.
 */

const { PI, cos, sin, hypot } = Math;

export type Zone = 'square' | 'dial' | 'train' | 'escape' | 'pendulum' | 'spring' | 'eye' | 'landing' | 'carillon' | 'music' | 'engine' | 'shaft' | 'loft' | 'cuckoo' | 'parade' | 'belfry' | 'out';
export const NAMES: Record<Zone, string> = {
  square: 'THE SQUARE', dial: 'BEHIND THE DIAL', train: 'THE GOING TRAIN', escape: 'THE ESCAPEMENT', pendulum: 'THE PENDULUMS', spring: 'THE MAINSPRING', eye: 'THE EYE OF THE SPRING', landing: 'THE WARDEN’S LANDING', carillon: 'THE CARILLON', music: 'THE MUSIC BOX',
  engine: 'THE WINDING ENGINE', shaft: 'THE WEIGHTS', loft: 'THE LOFT', cuckoo: 'THE CUCKOOS', parade: 'THE PARADE', belfry: 'THE GREAT BELL', out: 'OVER THE ROOFS',
};
/** Seconds until it strikes twelve. */
export const TWELVE = 205;
export const GATE = 5610, GATE_X = 68, ROOF = 512;
/** The dial, and the hole for the key that one flies in by. */
export const DIAL = { y: 205, r: 168, hole: 118 };
/** The great bell: where it hangs from, and where its mouth is. */
export const BELL = { x: 68, y: 792, s: 5150, mouth: 606, r: 78 };
/** The mainspring: its middle, how far out it begins, how much closer each turn comes, and how many turns. */
const SPRING = { x: 118, s: 2450, r: 180, pitch: 62, turns: 1.5, y: 190 };
const WELL = { x: -20, s: 4050, r: 88, from: 262, rise: 108, turns: 2 };

type Stop = [number, number, number, number, Zone?];
const at = (list: Stop[]): Way<Zone>['stops'] => list.map(([x, h, s, r, z]) => [x, h, -s, r, 1, z]);
/** Round into the spring, and up through its eye. */
function coil(): Stop[] {
  const out: Stop[] = [], n = 13;
  for (let i = 0; i <= n; i++) { const t = (i / n) * SPRING.turns, a = PI - t * 2 * PI, r = SPRING.r - SPRING.pitch * t; out.push([SPRING.x + cos(a) * r, SPRING.y, SPRING.s + sin(a) * r, 20]); }
  for (let i = 1; i <= 12; i++) { const t = i / 8, a = -t * 2 * PI, r = 87 - 37 * Math.min(1, t * 1.6); out.push([SPRING.x + cos(a) * r, SPRING.y + 110 * t ** 1.25 / 1.66, SPRING.s + sin(a) * r, 20, i === 2 ? 'eye' : undefined]); }
  return out;
}
const spiral = (): Stop[] => Array.from({ length: WELL.turns * 8 + 1 }, (_, i) => { const a = (i / 8) * 2 * PI; return [WELL.x + cos(a) * WELL.r, WELL.from + (i / 8) * WELL.rise, WELL.s + sin(a) * WELL.r, 20, i ? undefined : 'shaft']; });
const WAYS: Way<Zone>[] = [
  { id: 'square', open: true, next: [1], stops: at([[70, 62, -720, 24, 'square'], [46, 76, -540, 24], [18, 96, -360, 24], [4, 112, -200, 22], [0, 118, -80, 19], [0, 118, 20, 18]]) },
  { id: 'going', next: [2, 3], stops: at([
    [0, 118, 20, 18, 'dial'], [6, 126, 76, 22], [-30, 156, 130, 24], [-46, 192, 186, 22], [-44, 200, 262, 18, 'train'], [-24, 203, 322, 22], [-16, 200, 372, 20], [-36, 222, 440, 24], [-72, 238, 505, 22], [-78, 240, 540, 20], [-50, 218, 610, 24], [-10, 200, 680, 24], [20, 196, 760, 24], [-10, 170, 840, 22], [-58, 144, 905, 20], [-62, 152, 960, 20], [-60, 160, 1010, 18],
    [-60, 168, 1060, 20, 'escape'], [-60, 214, 1140, 22], [-60, 232, 1200, 20], [-84, 214, 1262, 20], [-104, 196, 1330, 22], [-100, 190, 1390, 18], [-98, 192, 1440, 18, 'pendulum'], [-92, 200, 1500, 24], [-72, 204, 1660, 24], [-88, 200, 1830, 24], [-66, 200, 2000, 24], [-62, 194, 2100, 22], [-62, 190, 2170, 18], [-62, 190, 2230, 18, 'spring'], [-62, 190, 2330, 20],
    ...coil(), [68, 300, 2500, 20], [68, 300, 2552, 18], [68, 300, 2600, 24, 'landing'], [68, 302, 2646, 24]]) },
  { id: 'bells', next: [4], stops: at([[68, 302, 2646, 24, 'landing'], [44, 302, 2690, 22], [-6, 304, 2742, 19], [-36, 304, 2792, 16], [-36, 304, 2850, 18, 'carillon'], [-84, 306, 2930, 22], [-120, 300, 3000, 22], [-82, 296, 3080, 22], [-28, 300, 3150, 22], [-18, 306, 3230, 22], [-64, 308, 3310, 22], [-38, 304, 3380, 18], [-36, 304, 3430, 16], [-28, 304, 3480, 22, 'engine'], [20, 302, 3540, 24]]) },
  { id: 'music', next: [4], stops: at([[68, 302, 2646, 24, 'landing'], [92, 302, 2690, 22], [142, 304, 2742, 19], [172, 304, 2792, 16], [170, 306, 2850, 18, 'music'], [150, 318, 2930, 22], [146, 324, 3020, 22], [152, 318, 3110, 22], [144, 322, 3200, 22], [158, 318, 3290, 22], [172, 306, 3370, 18], [172, 304, 3430, 16], [164, 304, 3480, 22, 'engine'], [116, 302, 3540, 24]]) },
  { id: 'engine', next: [5, 6], stops: at([[68, 300, 3590, 24, 'engine'], [36, 296, 3650, 24], [88, 286, 3730, 24], [66, 270, 3800, 22], [68, 262, 3860, 18], [68, 262, 3930, 18], [68, 262, 4000, 20], ...spiral().map((p): Stop => p), [68, 482, 4110, 20], [68, 482, 4196, 18], [68, 484, 4240, 24, 'loft'], [68, 486, 4290, 24]]) },
  { id: 'cuckoo', next: [7], stops: at([[68, 486, 4290, 24, 'loft'], [44, 486, 4334, 22], [-8, 488, 4384, 19], [-40, 488, 4432, 16], [-42, 488, 4490, 20, 'cuckoo'], [-60, 492, 4580, 22], [-34, 486, 4670, 22], [-60, 492, 4760, 22], [-44, 490, 4850, 20], [-40, 490, 4900, 16], [-30, 492, 4960, 22, 'belfry'], [0, 500, 5010, 24]]) },
  { id: 'parade', next: [7], stops: at([[68, 486, 4290, 24, 'loft'], [92, 486, 4334, 22], [144, 488, 4384, 19], [176, 488, 4432, 16], [176, 490, 4490, 20, 'parade'], [196, 500, 4580, 22], [158, 506, 4670, 22], [194, 500, 4760, 22], [178, 490, 4850, 20], [176, 490, 4900, 16], [166, 492, 4960, 22, 'belfry'], [136, 500, 5010, 24]]) },
  { id: 'bell', next: [8], stops: at([[68, 512, 5060, 24, 'belfry'], [30, 528, 5110, 24], [38, 540, 5170, 24], [68, 550, 5240, 24], [68, 556, 5320, 22], [68, 556, 5390, 18]]) },
  { id: 'out', open: true, next: [], stops: at([[68, 556, 5390, 18, 'out'], [68, 550, 5450, 20], [68, 540, 5530, 20], [68, 538, 5620, 20], [68, 548, 5720, 20], [68, 580, 5900, 20]]) },
];

const CASE: Coat = ['oak', 0x6e4424], IRON: Coat = ['steel', 0x55606a], FLOOR: Coat = ['planks', 0x7b5632], STONE: Coat = ['brick', 0x8b7866], CREAM: Coat = ['gilt', 0xd9c8a0], GREEN: Coat = ['velvet', 0x17493f], RED: Coat = ['velvet', 0x6e1f1a], PARQ: Coat = ['parquet', 0x9a6a3c], BEAM: Coat = ['planks', 0x5a3d24];
const door = (id: string, zone: Zone, x: number, y: number, s: [number, number], wall = IRON, floor = FLOOR, roof = IRON): Room => room(id, zone, [x - 23, x + 23], [y - 23, y + 23], s, wall, floor, roof);
const box = (id: string, zone: Zone, x: [number, number], y: [number, number], s: [number, number], wall: Coat, floor: Coat, roof: Coat): Room => room(id, zone, x, y, s, wall, floor, roof);
export const ROOMS: Room[] = [
  door('keyhole', 'dial', 0, DIAL.hole, [-14, 32], ['brass', 0xc08a3a], ['brass', 0xc08a3a], ['brass', 0xc08a3a]),
  box('dial', 'dial', [-215, 200], [0, 400], [18, 234], IRON, FLOOR, IRON),
  door('trainin', 'train', -45, 200, [222, 270]),
  box('train', 'train', [-280, 190], [36, 392], [256, 1000], CASE, FLOOR, BEAM),
  door('escapein', 'escape', -60, 160, [986, 1036]),
  box('escape', 'escape', [-260, 140], [24, 410], [1022, 1400], GREEN, FLOOR, CASE),
  door('pendin', 'pendulum', -99, 191, [1386, 1452]),
  box('pendulum', 'pendulum', [-320, 170], [-20, 424], [1438, 2160], CASE, PARQ, CREAM),
  door('springin', 'spring', -62, 190, [2146, 2240]),
  box('spring', 'spring', [-94, 330], [150, 230], [2226, 2664], ['steel', 0x6e7a82], ['steel', 0x59646c], ['steel', 0x59646c]),
  box('eye', 'eye', [36, 200], [216, 352], [2368, 2532], ['brass', 0xa8742e], ['brass', 0xa8742e], CREAM),
  door('eyeout', 'eye', 68, 300, [2518, 2586], CREAM),
  box('landing', 'landing', [-90, 226], [246, 384], [2572, 2778], CREAM, PARQ, CREAM),
  door('bellsin', 'carillon', -36, 304, [2764, 2840], STONE), box('carillon', 'carillon', [-212, 62], [206, 424], [2826, 3404], STONE, FLOOR, BEAM), door('bellsout', 'carillon', -36, 304, [3390, 3462], STONE),
  door('musicin', 'music', 172, 304, [2764, 2840], RED), box('music', 'music', [78, 356], [206, 424], [2826, 3404], RED, ['oak', 0x6e4424], RED), door('musicout', 'music', 172, 304, [3390, 3462], RED),
  box('engine', 'engine', [-210, 346], [150, 440], [3448, 3884], ['steel', 0x3d6a70], ['check', 0xb9a98a], ['steel', 0x2f4f56]),
  door('shaftin', 'shaft', 68, 262, [3870, 3944], STONE),
  box('shaft', 'shaft', [-156, 116], [170, 640], [3930, 4170], ['brick', 0x7c8a96], ['steel', 0x59646c], BEAM),
  door('shaftout', 'shaft', 68, 482, [4156, 4226], STONE),
  box('loft', 'loft', [-90, 226], [430, 566], [4212, 4420], CASE, PARQ, BEAM),
  door('cuckooin', 'cuckoo', -40, 488, [4406, 4480], CASE), box('cuckoo', 'cuckoo', [-206, 62], [396, 606], [4466, 4876], ['planks', 0x7a4f2b], ['planks', 0x8a5f38], BEAM), door('cuckooout', 'cuckoo', -40, 490, [4862, 4934], CASE),
  door('paradein', 'parade', 176, 488, [4406, 4480], RED), box('parade', 'parade', [74, 330], [396, 606], [4466, 4876], ['velvet', 0x1d3f66], ['check', 0xe0cfa8], ['moon', 0x14294a]), door('paradeout', 'parade', 176, 490, [4862, 4934], RED),
  box('belfry', 'belfry', [-250, 386], [420, 826], [4920, 5384], ['brick', 0x8a919a], FLOOR, BEAM),
  box('arch', 'belfry', [34, 102], [512, 594], [5370, 5424], STONE, STONE, STONE),
];
/** What one sees from outside: blocks, each from and to in x and s, and how high. */
export const BLOCKS: { x0: number; x1: number; s0: number; s1: number; top: number }[] = [
  { x0: -336, x1: 420, s0: 0, s1: 2570, top: 440 }, { x0: -336, x1: 420, s0: 2570, s1: 3910, top: 470 }, { x0: -336, x1: 420, s0: 3910, s1: 5410, top: 850 }, { x0: -18, x1: 154, s0: 5410, s1: 5690, top: ROOF },
];

// ---------------------------------------------------------------- wheels

const BRASS = 0xd29a3c, GOLD = 0xe2b24e, BRONZE = 0xa8642e, STEEL = 0x8f9aa2, BLACK = 0x2a2c30, CREAMY = 0xf0e4c8, SCARLET = 0xb5301f, TEAL = 0x1f7a72, NAVY = 0x23466e;
interface Gear { x: number; y: number; s: number; n: number; rate: number; phase: number; flat: boolean }
/** How many metres one tooth takes up on the rim, over pi. */
const M = 7.2;
const size = (n: number): number => (n * M) / 2;

class Smith extends Fitter {
  /** A wheel with `n` teeth: upright across the way, or `flat` on an upright arbor. One can fly through between its `spokes`; `through` says that the way does, and then only hub and rim are in its way. */
  gear(room: string, x: number, y: number, s: number, n: number, o: { rate?: number; phase?: number; flat?: boolean; spokes?: number; thick?: number; through?: boolean; color?: number; ghost?: boolean; sharp?: boolean } = {}): Gear {
    const { rate = 0.1, phase = 0, flat = false, spokes = 5, thick = 9, through = false, color = BRASS, ghost = false, sharp = false } = o, R = size(n), rim = Math.min(11, R * 0.2), hub = R * 0.17, look: Look = 'gear';
    const bar = (ang: number, from: number, to: number, wide: number, deep: number, c = color, yes = ghost): void => {
      const r = (from + to) / 2, px = cos(ang) * r, q = sin(ang) * r;
      if (flat) this.box(look, c, px, -deep / 2, q, wide, deep, to - from, { yaw: ang + PI / 2, ghost: yes });
      else this.box(look, c, px, q - (to - from) / 2, 0, wide, to - from, deep, { roll: ang - PI / 2, ghost: yes });
    };
    const disc = (r: number, deep: number, c: number, l: Look = look): void => { if (flat) this.cyl(l, c, 0, -deep / 2, 0, r, deep, { ghost }); else this.cyl(l, c, 0, 0, 0, r, deep, { axis: 'z', ghost }); };
    const seg = Math.max(12, n), make = (): void => {
      for (let i = 0; i < seg; i++) bar((i / seg) * 2 * PI, R - M * 0.55 - rim, R - M * 0.55, (2 * PI * (R - M * 0.5)) / seg + 0.6, thick);
      for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; if (sharp) { bar(a, R - M * 0.6, R + M * 0.5, M * 0.9, thick * 0.9); bar(a + 0.035, R + M * 0.4, R + M * 1.5, M * 0.45, thick * 0.8); } else { bar(a, R - M * 0.6, R + M * 0.1, M * 1.5, thick * 0.96); bar(a, R + M * 0.05, R + M * 0.48, M * 1.0, thick * 0.96); } }
      for (let i = 0; i < spokes; i++) bar((i / spokes) * 2 * PI + 0.2, hub * 0.8, R - rim, Math.max(3, R * 0.075), thick * 0.7);
      disc(hub, thick * 1.5, color); disc(hub * 0.62, thick * 2.1, BRONZE); disc(hub * 0.3, thick * 2.6, STEEL, 'steel');
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI, r = hub * 0.8; if (flat) this.cyl('steel', STEEL, cos(a) * r, -thick * 0.9, sin(a) * r, hub * 0.09, thick * 1.8, { ghost: true }); else this.cyl('steel', STEEL, cos(a) * r, sin(a) * r, 0, hub * 0.09, thick * 1.8, { axis: 'z', ghost: true }); }
    };
    const all: Piece[] = [];
    if (through) { all.push({ t: 'cyl', x, y, z: -s, a: hub, b: thick * 1.3, c: hub, axis: 'z', look: 'plain', color: 0 }); for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI, r = R - rim / 2; all.push({ t: 'box', x: x + cos(a) * r, y: y + sin(a) * r, z: -s, a: (PI * R) / 20 + 1, b: rim / 2 + M * 0.5, c: thick / 2, roll: a - PI / 2, look: 'plain', color: 0 }); } }
    else if (!ghost) all.push(flat ? zoneCyl(x, y - thick, s, R + M * 0.6, thick * 2) : { t: 'cyl', x, y, z: -s, a: R + M * 0.6, b: thick, c: R, axis: 'z', look: 'plain', color: 0 });
    this.move(flat ? 'spin' : 'wheel', room, x, y, s, { far: 0, rate, phase, size: R }, all, make);
    return { x, y, s, n, rate, phase, flat };
  }
  /** The next wheel, which the first one drives: it stands at `ang` from it, and its teeth fit between those of the other. */
  mate(g: Gear, ang: number, n: number, room: string, o: Parameters<Smith['gear']>[5] = {}): Gear {
    const d = size(g.n) + size(n), x = g.x + cos(ang) * d, e = sin(ang) * d;
    return this.gear(room, x, g.flat ? g.y : g.y + e, g.flat ? g.s + e : g.s, n, { ...o, flat: g.flat, rate: (-g.rate * g.n) / n, phase: ang + PI + PI / n - (g.n / n) * (g.phase - ang) });
  }
  /** An arbor from wall to wall, or from floor to ceiling. */
  arbor(x: number, y: number, s: number, r: number, long: number, axis: 'x' | 'y' | 'z', color = STEEL): this {
    this.cyl('steel', color, x, axis === 'y' ? y : y, s, r, long, { axis });
    for (let i = -1; i <= 1; i++) { const d = (long / 2 - 3) * i; if (axis === 'y') this.cyl('gear', GOLD, x, y + long / 2 + d - 2, s, r * 1.5, 4); else this.cyl('gear', GOLD, x + (axis === 'x' ? d : 0), y, s + (axis === 'z' ? d : 0), r * 1.5, 4, { axis }); }
    return this;
  }
  /** A bell with its mouth down, hanging from the middle of what it is made in. */
  bell(color: number, y: number, r: number): this {
    const h = r * 1.75;
    this.cyl('gear', color, 0, y, 0, r, h * 0.14, { r1: r * 0.84 }).cyl('gear', color, 0, y + h * 0.14, 0, r * 0.84, h * 0.3, { r1: r * 0.66 }).cyl('gear', color, 0, y + h * 0.44, 0, r * 0.66, h * 0.34, { r1: r * 0.55 }).ball('gear', color, 0, y + h * 0.78, 0, r * 0.55, r * 0.36);
    for (const k of [0.13, 0.44, 0.74]) this.cyl('gear', GOLD, 0, y + h * k, 0, r * (k < 0.2 ? 0.87 : k < 0.5 ? 0.69 : 0.58), r * 0.05, { ghost: true });
    return this.cyl('steel', BLACK, 0, y - r * 0.02, 0, r * 0.1, h * 0.8, { ghost: true }).ball('steel', BLACK, 0, y + r * 0.02, 0, r * 0.19);
  }
}

// ---------------------------------------------------------------- what stands and moves in there

function fit(): Smith {
  const f = new Smith(), rnd = seeded('a very large clock'), pick = <T,>(l: readonly T[]): T => l[Math.floor(rnd() * l.length)];
  const lamp = (room: string, x: number, y: number, s: number, far = 190, color = 0xffc27a, k = 1.5): void => { f.lamp(room, x, y, s, far, color, k).ball('lamp', 0xffe2b0, x, y, s, 2.6); };
  const hung = (room: string, x: number, y: number, s: number, top: number, far = 200, color = 0xffc27a): void => { f.cyl('steel', BLACK, x, y, s, 0.4, top - y, { ghost: true }).cyl('gear', BRASS, x, y + 2, s, 7, 3, { r1: 2, ghost: true }); lamp(room, x, y, s, far, color, 1.7); };
  /** Wheels that turn on a wall, for the look of it. */
  const wallful = (room: string, x: number, side: 1 | -1, y: [number, number], s: [number, number], n: number): void => {
    const put: [number, number, number][] = [];
    for (let i = 0; i < n * 14 && put.length < n; i++) {
      const teeth = 9 + Math.floor(rnd() * 13), R = size(teeth) + M * 0.6, h = y[0] + R + rnd() * Math.max(0, y[1] - y[0] - 2 * R), q = s[0] + R + rnd() * Math.max(0, s[1] - s[0] - 2 * R);
      if (put.some(([a, b, r]) => hypot(a - h, b - q) < r + R + 2)) continue;
      put.push([h, q, R]);
      side_(room, x + side * 7, h, q, teeth, (rnd() < 0.5 ? -1 : 1) * (0.1 + rnd() * 0.25), pick([BRASS, GOLD, BRONZE, STEEL]));
    }
  };
  /** A wheel on an axle that lies across: it stands along the wall. Only the eye can touch it. */
  const side_ = (room: string, x: number, y: number, s: number, n: number, rate: number, color: number): void => {
    const R = size(n);
    f.cyl('gear', color, x, y, s, R * 0.2, 9, { axis: 'x', ghost: true });
    const pieces: Piece[] = [], seg = Math.max(12, n), put = (ang: number, from: number, to: number, wide: number, deep: number): void => { const r = (from + to) / 2; pieces.push({ t: 'box', x: 0, y: sin(ang) * r, z: -cos(ang) * r, a: deep / 2, b: (to - from) / 2, c: wide / 2, tip: ang - PI / 2, look: 'gear', color, ghost: true }); };
    for (let i = 0; i < seg; i++) put((i / seg) * 2 * PI, R - 14, R - 4, (2 * PI * (R - 4)) / seg + 0.6, 5);
    for (let i = 0; i < n; i++) put((i / n) * 2 * PI, R - 4.5, R + 3, 8, 4.8);
    for (let i = 0; i < 4; i++) put((i / 4) * 2 * PI, 0, R - 10, 5, 3.6);
    f.move('roll', room, x, y, s, { far: 0, rate, phase: rnd() * 6, size: R }, [], () => { /* they are there already */ });
    f.movers[f.movers.length - 1].pieces.push(...pieces);
  };
  /** The same on a wall at the end of a hall, all round the door at `dx`, `dy`. */
  const endful = (room: string, s: number, x: [number, number], y: [number, number], n: number, dx: number, dy: number): void => {
    const put: [number, number, number][] = [];
    for (let i = 0; i < n * 20 && put.length < n; i++) {
      const teeth = 9 + Math.floor(rnd() * 14), R = size(teeth) + M * 0.6, a = x[0] + R + rnd() * Math.max(0, x[1] - x[0] - 2 * R), b = y[0] + R + rnd() * Math.max(0, y[1] - y[0] - 2 * R);
      if (put.some(([p, q, r]) => hypot(a - p, b - q) < r + R + 2) || hypot(Math.max(0, Math.abs(a - dx) - 24), Math.max(0, Math.abs(b - dy) - 24)) < R + 3) continue;
      put.push([a, b, R]);
      f.gear(room, a, b, s, teeth, { rate: (rnd() < 0.5 ? -1 : 1) * (0.1 + rnd() * 0.25), phase: rnd() * 6, spokes: 3 + Math.floor(rnd() * 3), thick: 4, ghost: true, color: pick([BRASS, GOLD, BRONZE, STEEL]) });
    }
  };
  /** A tall window with the night behind it. */
  const window_ = (x: number, y: number, s: number, face: 'x' | 's', w = 34, h = 74): void => { if (face === 'x') f.box('night', 0x24466e, x, y, s, 2, h, w, { ghost: true }).box('planks', 0x4f351f, x, y - 4, s, 7, 4, w + 8, { ghost: true }).box('planks', 0x4f351f, x, y + h, s, 7, 4, w + 8, { ghost: true }); else f.box('night', 0x24466e, x, y, s, w, h, 2, { ghost: true }).box('planks', 0x4f351f, x, y - 4, s, w + 8, 4, 7, { ghost: true }).box('planks', 0x4f351f, x, y + h, s, w + 8, 4, 7, { ghost: true }); };
  const frame = (s: number, x0: number, x1: number, y0: number, y1: number, wide = 9): void => { f.box('steel', 0x46525c, x0 + wide / 2, y0, s, wide, y1 - y0, 8).box('steel', 0x46525c, x1 - wide / 2, y0, s, wide, y1 - y0, 8).box('steel', 0x46525c, (x0 + x1) / 2, y1 - wide, s, x1 - x0, wide, 8); };

  // The square, with its houses, and the dial. Its hands are large enough to see from the far end.
  for (const s of [-700, -610, -520, -430, -340, -250, -160, -70]) for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const w = 46 + rnd() * 26, h = 24 + rnd() * 26 + k * 12, x = side * (128 + k * 74 + rnd() * 12); f.box('house', pick([0xb99c78, 0x9c6a4c, 0xc2b08c, 0x86908f, 0xa88460]), x, 0, s + rnd() * 16, w, h, 60 + rnd() * 20).box('tiles', pick([0x6a3a2c, 0x4a3a36, 0x54453c]), x, h, s, w + 4, 3, 74, { ghost: true }) }
  for (let s = -660; s < -60; s += 100) for (const side of [-1, 1]) { f.cyl('steel', BLACK, side * 62, 0, s, 1, 22, { r1: 0.6 }); f.ball('lamp', 0xffe2b0, side * 62, 24, s, 2.4).lamp('out', side * 62, 24, s, 90, 0xffb868, 1.3); }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * 2 * PI; f.box('gear', GOLD, cos(a) * (DIAL.r + 6), DIAL.y + sin(a) * (DIAL.r + 6) - 7, -6, 20, 14, 12, { roll: a - PI / 2, ghost: true }); }
  f.lamp('out', 0, DIAL.y, -120, 330, 0xffc98a, 0.9);
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) f.box('gear', GOLD, x * 21, DIAL.hole + y * 21 - 6, -6, 12, 12, 10, { roll: PI / 4 });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 2 * PI; f.box('gear', BRONZE, cos(a) * 27, DIAL.hole + sin(a) * 27 - 4, -7, 7.6, 8, 8, { roll: a - PI / 2, ghost: true }); }
  const hand = (long: number, wide: number, s: number, rate: number, phase: number): void => { f.move('wheel', 'out', 0, DIAL.y, s, { far: 0, rate, phase, size: long }, [], () => { f.box('steel', 0x16243a, 0, -long * 0.2, 0, wide, long * 0.86, 2, { ghost: true }).box('steel', 0x16243a, 0, long * 0.6, 0, wide * 2.1, wide * 2.1, 2.2, { roll: PI / 4, ghost: true }).box('steel', 0x16243a, 0, long * 0.6, 0, wide * 0.6, long * 0.4, 2, { ghost: true }).cyl('gear', GOLD, 0, 0, 0, wide * 1.5, 4, { axis: 'z', ghost: true }); }); };
  hand(96, 9, -10, -2 * PI / 43200, (TWELVE / 43200) * 2 * PI); hand(146, 6.5, -14, -2 * PI / 3600, (TWELVE / 3600) * 2 * PI);

  // Behind the dial: the wheels that drive the hands, and the light of the dial.
  for (const [x, y] of [[-120, 120], [110, 120], [-120, 290], [110, 290]]) { f.lamp('dial', x, y, 40, 230, 0xffd9a0, 1.1); }
  const motion = f.gear('dial', 0, 262, 92, 26, { rate: -0.12, phase: 0.1, thick: 8 });
  f.mate(motion, 0.35, 14, 'dial', { spokes: 3, color: GOLD }); f.mate(motion, PI - 0.5, 18, 'dial', { spokes: 4, color: BRONZE });
  f.arbor(0, 262, 54, 7, 70, 'z').arbor(-150, 200, 126, 5, 400, 'y').arbor(150, 200, 126, 5, 400, 'y');
  f.gear('dial', 126, 70, 130, 22, { rate: 0.16, flat: true }); f.gear('dial', -142, 44, 130, 18, { rate: -0.2, flat: true, color: BRONZE });
  wallful('dial', 200, -1, [20, 380], [30, 226], 5); wallful('dial', -215, 1, [20, 380], [30, 226], 5);
  endful('dial', 227, [-210, 195], [10, 395], 9, -45, 200); lamp('dial', -60, 60, 170); lamp('dial', 90, 340, 190); lamp('dial', -130, 330, 200, 210); lamp('dial', 60, 130, 205, 210);

  // The going train: through the wheels, under one and over another.
  for (const s of [290, 468, 630, 796, 960]) frame(s, -280, 190, 36, 392);
  const a = f.gear('train', -70, 196, 372, 34, { rate: 0.11, spokes: 3, through: true });
  f.mate(a, 0.05, 20, 'train', { spokes: 4, color: BRONZE }); f.mate(a, 2.2, 13, 'train', { spokes: 3, color: STEEL }); f.mate(a, -1.9, 12, 'train', { spokes: 3, color: GOLD });
  const c = f.gear('train', -138, 200, 540, 38, { rate: -0.09, phase: 0.6, spokes: 3, through: true, color: GOLD });
  f.mate(c, -0.25, 22, 'train', { spokes: 4, color: BRASS });
  const d = f.gear('train', -40, 148, 700, 30, { rate: 0.13, flat: true, spokes: 5 }); f.mate(d, 0.1, 18, 'train', { spokes: 4, color: BRONZE }); f.mate(d, PI, 20, 'train', { color: STEEL });
  f.arbor(-40, 36, 700, 8, 106, 'y');
  const e = f.gear('train', 30, 262, 762, 26, { rate: -0.15, flat: true, color: GOLD }); f.mate(e, PI - 0.2, 24, 'train', { color: BRASS }); f.arbor(30, 268, 762, 7, 124, 'y');
  const g = f.gear('train', -56, 214, 905, 38, { rate: 0.1, phase: 1, spokes: 3, through: true }); f.mate(g, 0.35, 12, 'train', { spokes: 3, color: STEEL }); f.mate(g, PI - 0.3, 14, 'train', { spokes: 3, color: BRONZE });
  wallful('train', -280, 1, [40, 390], [300, 960], 15); wallful('train', 190, -1, [40, 390], [300, 960], 15);
  endful('train', 992, [-275, 185], [40, 388], 11, -60, 160); lamp('train', -180, 120, 970); lamp('train', 90, 250, 970);
  for (let s = 300; s < 990; s += 110) { hung('train', -190, 330, s, 392); hung('train', 110, 330, s + 40, 392); lamp('train', -60, 52, s + 20, 170, 0xff9a50, 1.1); }

  // The escapement: the one wheel with pointed teeth, and the anchor that lets one of them by at every tick.
  const W = f.gear('escape', -60, 170, 1200, 33, { rate: -0.14, spokes: 3, through: true, sharp: true, color: GOLD });
  f.mate({ ...W, y: 170, s: 1160 }, -2.5, 14, 'escape', { spokes: 3, color: BRONZE });
  f.arbor(-60, 170, 1230, 7, 300, 'z');
  f.move('swing', 'escape', -60, 392, 1282, { far: 0.1, rate: PI / 4, size: 130 }, [zoneBox(-60, 246, 1282, 260, 150, 22)], () => {
    f.cyl('gear', GOLD, 0, 0, 0, 14, 16, { axis: 'z' }).box('steel', 0x6d7f8e, 0, -34, 0, 14, 34, 9);
    for (const k of [-1, 1]) f.box('steel', 0x6d7f8e, k * 46, -62, 0, 96, 13, 9, { roll: k * -0.42 }).box('steel', 0x6d7f8e, k * 92, -128, 0, 12, 52, 9, { roll: k * 0.18 }).box('glass', SCARLET, k * 88, -138, 0, 9, 12, 10, { roll: k * 0.5 });
  });
  for (const [x, y, s, n, r] of [[-190, 110, 1100, 16, 0.2], [70, 300, 1100, 14, -0.24], [70, 90, 1330, 18, 0.18]] as const) f.gear('escape', x, y, s, n, { rate: r, color: BRONZE });
  wallful('escape', -260, 1, [30, 400], [1040, 1390], 8); wallful('escape', 140, -1, [30, 400], [1040, 1390], 8);
  endful('escape', 1392, [-255, 135], [30, 404], 10, -99, 191); lamp('escape', -210, 250, 1370); lamp('escape', 40, 150, 1370);
  for (const s of [1070, 1180, 1290, 1375]) { hung('escape', -180, 330, s, 410, 190, 0xffd08a); hung('escape', 80, 340, s, 410, 190, 0xffd08a); } lamp('escape', -60, 40, 1120, 190, 0xff9a50); lamp('escape', -60, 40, 1300, 190, 0xff9a50);

  // The pendulums of five clocks, each in its own time. Lower down there is room; the keys are where they swing.
  for (const [i, s] of [1540, 1665, 1790, 1915, 2040].entries()) {
    const x = -78 + (i % 2 ? 12 : -12), long = 222 - (i % 3) * 12, r = 25;
    f.move('swing', 'pendulum', x, 416, s, { far: 0.4 - (i % 2) * 0.06, rate: 0.52 - i * 0.012, phase: i * 2.1, size: 230 }, [], () => {
      for (const k of i % 2 ? [-5, 5] : [-7, 0, 7]) f.cyl(k ? 'gear' : 'steel', k ? GOLD : STEEL, k, -long + r, 0, 1.5, long - r);
      f.box('gear', BRASS, 0, -120, 0, 22, 4, 4).cyl('gear', [GOLD, BRASS, 0xc9782e, GOLD, BRASS][i], 0, -long, 0, r, 11, { axis: 'z' }).cyl('gear', BRONZE, 0, -long, 0, r * 0.72, 13, { axis: 'z', ghost: true }).cyl('gear', GOLD, 0, -long, 0, r * 0.3, 15, { axis: 'z', ghost: true }).cyl('steel', STEEL, 0, -long - r - 12, 0, 1, 14, { r1: 2.4 });
    });
    f.box('steel', 0x46525c, x, 412, s, 60, 12, 24);
    for (const side of [-1, 1]) { const px = side < 0 ? -306 : 156; f.box('oak', 0x5a3418, px, -20, s + 62, 26, 444, 26).box('gilt', CREAMY, px, 190, s + 62, 32, 10, 32, { ghost: true }); }
  }
  for (const s of [1600, 1850, 2090]) for (const side of [-1, 1]) { // the cases of grandfather clocks along both walls
    const x = side < 0 ? -296 : 146, face = side < 0 ? 1 : -1;
    f.box('oak', 0x7a4a24, x, -20, s - 62, 44, 190, 58).box('oak', 0x8a5628, x, 170, s - 62, 54, 76, 70).box('gilt', CREAMY, x, 246, s - 62, 60, 8, 76).cyl('dial', CREAMY, x + face * 28, 208, s - 62, 27, 3, { axis: 'x', ghost: true }).ball('gear', GOLD, x, 262, s - 62, 7)
  }
  for (let s = 1480; s < 2160; s += 125) { hung('pendulum', -230, 300, s, 424, 210); hung('pendulum', 90, 300, s, 424, 210); lamp('pendulum', -78, -6, s, 170, 0xff9a50, 1.1); }

  endful('pendulum', 2152, [-280, 130], [10, 330], 8, -62, 190); lamp('pendulum', -170, 250, 2130); lamp('pendulum', 60, 120, 2130);

  // The mainspring: a wall of steel that goes round and round.
  const n = 52;
  for (let i = 0; i <= n; i++) { const t = (i / n) * SPRING.turns, ang = PI - t * 2 * PI, r = SPRING.r + SPRING.pitch / 2 - SPRING.pitch * t, long = (2 * PI * r * SPRING.turns) / n + 1.5; f.box('spring', 0x7d93a6, SPRING.x + cos(ang) * r, 150, SPRING.s + sin(ang) * r, long, 80, 2.6, { yaw: ang + PI / 2 }); }
  for (let i = 0; i < 9; i++) { const t = 0.08 + i * 0.155, ang = PI - t * 2 * PI, r = SPRING.r - SPRING.pitch * t; f.lamp('spring', SPRING.x + cos(ang) * r, 222, SPRING.s + sin(ang) * r, 110, i % 2 ? 0xffb060 : 0xffd6a0, 1.6).ball('lamp', 0xffe2b0, SPRING.x + cos(ang) * r, 227, SPRING.s + sin(ang) * r, 2.4); }
  f.cyl('gear', GOLD, SPRING.x, 150, SPRING.s, 17, 196).cyl('gear', BRONZE, SPRING.x, 150, SPRING.s, 24, 10);
  for (const h of [236, 266, 296, 326]) f.cyl('gear', BRONZE, SPRING.x, h, SPRING.s, 19.5, 5, { ghost: true });
  for (const [x, s] of [[44, 2376], [192, 2376], [44, 2524], [192, 2524]]) { lamp('eye', x, 262, s, 130); lamp('eye', x, 336, s, 130); }
  lamp('springin', -62, 208, 2190, 90);

  // The landing, with the keeper's clocks on its walls.
  for (const [x, y, s, r] of [[-80, 320, 2630, 24], [-80, 330, 2712, 30], [216, 320, 2630, 28], [216, 330, 2712, 24]]) f.cyl('dial', CREAMY, x, y, s, r, 4, { axis: 'x', ghost: true }).cyl('gear', GOLD, x < 0 ? x - 1 : x + 1, y, s, r + 3, 4, { axis: 'x', ghost: true });
  f.cyl('dial', CREAMY, 68, 322, 2772, 32, 4, { axis: 'z', ghost: true }); hung('landing', 20, 356, 2640, 384); hung('landing', 116, 356, 2640, 384); hung('landing', 68, 350, 2730, 384); lamp('landing', -60, 262, 2740); lamp('landing', 196, 262, 2740);

  // The carillon: rows of bells that swing, and hammers.
  for (const [i, [x, s, r]] of ([[-60, 2900, 15], [-140, 2950, 20], [-176, 3040, 17], [-50, 3020, 20], [20, 3060, 15], [-110, 3120, 22], [18, 3150, 17], [-80, 3200, 18], [-160, 3200, 20], [30, 3260, 18], [-118, 3300, 19], [-10, 3330, 15], [-176, 3350, 16]] as const).entries()) {
    const y = 300 + (i % 3) * 9, top = 424;
    f.move('swing', 'carillon', x, top, s, { far: 0.16, rate: 0.55 + (i % 4) * 0.07, phase: i * 1.9, size: 130 }, [zoneBox(x, y - 8, s, r * 2 + 26, top - y, r * 2 + 8)], () => { f.cyl('steel', BLACK, 0, y + r * 2 - top - 2, 0, 1, top - y - r * 2).bell(pick([GOLD, BRASS, BRONZE, 0xc78a4a]), y - top, r); });
  }
  for (const s of [2880, 3070, 3240, 3380]) f.box('planks', 0x4f351f, -75, 400, s, 274, 16, 12);
  for (let s = 2880; s < 3380; s += 120) { window_(-210, 290, s, 'x'); } for (const x of [-170, -110, 20]) window_(x, 290, 3402, 's', 30);
  for (let i = 0; i < 9; i++) f.cyl('cloth', 0xb9a27a, -196 + i * 30, 206, 2836 + (i % 2) * 8, 0.8, 200, { ghost: true }).cyl('cloth', i % 2 ? SCARLET : NAVY, -196 + i * 30, 232, 2836 + (i % 2) * 8, 2.4, 18, { ghost: true });
  for (let s = 2870; s < 3400; s += 90) { lamp('carillon', -200, 270, s, 160); lamp('carillon', 50, 270, s + 40, 160); } lamp('carillon', -80, 222, 2960, 180, 0xff9a50); lamp('carillon', -60, 222, 3140, 180, 0xff9a50); lamp('carillon', -80, 222, 3320, 180, 0xff9a50);

  // The music box: a drum with pins, a comb with teeth, a fan that keeps the time, and whoever dances on the lid.
  f.move('wheel', 'music', 264, 268, 3110, { far: 0, rate: 0.22, size: 260 }, [{ t: 'cyl', x: 264, y: 268, z: -3110, a: 66, b: 250, c: 66, axis: 'z', look: 'plain', color: 0 }], () => {
    f.cyl('gear', GOLD, 0, 0, 0, 56, 480, { axis: 'z' }).cyl('gear', BRONZE, 0, 0, -244, 62, 12, { axis: 'z' }).cyl('gear', BRONZE, 0, 0, 244, 62, 12, { axis: 'z' });
    for (let i = 0; i < 260; i++) { const ang = rnd() * 6.283, s = -228 + Math.floor(rnd() * 39) * 12; f.box('steel', 0xd6dde0, cos(ang) * 59, sin(ang) * 59 - 4, s, 1.8, 8, 1.8, { roll: ang - PI / 2, ghost: true }); }
  });
  for (let i = 0; i < 39; i++) f.box('steel', i % 2 ? 0x9fb0bb : 0x8598a5, 156 - i * 0.16, 268, 2882 + i * 12, 78 + i * 0.3, 2.4, 9);
  f.box('gear', BRASS, 104, 206, 3110, 34, 72, 480); for (let i = 0; i < 20; i++) f.cyl('steel', STEEL, 104, 278, 2880 + i * 24, 2.6, 2, { ghost: true });
  f.move('spin', 'music', 120, 350, 2960, { far: 0, rate: 1.6, size: 30 }, [zoneCyl(120, 340, 2960, 27, 84)], () => { f.cyl('gear', GOLD, 0, -6, 0, 3, 80); for (let i = 0; i < 4; i++) f.box('gear', BRASS, cos(i * PI / 2) * 14, 0, sin(i * PI / 2) * 14, 24, 22, 1.4, { yaw: i * PI / 2 }); });
  f.move('spin', 'music', 196, 352, 3190, { far: 0, rate: 0.7, size: 30 }, [zoneCyl(196, 344, 3190, 24, 76)], () => { f.cyl('paint', CREAMY, 0, 0, 0, 20, 3).cyl('cloth', 0xe7a08c, 0, 17, 0, 15, 5, { r1: 4 }).cyl('paint', 0xf1c9a8, 0, 3, 0, 1.3, 15).cyl('cloth', 0xe7a08c, 0, 21, 0, 4, 11, { r1: 3 }).ball('paint', 0xf1c9a8, 0, 36.5, 0, 3.6).ball('paint', 0x4a2a18, 0, 39, 0.8, 3.2, 2.6, 3).ball('paint', 0x4a2a18, 0, 42.4, 0, 1.7); for (const k of [-1, 1]) f.box('paint', 0xf1c9a8, k * 5.5, 34, 0, 1.3, 15, 1.3, { roll: k * -0.55, ghost: true }); });
  for (let s = 2870; s < 3400; s += 88) { hung('music', 118, 386, s, 424, 170, 0xffd0a0); lamp('music', 340, 360, s + 30, 190, 0xffc080); lamp('music', 216, 218, s + 10, 120, 0xff9a50, 1); }

  // The winding engine: pistons, a beam, flywheels, and steam.
  for (const [i, [x, s]] of [[-110, 3540], [-110, 3640], [-110, 3740], [-110, 3840], [250, 3580], [250, 3690], [250, 3800]].entries()) {
    f.cyl('steel', 0x5d6a74, x, 150, s, 24, 92).cyl('gear', BRASS, x, 236, s, 27, 8).cyl('gear', BRASS, x, 156, s, 27, 6);
    f.move('pump', 'engine', x, 282, s, { far: 26, rate: 0.9, phase: i * 1.6 }, [zoneCyl(x, 240, s, 16, 100)], () => { f.cyl('steel', 0xc9d2d6, 0, -60, 0, 5, 76).box('gear', GOLD, 0, 14, 0, 30, 10, 14).cyl('steel', BLACK, 0, 19, 0, 7, 20, { axis: 'z' }); });
  }
  for (const [x, s] of [[20, 3600], [126, 3690], [6, 3770]]) { f.cyl('steel', 0x8a4a2c, x, 150, s, 13, 62).cyl('gear', BRASS, x, 212, s, 15, 5).cyl('gear', BRASS, x, 217, s, 5, 12, { r1: 3.4 }).vent('engine', x, 232, s, 0, 1, 0); }
  f.gear('engine', -176, 290, 3600, 32, { rate: 0.5, spokes: 6, thick: 14, color: SCARLET }); f.gear('engine', 310, 280, 3750, 30, { rate: -0.5, spokes: 6, thick: 14, color: TEAL });
  f.move('swing', 'engine', 68, 404, 3668, { far: 0.16, rate: 0.45, size: 190 }, [zoneBox(68, 348, 3668, 380, 92, 24)], () => { f.box('steel', 0x3f6a63, 0, -9, 0, 360, 18, 12).cyl('gear', GOLD, 0, 0, 0, 14, 20, { axis: 'z' }); for (const k of [-1, 1]) f.box('gear', BRASS, k * 172, -34, 0, 16, 40, 16); });
  for (const [x, s] of [[-190, 3470], [330, 3470], [-190, 3860], [330, 3860]]) f.cyl('steel', 0x8a4a2c, x, 150, s, 11, 290);
  for (const h of [176, 208, 420]) f.cyl('steel', h > 400 ? 0x8a4a2c : 0xa8642e, 68, h, h > 400 ? 3560 : 3874, 8, 540, { axis: 'x' });
  for (const s of [3480, 3570, 3660, 3750, 3840]) { hung('engine', -40, 360, s, 440, 210, 0xffb870); hung('engine', 176, 360, s, 440, 210, 0xffb870); lamp('engine', 68, 158, s + 20, 170, 0xff7a38, 1.4); }

  for (const [x, y, r] of [[-60, 330, 26], [0, 356, 18], [136, 356, 18], [190, 320, 28], [-130, 380, 20], [250, 384, 20]]) f.cyl('dial', CREAMY, x, y, 3878, r, 4, { axis: 'z', ghost: true }).cyl('gear', GOLD, x, y, 3880, r + 3.5, 5, { axis: 'z', ghost: true }).cyl('gear', BRONZE, x, 150, 3880, 3, y - r - 150, { ghost: true }); // gauges
  wallful('engine', -210, 1, [300, 430], [3660, 3870], 4); wallful('engine', 346, -1, [300, 430], [3460, 3650], 4);

  // The weights, up and down on their chains, and the way up round them.
  for (const [i, [dx, ds]] of [[20, 20], [-20, 20], [20, -20], [-20, -20]].entries()) f.move('lift', 'shaft', WELL.x + dx, 190, WELL.s + ds, { far: 150, rate: 0.06 + i * 0.014 }, [zoneBox(WELL.x + dx, 172, WELL.s + ds, 30, 466, 30)], () => { f.cyl('gear', [GOLD, BRASS, BRONZE, GOLD][i], 0, 0, 0, 13, 62).cyl('gear', BRONZE, 0, 62, 0, 13, 8, { r1: 4 }).cyl('gear', BRONZE, 0, -6, 0, 9, 6, { r1: 13 }); for (let k = 0; k < 14; k++) f.box('steel', STEEL, 0, 72 + k * 6, 0, k % 2 ? 3 : 1, 5, k % 2 ? 1 : 3, { ghost: true }); });
  for (const [dx, ds] of [[20, 20], [-20, 20], [20, -20], [-20, -20]]) f.cyl('steel', BLACK, WELL.x + dx, 172, WELL.s + ds, 0.8, 468, { ghost: true });
  for (let i = 0; i < 14; i++) { const ang = i * 1.9, h = 200 + i * 30; f.box('planks', 0x6b4a2a, WELL.x + cos(ang) * 128, h, WELL.s + sin(ang) * 112, 34, 3, 26); if (i % 2) lamp('shaft', WELL.x + cos(ang) * 124, h + 16, WELL.s + sin(ang) * 108, 170); else lamp('shaft', WELL.x + cos(ang) * 124, h + 12, WELL.s + sin(ang) * 108, 150, 0xff9a50); }
  f.gear('shaft', WELL.x, 622, WELL.s, 22, { rate: 0.3, flat: true });
  wallful('shaft', -156, 1, [180, 630], [3936, 4164], 9); wallful('shaft', 116, -1, [180, 630], [3936, 4164], 9); endful('shaft', 4163, [-150, 110], [180, 630], 9, 68, 482); endful('shaft', 3937, [-150, 110], [180, 630], 9, 68, 262);

  // The loft, and both ways on.
  for (const s of [4240, 4320, 4400]) { f.box('planks', 0x4f351f, 68, 548, s, 316, 14, 12); hung('loft', 0, 534, s, 560, 170); hung('loft', 136, 534, s, 560, 170); } f.cyl('dial', CREAMY, 68, 508, 4414, 34, 4, { axis: 'z', ghost: true }); lamp('loft', 68, 444, 4300, 170, 0xff9a50);
  for (const s of [4262, 4330]) { window_(-88, 470, s, 'x', 40, 64); window_(224, 470, s, 'x', 40, 64); }

  // The cuckoos: eight clocks as tall as houses, and what comes out of them.
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1, x = side < 0 ? -178 : 34, s = 4520 + i * 44, face = -side, y = 440, col = [0x6a3f1f, 0x7d4c26, 0x5a3418, 0x86552c][i % 4];
    f.box('planks', col, x, y, s, 54, 70, 46).cyl('dial', CREAMY, x + face * 28, y + 24, s, 15, 2, { axis: 'x', ghost: true });
    for (const k of [-1, 1]) f.box('tiles', 0x5a2a20, x, y + 76, s + k * 15, 62, 4, 42, { tip: k * 0.72, ghost: true });
    f.box('plain', BLACK, x + face * 27.5, y + 52, s, 1.4, 20, 18, { ghost: true }).box('leafy', 0x3f7a3a, x + face * 29, y + 96, s, 3, 16, 30, { ghost: true }).ball('gear', GOLD, x + face * 29, y + 106, s, 4);
    for (const k of [-10, 10]) f.cyl('steel', BLACK, x + face * 20, y - 34, s + k, 0.5, 34, { ghost: true }).ball('bark', 0x5b3a1e, x + face * 20, y - 38, s + k, 4, 9, 4);
    f.move('slide', 'cuckoo', x + face * 14, y + 61, s, { far: 26, rate: 0.55, phase: i * 1.3 }, [zoneBox(x + face * 34, y + 48, s, 72, 28, 16)], () => {
      const c1 = [TEAL, SCARLET, NAVY, 0xd88a2c][i % 4];
      f.ball('paint', c1, 0, 0, 0, 10, 7, 6).ball('paint', CREAMY, face * 2.5, -2, 0, 8, 5.4, 5.4, { ghost: true }).ball('paint', c1, face * 8, 7, 0, 5.4).cyl('paint', 0xe8a62c, face * 15, 6.6, 0, face > 0 ? 2 : 0.3, 6, { axis: 'x', r1: face > 0 ? 0.3 : 2 }).box('paint', c1, -face * 12, 1, 0, 12, 2, 5, { ghost: true }).box('steel', STEEL, -face * 16, -9, 0, 40, 2, 3);
      for (const k of [-1, 1]) f.ball('paint', BLACK, face * 10.6, 8.6, k * 4, 1, 1, 1, { ghost: true }).ball('paint', c1, -face * 1, 1, k * 6, 8, 4, 1.6, { ghost: true });
    });
    lamp('cuckoo', x + face * 40, y + 110, s, 120); if (i % 2) lamp('cuckoo', -72, 410, s, 150, 0xff9a50, 1.1);
  }
  for (const s of [4540, 4650, 4760]) f.move('swing', 'cuckoo', -72, 606, s, { far: 0.5, rate: 0.7, phase: s }, [zoneBox(-72, 536, s, 90, 70, 10)], () => { f.cyl('steel', BLACK, 0, -52, 0, 0.8, 52).cyl('gear', GOLD, 0, -58, 0, 9, 3, { axis: 'z' }); });

  // The parade: a round of figures, and the moon over it.
  f.cyl('paint', NAVY, 180, 396, 4670, 86, 14).cyl('gear', GOLD, 180, 410, 4670, 88, 3).cyl('gear', BRASS, 180, 413, 4670, 20, 132, { r1: 12 });
  f.move('spin', 'parade', 180, 414, 4670, { far: 0, rate: 0.3, size: 90 }, [zoneCyl(180, 410, 4670, 86, 66)], () => {
    for (let i = 0; i < 8; i++) { const ang = (i / 8) * 2 * PI, x = cos(ang) * 68, s = sin(ang) * 68, c1 = [SCARLET, NAVY, TEAL, 0xd88a2c][i % 4], o = { yaw: ang }; f.cyl('gear', GOLD, x, 0, s, 11, 3).cyl('cloth', c1, x, 3, s, 9, 22, { r1: 6 }).cyl('gear', i % 2 ? GOLD : STEEL, x, 25, s, 6.4, 13, { r1: 7.4 }).ball('paint', 0xf1c9a8, x, 43, s, 4.8).cyl('gear', i % 2 ? GOLD : STEEL, x, 45, s, 5.2, 6, { r1: 1 }).ball('paint', c1, x, 53, s, 2).box(i % 2 ? 'gear' : 'planks', i % 2 ? GOLD : 0x8a5f38, x + cos(ang + PI / 2) * 9, 20, s + sin(ang + PI / 2) * 9, 2, 36, 2, o); }
  });
  f.move('wheel', 'parade', 200, 568, 4800, { far: 0, rate: 0.12, size: 60 }, [{ t: 'cyl', x: 200, y: 568, z: -4800, a: 40, b: 6, c: 40, axis: 'z', look: 'plain', color: 0 }], () => { f.cyl('moon', 0x1a355c, 0, 0, 0, 38, 4, { axis: 'z' }).ball('lamp', 0xfff0c8, 0, 22, 0, 12, 12, 5).ball('gear', GOLD, 0, -22, 0, 11, 11, 5); for (let i = 0; i < 8; i++) { const ang = i * PI / 4; f.box('gear', GOLD, cos(ang) * 15, -22 + sin(ang) * 15 - 3, 0, 3, 7, 3, { roll: ang - PI / 2, ghost: true }); } });
  for (let s = 4500; s < 4870; s += 72) { hung('parade', 110, 562, s, 606, 170); hung('parade', 300, 540, s + 30, 606, 180); lamp('parade', 90, 408, s, 130, 0xff9a50, 1); }

  // The great bell.
  f.move('swing', 'belfry', BELL.x, BELL.y, BELL.s, { far: 0.1, rate: 0.5, size: 220 }, [zoneCyl(BELL.x, BELL.mouth - 12, BELL.s, BELL.r + 22, 190)], () => { f.bell(GOLD, BELL.mouth - BELL.y, BELL.r).box('planks', 0x4f351f, 0, -18, 0, 110, 22, 30).cyl('steel', STEEL, 0, 0, 0, 7, 180, { axis: 'x' }); });
  for (const k of [-1, 1]) { f.box('planks', 0x5a3d24, BELL.x + k * 112, 420, BELL.s, 20, 390, 24); f.box('planks', 0x5a3d24, BELL.x + k * 112, 560, BELL.s - 120, 16, 16, 260).box('planks', 0x5a3d24, BELL.x + k * 112, 560, BELL.s + 120, 16, 16, 200); }
  f.move('swing', 'belfry', BELL.x + 150, 700, BELL.s + 30, { far: 0.3, rate: 0.5, phase: 1.2, size: 80 }, [zoneBox(BELL.x + 132, 612, BELL.s + 30, 92, 100, 30)], () => { f.cyl('steel', STEEL, 0, -60, 0, 3, 60).cyl('steel', BLACK, 0, -66, 0, 14, 30, { axis: 'x' }); });
  for (const [i, [x, s]] of [[-150, 5010], [286, 5010], [-150, 5290], [286, 5290], [-190, 5150], [330, 5160]].entries()) f.move('swing', 'belfry', x, 760, s, { far: 0.22, rate: 0.5 + i * 0.05, phase: i * 1.3, size: 120 }, [zoneBox(x, 640, s, 110, 126, 80)], () => { f.cyl('steel', BLACK, 0, -40, 0, 2, 40).bell(i % 2 ? BRASS : BRONZE, -106, 34); });
  for (const x of [-236, 372]) for (let s = 4970; s < 5380; s += 78) for (let h = 470; h < 760; h += 15) f.box('planks', 0x4a3320, x, h, s, 4, 9, 56, { ghost: true });
  for (let s = 4950; s < 5380; s += 84) { lamp('belfry', -170, 500, s, 220); lamp('belfry', 306, 500, s, 220); lamp('belfry', -40, 432, s + 30, 200, 0xff9a50); lamp('belfry', 176, 432, s + 10, 200, 0xff9a50); } f.lamp('belfry', BELL.x, BELL.mouth - 30, BELL.s, 170, 0xffd08a, 1.6);

  for (const [x, w] of [[-170, 50], [-90, 50], [206, 50], [286, 50]]) window_(x, 500, 5380, 's', w, 130); endful('belfry', 5378, [-240, 376], [650, 820], 7, 68, 540);

  // Over the roofs: the terrace with its lamps, and the town far below.
  for (let s = 5440; s < 5690; s += 74) for (const x of [-10, 146]) { f.box('brick', 0x8b7866, x, ROOF, s, 12, 12, 62).cyl('steel', BLACK, x, ROOF + 12, s, 1, 14); f.ball('lamp', 0xffe2b0, x, ROOF + 28, s, 2.6).lamp('out', x, ROOF + 28, s, 130, 0xffb868, 1.5); }
  for (let i = -17; i <= 17; i++) for (let j = 0; j < 24; j++) { // streets and squares, and three churches
    const x = 68 + i * 92 + Math.sin(j * 0.9) * 22, s = 5740 + j * 88, h = 60 + rnd() * 90;
    if (rnd() < 0.1) { for (let k = 0; k < 4; k++) f.ball('lamp', 0xffe2b0, x - 30 + k * 20, 26, s, 2.6, 2.6, 2.6, { ghost: true }); continue; }
    f.box('house', pick([0xb99c78, 0x9c6a4c, 0xc2b08c, 0x86908f, 0xa88460]), x, 0, s, 58 + rnd() * 12, h, 56 + rnd() * 12, { ghost: true }).box('tiles', pick([0x5a3328, 0x3f3532, 0x484038]), x, h, s, 68, 3, 66, { ghost: true });
  }
  for (const [x, s] of [[-420, 6300], [430, 6050], [120, 6750]]) f.box('house', 0xc2b08c, x, 0, s, 60, 250, 60, { ghost: true }).cyl('tiles', 0x3f5f5a, x, 250, s, 38, 170, { r1: 1, ghost: true }).ball('gear', GOLD, x, 424, s, 6, 6, 6, { ghost: true });
  return f;
}

export class Clock extends Building<Zone> {
  constructor() { super(ROOMS, fit()); this.open(WAYS, GATE); }
  hull(x: number, y: number, z: number): number {
    let v = Infinity;
    for (const b of BLOCKS) v = Math.min(v, Math.max(b.x0 - x, x - b.x1, b.s0 + z, -z - b.s1, y - b.top));
    return v;
  }
  protected beyond(x: number, y: number, z: number): number { return Math.max(-this.hull(x, y, z), -y); }
}

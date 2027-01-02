import * as THREE from 'three';
import { City, type Kind, type Solid } from './city';
import { Mason, townMat, waterMat, type Wall } from './mason';

/** London in 1917, pushed together so that one can fly from Westminster to the Tower in a minute. Downriver is -z, and north is -x. */

const { PI, abs, cos, hypot, max, min, sin, sqrt } = Math;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** The middle of the river, and half its width. */
export const river = (z: number): number => 150 * sin(z / 560 + 0.5) + 46 * sin(z / 250 + 1);
export const BANK = 72;
const slant = (z: number): number => { const d = (river(z + 5) - river(z - 5)) / 10; return 1 / sqrt(1 + d * d); };
/** Metres from the middle of the river, measured across it. */
const fromRiver = (x: number, z: number): number => abs(x - river(z)) * slant(z);

const STONE = 0x8d8372, PALE = 0xa79c86, SLATE = 0x2c343b, LEAD = 0x56666a, BRICK = [0x6b3626, 0x77452f, 0x5a3226, 0x7d5236], GOLD = 0xe0a83c, IRON = 0x3d5260;

/** The rows of houses, a block at a time: 92 metres by 46. */
const LOT = { w: 92, d: 46 };
function block(kind: number, plain: boolean): THREE.BufferGeometry {
  const m = new Mason(), { w, d } = LOT;
  m.coat('street', 0x6d675c).box(0, 0, 0, w + 5, 0.35, d + 5);
  const terrace = (z: number, h: number, deep: number, rise: number, wall: [Wall, number], roof: number): void => {
    m.coat(...wall).box(0, 0, z, w, h, deep, { bare: true });
    m.coat('slate', roof).gable(0, h, z, w, rise, deep, wall);
    if (plain) return;
    for (let x = -w / 2 + 6.9; x < w / 2 - 3; x += 13.8) { m.coat('plain', 0x6a3c2e).box(x, h + rise * 0.3, z + deep * 0.16, 3, rise * 0.95, 1.5); m.coat('plain', 0x8c4f34); for (const e of [-0.9, 0, 0.9]) m.cyl(x + e, h + rise * 1.25, z + deep * 0.16, 0.3, 1.1, 5); }
  };
  if (kind === 0 || kind === 1) {
    const wall: [Wall, number] = kind ? ['brick', 0xa99c82] : ['brick', BRICK[0]], h = kind ? 12.8 : 9.6, back = 15;
    terrace(back, h, 11, kind ? 3.4 : 4.4, wall, SLATE); terrace(-back, h, 11, kind ? 3.4 : 4.4, wall, SLATE);
    m.coat('garden', 0xffffff).quad([-w / 2, 0.42, 9.4], [w / 2, 0.42, 9.4], [w / 2, 0.42, -9.4], [-w / 2, 0.42, -9.4], [[0, -9.4], [w, -9.4], [w, 9.4], [0, 9.4]]);
    if (!plain) for (let x = -w / 2 + 3; x < w / 2; x += 6.9) for (const e of [-1, 1]) m.coat('brick', 0x6b4a38).box(x, 0.3, e * 7.3, 3.2, 4.6, 4.4, { bare: true }).coat('slate', SLATE).quad([x - 1.7, 4.9, 5.0 * e + 2.3], [x + 1.7, 4.9, 5.0 * e + 2.3], [x + 1.7, 5.7, 9.6 * e - 2.3 * 0], [x - 1.7, 5.7, 9.6 * e]);
  } else if (kind === 2) {
    // Offices and hotels round a yard, with a turret at the corner.
    const h = 19, wall: [Wall, number] = ['stone', PALE];
    for (const e of [-1, 1]) { m.coat(...wall).box(0, 0, e * (d / 2 - 6), w, h, 12, { bare: true }); m.coat('slate', 0x3a444a).box(0, h, e * (d / 2 - 6), w, 4.6, 12, { top: 0.9 }); m.coat(...wall).box(e * (w / 2 - 6), 0, 0, 12, h, d - 24, { bare: true }); m.coat('slate', 0x3a444a).box(e * (w / 2 - 6), h, 0, 12, 4.4, d - 23, { top: 0.72 }); }
    if (!plain) { m.coat('plain', PALE).box(0, h - 0.5, d / 2 - 6, w + 1.4, 1.1, 13.2).box(0, h - 0.5, -d / 2 + 6, w + 1.4, 1.1, 13.2); m.coat('stone', PALE).cyl(w / 2 - 4, 0, d / 2 - 4, 5.6, h + 5, 12).coat('lead', LEAD).dome(w / 2 - 4, h + 5, d / 2 - 4, 5.6, 7, 12).cyl(w / 2 - 4, h + 11.5, d / 2 - 4, 0.5, 4, 5, 0.1); for (let x = -36; x < 40; x += 18) for (const e of [-1, 1]) m.coat('plain', 0x6d4a3a).box(x, h + 2, e * (d / 2 - 6), 4, 6.5, 2); }
  } else if (kind === 3) {
    // Warehouses by the water.
    const h = 21, wall: [Wall, number] = ['brick', 0x4f3427];
    m.coat(...wall).box(0, 0, 0, w - 4, h, d - 4, { bare: true });
    for (let i = 0; i < 3; i++) m.coat('slate', 0x30373b).gable(0, h, (i - 1) * 14, w - 4, 5, 14, wall);
    if (!plain) for (const x of [-26, 0, 26]) m.coat('iron', 0x2f3b40).bar([x, h + 1, d / 2 - 2], [x, h + 3, d / 2 + 4], 0.35, 4).coat('wood', 0x4f3c28).box(x, 1, d / 2 - 1.8, 3.4, h - 2, 0.6);
  } else if (kind === 5) {
    // What stands in the corners that are left over: workshops, a few houses, a shed.
    const B: Wall = 'brick';
    m.coat('street', 0x6d675c).box(0, 0, 0, 36, 0.3, 36);
    for (const [x, z, a, b, h, rise, c] of [[-9, 8, 15, 15, 8.6, 4.2, 0x6a3a2b], [9, 10, 14, 11, 11.5, 3.6, 0xa99c82], [8, -9, 16, 14, 7, 4.8, 0x57382a], [-9, -10, 13, 9, 9.6, 3.4, 0x74412e]] as const) {
      m.coat(B, c).box(x, 0, z, a, h, b, { bare: true }).coat('slate', SLATE).gable(x, h, z, a, rise, b, [B, c]);
      if (!plain) m.coat('plain', 0x6a3c2e).box(x + a * 0.3, h + rise * 0.3, z + 1.5, 1.6, rise * 0.95, 1.4);
    }
  } else {
    // A church of Wren's in its yard.
    m.coat('grass', 0x2c3f1e).quad([-w / 2, 0.5, d / 2], [w / 2, 0.5, d / 2], [w / 2, 0.5, -d / 2], [-w / 2, 0.5, -d / 2]);
    m.coat('gothic', STONE).box(8, 0, 0, 44, 13, 17, { bare: true }).coat('lead', LEAD).gable(8, 13, 0, 44, 6, 17, ['gothic', STONE]);
    m.coat('gothic', PALE).box(-20, 0, 0, 11, 27, 11).coat('plain', PALE).box(-20, 27, 0, 12.4, 1.2, 12.4).coat('stone', PALE).cyl(-20, 28, 0, 4.4, 7, 8).cyl(-20, 35, 0, 3, 5.5, 8).coat('lead', 0x6d7f80).cyl(-20, 40.5, 0, 2.6, 17, 8, 0.1);
    if (!plain) for (const [x, z] of [[-38, 14], [-36, -15], [36, 15], [40, -13], [18, 18]]) m.coat('leaf', 0x2f4620).ball(x, 3, z, 5.2, 6, 7).coat('wood', 0x3b2d20).cyl(x, 0, z, 0.5, 5, 5);
  }
  return m.geometry();
}
const ROWS = (h: number): Kind['walls'] => [[0, 15, 46, 5.2, h], [0, -15, 46, 5.2, h]];
const KINDS: Kind[] = ([[14, ROWS(12.2)], [16, ROWS(14.4)], [23, [[0, 0, 46, 23, 23]]], [26, [[0, 0, 44, 21, 24]]], [19, [[8, 0, 22, 8.5, 16], [-20, 0, 5.5, 5.5, 40]]], [12, [[0, 0, 17, 17, 11]]]] as [number, Kind['walls']][]).map(([h, walls], kind) => ({ h, walls, make: (plain) => block(kind, plain) }));

export class London extends City {
  readonly start = { at: V(river(1500), 150, 1520), to: V(river(1000) - river(1500), -6, -500), mates: [V(river(1560) - 34, 168, 1600), V(river(1560) + 34, 168, 1616)] };
  private bascules: { mesh: THREE.Mesh; side: number }[] = [];
  private decks: Solid[] = []; private leaves: Solid[] = [];
  /** How far Tower Bridge is open, 0 to 1, and how far it should be. */
  lift = 0; raise = 0;
  private buses: { mesh: THREE.InstancedMesh; at: { s: number; side: number; v: number }[] };

  constructor(rnd: () => number) {
    super(rnd);
    this.land();
    this.westminster(); this.abbey(); this.nelson(); this.paul(); this.monument(); this.tower_(); this.towerBridge(); this.palace(); this.bridges(); this.gasworks();
    const along: [number, number, number][] = []; for (let z = -1500; z < 1500; z += 26) for (const e of [-1, 1]) along.push([river(z) + e * (BANK + 9) / slant(z), z, 0.62]);
    this.parks([[-830, 620, 230], [-470, 480, 120], [560, -520, 130], [-700, -500, 110], [900, 620, 170], [-640, 1300, 190], [640, 1250, 130]], along);
    this.houses({
      lot: LOT, gap: [17, 15], n: [16, 32], within: [2700, 3000], filler: 5, kinds: KINDS,
      districts: Array.from({ length: 46 }, () => ({ x: (rnd() - 0.5) * 5600, z: (rnd() - 0.5) * 6200, ry: (rnd() - 0.5) * 1.5 })),
      pick: (x, z, r) => { const wet = fromRiver(x, z), north = x < river(z), city = hypot(x - river(0) + 250, z * 0.6) < 620; return r < 0.045 ? 4 : wet < BANK + 120 && z < 100 ? (r < 0.75 ? 3 : 2) : north && city ? (r < 0.72 ? 2 : 1) : north && z > 200 ? (r < 0.6 ? 1 : r < 0.75 ? 2 : 0) : r < 0.93 ? 0 : 3; },
    });
    // London really had these from the autumn of 1917.
    this.apron(Array.from({ length: 9 }, (_, i) => ({ x: -560 + i * 140, y: 250 + 26 * sin(i * 2.3), z: -640 + 60 * sin(i * 1.7) })));
    this.buses = this.traffic();
    this.seal(this.bascules.map((q) => q.mesh));
    for (const [x, z] of [[-240, 820], [300, 620], [-420, 180], [360, 120], [-330, -330], [420, -420], [-260, -820], [330, -900], [-560, 420], [120, -1150]]) this.lamps.push({ at: V(x, 3, z), dir: V(0, 1, 0), seed: rnd() * 9 });
  }

  shore(x: number, z: number): number { return fromRiver(x, z) - BANK; }
  chart(c: CanvasRenderingContext2D, at: (x: number, z: number) => [number, number], k: number): void { c.strokeStyle = '#3f6a88'; c.lineWidth = BANK * 2 * k; c.beginPath(); for (let z = -1900; z <= 1900; z += 80) c.lineTo(...at(river(z), z)); c.stroke(); }

  private land(): void {
    const ground = new Mason(), far = 5200, step = 50, wet: number[] = [], shore: number[] = [];
    for (let z = -far; z < far; z += step) {
      const c = [river(z), river(z + step)], w = [BANK / slant(z), BANK / slant(z + step)];
      for (const e of [-1, 1]) {
        const a0 = c[0] + e * w[0], a1 = c[1] + e * w[1], b = e * far;
        ground.coat('street', 0x5d5c5a);
        if (e > 0) ground.quad([a1, 0, z + step], [b, 0, z + step], [b, 0, z], [a0, 0, z]); else ground.quad([b, 0, z + step], [a1, 0, z + step], [a0, 0, z], [b, 0, z]);
        // The embankment, with its parapet.
        ground.coat('stone', 0x6a6355);
        const f0: [number, number, number] = [a0, -6, z], f1: [number, number, number] = [a1, -6, z + step], t0: [number, number, number] = [a0, 1.1, z], t1: [number, number, number] = [a1, 1.1, z + step], g0: [number, number, number] = [a0 + e * 1.2, 1.1, z], g1: [number, number, number] = [a1 + e * 1.2, 1.1, z + step];
        if (e > 0) ground.quad(f0, f1, t1, t0).quad(t0, t1, g1, g0); else ground.quad(f1, f0, t0, t1).quad(t1, t0, g0, g1);
      }
      const row = [-1, -0.8, -0.4, 0.4, 0.8, 1];
      for (let i = 1; i < row.length; i++) {
        const p = [[row[i - 1], 1], [row[i], 1], [row[i], 0], [row[i - 1], 1], [row[i], 0], [row[i - 1], 0]];
        for (const [k, j] of p) { wet.push(c[j] + k * w[j], -2.6, z + j * step); shore.push(abs(k)); }
      }
    }
    const mesh = new THREE.Mesh(ground.geometry(), townMat());
    mesh.receiveShadow = true;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(wet, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(wet.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('aShore', new THREE.Float32BufferAttribute(shore, 1));
    const water = new THREE.Mesh(g, waterMat());
    water.receiveShadow = true;
    mesh.frustumCulled = water.frustumCulled = false;
    this.root.add(mesh, water);
  }

  // -------------------------------------------------------------- the sights

  private westminster(): void {
    const z = 700, x = river(z) - BANK - 44, m = new Mason(), front = x + 24, W = 0x9a8a68;
    m.coat('gothic', W).box(x, 0, z, 46, 25, 236, { bare: true });
    for (const e of [-1, 0, 1]) m.coat('slate', SLATE).gable(x + e * 15, 25, z, 236, 7, 15, ['gothic', W], PI / 2);
    for (let s = -112; s <= 112; s += 16) { this.pinnacle(m, front, 0, z + s, 3, 31, 6, 'gothic', W); this.pinnacle(m, x - 24, 0, z + s, 3, 31, 6, 'gothic', W); }
    for (const s of [-60, 60]) { m.coat('gothic', W).box(x + 8, 0, z + s, 16, 40, 16); m.coat('slate', SLATE).box(x + 8, 40, z + s, 15, 9, 15, { top: 0.3 }); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.pinnacle(m, x + 8 + a * 8, 0, z + s + b * 8, 2.6, 43, 7, 'gothic', W); }
    // The lantern over the middle.
    m.coat('gothic', W).cyl(x, 25, z, 11, 20, 8).cyl(x, 45, z, 7, 16, 8).coat('slate', 0x46504f).cyl(x, 61, z, 6.4, 32, 8, 0.2);
    // Victoria Tower, upriver.
    const v = z + 128;
    m.coat('gothic', W).box(x - 4, 0, v, 25, 86, 25);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.pinnacle(m, x - 4 + a * 12, 0, v + b * 12, 5.4, 94, 11, 'gothic', W);
    m.coat('iron', IRON).cyl(x - 4, 86, v, 0.5, 30, 5, 0.2).coat('glow', 0xb02a22).box(x - 0.4, 108, v, 7, 4.4, 0.2);
    // And the clock, which everybody calls Big Ben.
    const b = z - 128, cx = x + 8;
    m.coat('gothic', W).box(cx, 0, b, 13.5, 60, 13.5);
    for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.pinnacle(m, cx + a * 6.9, 0, b + c * 6.9, 2.4, 62, 1, 'gothic', W);
    m.coat('plain', W).box(cx, 60, b, 16.6, 1.6, 16.6).coat('stone', 0xa8936a).box(cx, 61.6, b, 15.8, 15, 15.8).coat('plain', GOLD).box(cx, 76.6, b, 17, 1.2, 17);
    for (let i = 0; i < 4; i++) {
      const t = (i * PI) / 2, nx = sin(t), nz = cos(t), o = 7.98, p = (u: number, y: number): [number, number, number] => [cx + nx * o + nz * u * 6.2, 69.2 + y * 6.2, b + nz * o - nx * u * 6.2];
      m.coat('dial', 0xffffff).quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]]);
    }
    m.coat('slate', 0x3b4a4e).box(cx, 77.8, b, 15.4, 8, 15.4, { top: 0.72 }).coat('glow', 0xc98a3a).box(cx, 85.8, b, 10, 4.6, 10).coat('slate', 0x3b4a4e).box(cx, 90.4, b, 11.6, 19, 11.6, { top: 0.03 }).coat('plain', GOLD).cyl(cx, 108, b, 0.5, 6, 6, 0.1).ball(cx, 109.5, b, 1, 1);
    this.sight('parliament', 'PARLIAMENT', m, V(x, 30, z), 128, 22);
    this.wall(x, z, 24, 118, 0, 33); this.wall(x - 4, v, 15, 15, 0, 104); this.wall(cx, b, 8.4, 8.4, 0, 92); this.wall(cx, b, 4, 4, 92, 112); this.wall(x, z, 10, 0, 33, 62); this.wall(x, z, 4, 0, 62, 90);
    for (const s of [-60, 60]) this.wall(x + 8, z + s, 10, 10, 0, 50);
  }

  private abbey(): void {
    const z = 640, x = river(z) - BANK - 175, m = new Mason();
    m.coat('gothic', PALE).box(x, 0, z, 120, 30, 20, { bare: true }).box(x + 8, 0, z, 110, 15, 40, { bare: true }).box(x + 22, 0, z, 20, 30, 62, { bare: true });
    m.coat('lead', LEAD).gable(x, 30, z, 120, 9, 20, ['gothic', PALE]).gable(x + 22, 30, z, 62, 9, 20, ['gothic', PALE], PI / 2).box(x + 8, 15, z, 108, 2, 38, { top: 0.95 });
    for (let s = -40; s <= 50; s += 12) for (const e of [-1, 1]) { this.pinnacle(m, x + s, 0, z + e * 21, 2.4, 20, 5, 'plain', PALE); m.coat('plain', PALE).bar([x + s, 19, z + e * 21], [x + s, 27, z + e * 10], 0.8, 4); }
    for (const e of [-1, 1]) { m.coat('gothic', PALE).box(x - 62, 0, z + e * 11, 13, 58, 13); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.pinnacle(m, x - 62 + a * 5.6, 54, z + e * 11 + b * 5.6, 2, 9, 7, 'plain', PALE); this.wall(x - 62, z + e * 11, 7.5, 7.5, 0, 70); }
    this.sight('abbey', 'THE ABBEY', m, V(x, 24, z), 76, 10);
    this.wall(x, z, 60, 20, 0, 18); this.wall(x, z, 60, 9, 18, 38); this.wall(x + 22, z, 9, 31, 0, 38);
  }

  private nelson(): void {
    const z = 330, x = river(z) - BANK - 190, m = new Mason();
    m.coat('street', 0x817a6c).box(x, 0, z, 120, 0.5, 120);
    m.coat('stone', PALE).box(x, 0, z, 11, 7, 11).coat('stone', 0x8f877a).cyl(x, 7, z, 2, 39, 14, 1.8).coat('plain', 0x6d5b3a).box(x, 46, z, 5, 2, 5).coat('plain', 0x5d574c).cyl(x, 48, z, 1, 4.6, 7, 0.6).ball(x, 53, z, 0.7, 0.8);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.coat('plain', 0x3f3a33).box(x + a * 13, 0, z + b * 11, 4, 3, 9).ball(x + a * 13, 4.6, z + b * 9, 1.8, 2.2, 8).box(x + a * 13, 3, z + b * 12, 2.4, 2.2, 6);
    // The National Gallery.
    m.coat('stone', PALE).box(x - 76, 0, z, 26, 15, 130).coat('lead', LEAD).dome(x - 74, 20, z, 8, 9).coat('stone', PALE).cyl(x - 74, 15, z, 8, 5, 16);
    for (let s = -14; s <= 14; s += 4) m.coat('plain', PALE).cyl(x - 60, 0, z + s, 0.9, 12, 8);
    m.box(x - 61, 12, z, 6, 1.5, 32).gable(x - 62, 13.5, z, 32, 5, 7, ['plain', PALE], PI / 2);
    for (const e of [-1, 1]) m.coat('street', 0xb0b8b4).cyl(x + 20 * 0, 0, z + e * 34, 9, 1, 16).coat('metal', 0x35505a).cyl(x, 1, z + e * 34, 7.6, 0.2, 16);
    this.sight('nelson', 'TRAFALGAR SQUARE', m, V(x, 20, z), 70, 8);
    this.wall(x, z, 2.4, 0, 0, 54); this.wall(x, z, 5.5, 5.5, 0, 7); this.wall(x - 76, z, 14, 65, 0, 17); this.wall(x - 74, z, 8, 0, 15, 30);
  }

  private paul(): void {
    const z = -170, x = river(z) - BANK - 120, m = new Mason(), P = 0xa59b88;
    m.coat('stone', P).box(x, 0, z, 150, 33, 36, { bare: true }).box(x + 6, 0, z, 36, 33, 78, { bare: true });
    m.coat('lead', LEAD).gable(x, 33, z, 150, 6, 30, ['plain', P]).gable(x + 6, 33, z, 78, 6, 30, ['plain', P], PI / 2);
    m.coat('plain', P).box(x, 31.5, z, 152, 1.6, 38).box(x + 6, 31.5, z, 38, 1.6, 80);
    // The west front: columns two storeys high, and a tower on each side.
    for (let s = -12; s <= 12; s += 4.8) m.coat('plain', P).cyl(x - 79, 2, z + s, 1.2, 15, 9, 1).cyl(x - 79, 18.5, z + s * 0.8, 1, 11, 9, 0.9);
    m.box(x - 80, 0, z, 12, 2, 32).box(x - 78, 17, z, 7, 1.5, 30).box(x - 78, 29.5, z, 7, 1.4, 25).gable(x - 78, 31, z, 25, 7, 7, ['plain', P], PI / 2);
    for (const e of [-1, 1]) {
      const tz = z + e * 20;
      m.coat('stone', P).box(x - 72, 0, tz, 13, 38, 13).coat('plain', P).box(x - 72, 38, tz, 14, 1.4, 14).coat('stone', P).cyl(x - 72, 39, tz, 5, 10, 10).coat('plain', P).cyl(x - 72, 49, tz, 5.6, 1, 10).cyl(x - 72, 50, tz, 3.5, 6, 8).coat('lead', LEAD).dome(x - 72, 56, tz, 3.5, 6, 10).coat('plain', GOLD).cyl(x - 72, 61, tz, 0.5, 4, 5, 0.1);
      this.wall(x - 72, tz, 7, 7, 0, 50); this.wall(x - 72, tz, 4, 0, 50, 64);
    }
    // The dome.
    const c = x + 6;
    m.coat('plain', P).cyl(c, 33, z, 22, 9, 32).coat('stone', P).cyl(c, 42, z, 15.5, 17, 32);
    for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2; m.coat('plain', P).cyl(c + sin(a) * 19, 42, z + cos(a) * 19, 0.95, 13, 7); }
    m.coat('plain', P).turned(c, 55, z, [[15, 0], [20.4, 0], [20.4, 1.6], [19, 1.8], [16.8, 1.8], [16.8, 8], [17.6, 8], [17.6, 9], [0, 9]], 32);
    m.coat('lead', 0x6b7d80).dome(c, 64, z, 17, 24, 32).coat('plain', P).cyl(c, 87, z, 4.4, 1.4, 12).cyl(c, 88, z, 3, 8, 10).coat('lead', 0x6b7d80).dome(c, 96, z, 3, 5, 10).coat('plain', GOLD).ball(c, 102.4, z, 1.5, 1.5).box(c, 103.6, z, 0.7, 7, 0.7).box(c, 107, z, 0.7, 0.8, 4);
    this.sight('paul', 'ST PAUL’S', m, V(x, 40, z), 92, 20);
    this.wall(x, z, 75, 18, 0, 38); this.wall(c, z, 18, 39, 0, 38); this.wall(c, z, 20.5, 0, 33, 65); this.wall(c, z, 15, 0, 65, 77); this.wall(c, z, 9, 0, 77, 86); this.wall(c, z, 3.4, 0, 86, 110);
  }

  private monument(): void {
    const z = -470, x = river(z) - BANK - 62, m = new Mason();
    m.coat('stone', PALE).box(x, 0, z, 9, 12, 9).coat('stone', 0xb0a793).cyl(x, 12, z, 2.5, 40, 14, 2.2).coat('plain', PALE).box(x, 52, z, 6.4, 1.4, 6.4).cyl(x, 53, z, 1.4, 4, 9).coat('glow', GOLD).ball(x, 59.4, z, 2, 2.6, 9).cyl(x, 60, z, 1.2, 4, 7, 0.1);
    this.sight('monument', 'THE MONUMENT', m, V(x, 24, z), 16, 4);
    this.wall(x, z, 2.8, 0, 0, 63); this.wall(x, z, 4.5, 4.5, 0, 12);
  }

  private tower_(): void {
    const z = -735, x = river(z) - BANK - 92, m = new Mason(), P = 0xa39a87;
    m.coat('grass', 0x2c4020).box(x, 0, z, 140, 0.6, 130);
    m.coat('stone', P).box(x, 0, z, 36, 27, 33).coat('plain', P);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { m.coat('stone', P).box(x + a * 18, 0, z + b * 16.5, 7, 33, 7).coat('lead', LEAD).dome(x + a * 18, 33, z + b * 16.5, 3.4, 5, 10).coat('plain', GOLD).cyl(x + a * 18, 37.5, z + b * 16.5, 0.25, 4, 4); }
    for (const [half, h, n] of [[42, 10, 5], [62, 7, 6]]) for (let e = 0; e < 4; e++) {
      const ry = (e * PI) / 2, nx = sin(ry), nz = cos(ry);
      m.coat('stone', 0x8d8472).box(x + nx * half, 0, z + nz * half * 0.92, half * 2 * (e % 2 ? 0.92 : 1), h, 3, { ry });
      for (let i = 0; i < n; i++) { const t = (i / (n - 1) - 0.5) * 2 * half; m.coat('plain', 0x8d8472).cyl(x + nx * half + nz * t, 0, z + (nz * half - nx * t) * 0.92, 4.2, h + 4, 10).coat('slate', SLATE).cyl(x + nx * half + nz * t, h + 4, z + (nz * half - nx * t) * 0.92, 4.3, 0.4, 10, 3.8); }
      this.wall(x + nx * half, z + nz * half * 0.92, half + 3, 4, 0, h + 4, ry);
    }
    this.sight('tower', 'THE TOWER', m, V(x, 16, z), 78, 10);
    this.wall(x, z, 22, 20, 0, 36);
  }

  private towerBridge(): void {
    const z = -900, c = river(z), m = new Mason(), S = 0x9c907a, gap = 31, half = BANK + 22, blue = 0x4f7f92;
    for (const e of [-1, 1]) {
      const x = c + e * (gap + 9);
      m.coat('stone', 0x6d6455).box(x, -6, z, 24, 16, 42).cyl(x, -6, z - 21, 12, 16, 12).cyl(x, -6, z + 21, 12, 16, 12);
      m.coat('gothic', S).box(x, 9, z, 17, 41, 19).coat('plain', S).box(x, 24, z, 18.6, 1.2, 20.6).box(x, 41, z, 18.6, 1.4, 20.6);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { m.coat('stone', S).cyl(x + a * 8.6, 6, z + b * 9.6, 2.5, 48, 8).coat('slate', 0x3d4c50).cyl(x + a * 8.6, 54, z + b * 9.6, 2.8, 10, 8, 0.05).coat('plain', GOLD).cyl(x + a * 8.6, 63, z + b * 9.6, 0.2, 3, 4); }
      m.coat('slate', 0x3d4c50).box(x, 50, z, 16, 15, 18, { top: 0.28 }).coat('plain', S).box(x, 65, z, 4, 3, 4).coat('slate', 0x3d4c50).box(x, 68, z, 4.4, 8, 4.4, { top: 0.02 }).coat('plain', GOLD).cyl(x, 75, z, 0.25, 4, 4);
      // The chains down to the small towers on the banks.
      const end = c + e * half;
      m.coat('gothic', S).box(end, 0, z, 9, 27, 17).coat('slate', 0x3d4c50).box(end, 27, z, 9, 7, 17, { top: 0.15 });
      for (const b of [-1, 1]) {
        let was: [number, number, number] | null = null;
        for (let i = 0; i <= 12; i++) { const t = i / 12, px = x + e * 8 + (end - x - e * 12) * t, py = 41 - 30 * sin(t * PI * 0.62) + 8 * t * t, p: [number, number, number] = [px, py, z + b * 8]; if (was) { m.coat('iron', blue).bar(was, p, 0.8, 5); m.coat('iron', 0xb9c4c0).bar([was[0], was[1] + 3.4 * sin(t * PI), was[2]], [px, py + 3.4 * sin(t * PI), z + b * 8], 0.5, 4); } m.coat('iron', blue).bar([px, 10, z + b * 8], p, 0.22, 4); was = p; }
      }
      m.coat('iron', blue).box((x + e * 10 + end) / 2, 8, z, abs(end - x) - 10, 2.2, 17).coat('street', 0x5a564e).box((x + e * 10 + end) / 2, 10.2, z, abs(end - x) - 10, 0.3, 14);
      this.wall(x, z, 10.5, 11.5, -6, 66); this.wall(x, z, 3, 3, 66, 78); this.wall(x, z, 13, 30, -6, 10); this.wall(end, z, 5, 9, 0, 33); this.wall((x + end) / 2, z, abs(end - x) / 2, 8.5, 7.6, 11);
      // The half of the road that opens.
      const leaf = new Mason().coat('iron', blue).box(-e * gap / 2, -1.2, 0, gap, 1.6, 15).coat('street', 0x5a564e).box(-e * gap / 2, 0.4, 0, gap, 0.3, 14).coat('iron', 0xb9c4c0);
      for (const b of [-1, 1]) leaf.box(-e * gap / 2, 0.5, b * 7.2, gap, 1.5, 0.4).bar([0, -5, b * 6], [-e * gap, -1.2, b * 6], 0.5, 4);
      const mesh = new THREE.Mesh(leaf.geometry(), townMat());
      mesh.castShadow = true; mesh.position.set(c + e * gap, 9.6, z);
      this.root.add(mesh); this.bascules.push({ mesh, side: e });
      this.decks.push(this.wall(c + e * gap / 2, z, gap / 2, 8, 6.5, 12)); const up = this.wall(c + e * (gap - 2), z, 3.5, 8, 9, 40); up.off = true; this.leaves.push(up);
    }
    // The two walkways high up.
    for (const b of [-1, 1]) { m.coat('iron', blue).box(c, 42, z + b * 6, gap * 2, 1, 4).box(c, 47, z + b * 6, gap * 2, 0.8, 4); for (let i = -9; i < 9; i++) for (const s of [-1, 1]) m.coat('iron', s > 0 ? 0xb9c4c0 : blue).bar([c + i * 3.4, s > 0 ? 43 : 47, z + b * 6 + 1.8 * b], [c + (i + 1) * 3.4, s > 0 ? 47 : 43, z + b * 6 + 1.8 * b], 0.3, 4); }
    this.wall(c, z, gap, 9, 41.5, 48.5);
    this.sight('towerbridge', 'TOWER BRIDGE', m, V(c, 35, z), 96, 14);
  }

  private palace(): void {
    const z = 60, x = river(z) + BANK + 520, m = new Mason(), G = 0xd8e2de, vault = (cx: number, cz: number, long: number, r: number, y: number, ry: number): void => {
      const n = 12, co = cos(ry), si = sin(ry), p = (t: number, s: number): [number, number, number] => { const a = (t / n) * PI, u = cos(a) * r, v = sin(a) * r; return [cx + u * co + s * si, y + v, cz - u * si + s * co]; };
      for (let i = 0; i < n; i++) { const u0 = (i / n) * PI * r, u1 = ((i + 1) / n) * PI * r; m.quad(p(i, long / 2), p(i, -long / 2), p(i + 1, -long / 2), p(i + 1, long / 2), [[0, u0], [long, u0], [long, u1], [0, u1]]); for (const e of [-1, 1]) { const a = p(i, e * long / 2), b = p(i + 1, e * long / 2), o: [number, number, number] = [cx + e * long / 2 * si, y, cz + e * long / 2 * co]; if (e > 0) m.quad(o, a, b, b, [[0, 0], [5, 0], [5, 5], [5, 5]]); else m.quad(o, b, a, a, [[0, 0], [5, 0], [5, 5], [5, 5]]); } }
    };
    m.coat('crystal', G).box(x, 0, z, 46, 20, 330).box(x, 20, z, 30, 9, 326); vault(x, z, 326, 14, 29, 0);
    for (const s of [0, -120, 120]) { const r = s ? 15 : 20, h = s ? 30 : 38; m.coat('crystal', G).box(x, 0, z + s, 74, h, r * 2); vault(x, z + s, 76, r, h, PI / 2); this.wall(x, z + s, 37, r, 0, h + r * 0.8); }
    for (const e of [-1, 1]) { const s = z + e * 196; m.coat('crystal', G).cyl(x, 0, s, 7, 74, 12).coat('iron', 0x9fb0ae).cyl(x, 74, s, 9.5, 8, 12).coat('lead', LEAD).cyl(x, 82, s, 9.5, 9, 12, 0.3); this.wall(x, s, 9, 0, 0, 90); this.keep.push({ x, z: s, r: 34 }); }
    m.coat('grass', 0x2c4020).box(x, 0, z, 150, 0.5, 440);
    this.sight('palace', 'CRYSTAL PALACE', m, V(x, 30, z), 150, 12);
    this.wall(x, z, 23, 165, 0, 42);
  }

  private bridges(): void {
    const m = new Mason();
    for (const [z, n, top, d, color] of [[610, 7, 10, 24, 0x5d7468], [215, 9, 12, 17, 0x8f8878], [-480, 5, 11, 20, 0x8d8474]] as const) {
      const c = river(z), w = BANK + 8;
      m.coat(z === 610 ? 'iron' : 'stone', color).arches(c - w, c + w, z, n, top, d);
      for (let i = 0; i <= n * 2; i++) for (const e of [-1, 1]) { const x = c - w + (i / (n * 2)) * w * 2; m.coat('iron', 0x2b3438).cyl(x, top + 1.2, z + e * (d / 2 - 0.6), 0.2, 5, 4).coat('lamp', 0xffc46a).ball(x, top + 6.6, z + e * (d / 2 - 0.6), 0.6, 0.7, 6); }
      this.wall(c, z, w, d / 2, top - 2.6, top + 1.6);
      for (let i = 0; i <= n; i++) this.wall(c - w + (i / n) * w * 2, z, 3, d / 2 + 2, -6, top);
      for (const e of [-1, 1]) this.keep.push({ x: c + e * (BANK + 30), z, r: 46 });
    }
    // The railway over the river to Charing Cross, on iron columns.
    const z = 420, c = river(z);
    m.coat('iron', 0x54403a).box(c, 9, z, (BANK + 30) * 2, 1.2, 13); for (const b of [-1, 1]) { m.box(c, 14, z + b * 6.5, (BANK + 8) * 2, 0.7, 0.7); for (let i = -13; i < 13; i++) m.bar([c + i * 6.1, i % 2 ? 10 : 14, z + b * 6.5], [c + (i + 1) * 6.1, i % 2 ? 14 : 10, z + b * 6.5], 0.3, 4); }
    for (let i = -2; i <= 2; i++) for (const b of [-1, 1]) m.cyl(c + i * 30, -6, z + b * 5, 2.2, 15, 9);
    this.wall(c, z, BANK + 30, 7, 8.4, 14.6); for (let i = -2; i <= 2; i++) this.wall(c + i * 30, z, 2.6, 7.4, -6, 9);
    const s = c - BANK - 84;
    m.coat('brick', 0x6e5038).box(s, 0, z, 110, 14, 44, { bare: true }).coat('crystal', 0xb7c0ba).turned(s, 13, z, [], 3);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * PI, b = ((i + 1) / 10) * PI; m.quad([s - 55, 13 + sin(a) * 15, z + cos(a) * 22], [s + 55, 13 + sin(a) * 15, z + cos(a) * 22], [s + 55, 13 + sin(b) * 15, z + cos(b) * 22], [s - 55, 13 + sin(b) * 15, z + cos(b) * 22], [[0, a * 20], [110, a * 20], [110, b * 20], [0, b * 20]]); }
    this.wall(s, z, 55, 22, 0, 26); this.keep.push({ x: s, z, r: 70 }, { x: c + BANK + 40, z, r: 30 });
    for (const q of [-1, 1]) this.keep.push({ x: river(-900) + q * (BANK + 40), z: -900, r: 46 });
    const l = this.sight('bridges', 'THE BRIDGES', m, V(river(215), 10, 215), 20, 0);
    l.worth = 0;
  }

  private gasworks(): void {
    for (const [dx, z, r, h] of [[170, -250, 24, 36], [232, -200, 20, 30], [225, -290, 22, 42]] as const) this.gasholder(river(z) + BANK + dx, z, r, h);
    for (const [dx, z, r, h] of [[-330, -560, 24, 40], [-390, -520, 20, 32]] as const) this.gasholder(river(z) - dx * -1 - BANK, z, r, h);
    this.gasholder(river(900) + BANK + 190, 900, 24, 38); this.gasholder(river(900) + BANK + 250, 950, 20, 30);
    // Mills and breweries on the south bank, for the smoke.
    const m = new Mason();
    for (const [dx, z, h] of [[120, 480, 52], [150, 500, 46], [210, 760, 58], [130, -620, 60], [176, -640, 50], [300, -820, 64], [120, -1180, 58], [-210, -1160, 55], [-260, -1190, 62], [330, 300, 48]] as const) this.chimney(m, river(z) + Math.sign(dx) * BANK + dx, z, h);
    const mesh = new THREE.Mesh(m.geometry(), townMat()); mesh.castShadow = true; this.root.add(mesh);
  }

  private traffic(): { mesh: THREE.InstancedMesh; at: { s: number; side: number; v: number }[] } {
    const m = new Mason().coat('plain', 0xa32a20).box(0, 0.7, 0, 2.2, 2.2, 7).coat('lamp', 0xd9a860).box(0, 1.9, 0, 2.24, 0.7, 6).coat('plain', 0xa32a20).box(0, 2.9, -0.6, 2.3, 1.1, 6).coat('plain', 0x1c1c1c).box(0, 0, 2.3, 2, 1, 1.2).box(0, 0, -2.3, 2, 1, 1.2), N = 56, mesh = new THREE.InstancedMesh(m.geometry(), townMat(), N), lot = new Float32Array(N * 3), c = new THREE.Color();
    for (let i = 0; i < N; i++) { lot[i * 3] = 1; mesh.setColorAt(i, i % 3 ? c.setRGB(1, 1, 1) : c.setRGB(0.3, 0.6, 0.5)); }
    mesh.geometry.setAttribute('aLot', new THREE.InstancedBufferAttribute(lot, 3));
    mesh.frustumCulled = false;
    this.root.add(mesh);
    return { mesh, at: Array.from({ length: N }, (_, i) => ({ s: -1500 + (i / N) * 3000 + this.rnd() * 40, side: i % 2 ? 1 : -1, v: 9 + this.rnd() * 7 })) };
  }

  update(dt: number, now: number): void {
    super.update(dt, now);
    const t = new THREE.Object3D(), { mesh, at } = this.buses;
    at.forEach((b, i) => {
      b.s += b.v * dt; if (b.s > 1700) b.s = -1700;
      const x = river(b.s) + b.side * (BANK + 17) / slant(b.s);
      t.position.set(x, 0.1, b.s); t.rotation.y = Math.atan2(river(b.s + 4) - river(b.s - 4), 8); t.updateMatrix(); mesh.setMatrixAt(i, t.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (this.lift === this.raise) return;
    this.lift = THREE.MathUtils.clamp(this.lift + Math.sign(this.raise - this.lift) * dt / 7, min(this.lift, this.raise), max(this.lift, this.raise));
    for (const b of this.bascules) b.mesh.rotation.z = -b.side * this.lift * 1.32;
    for (const s of this.decks) s.off = this.lift > 0.15;
    for (const s of this.leaves) s.off = this.lift < 0.75;
  }

}

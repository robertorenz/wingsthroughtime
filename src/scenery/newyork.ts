import * as THREE from 'three';
import { block, car, church, rows, spire, works } from './blocks';
import { Coast } from './city';
import { Mason } from './mason';

/** New York in 1938, at night, from the harbour to the far end of Central Park. Uptown is -z, and the Hudson is on the left. */

const { PI, cos, hypot, sin } = Math;
const { smoothstep } = THREE.MathUtils;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);

const LIME = 0xa39a86, GREY = 0x8b877d, BUFF = 0x94805f, RED = 0x6f4031, BROWN = 0x5c4436, COPPER = 0x5f8f7c;
/** The island: narrow at the Battery, and then wide. */
const left = (z: number): number => -430 + 300 * smoothstep(z, 560, 1060) ** 1.6 + 14 * sin(z / 210), right = (z: number): number => 420 - 330 * smoothstep(z, 620, 1060) ** 1.4 + 16 * sin(z / 260 + 1);
export const HUDSON = -610, EAST = 535;
/** Where the Empire State Building stands. */
export const EMPIRE = { x: 62, z: -124, steps: [[92, 50, 18], [80, 44, 58], [66, 40, 26], [50, 34, 150], [42, 28, 16], [32, 22, 12]] as [number, number, number][] };
const LOT = { w: 96, d: 46 };

export class NewYork extends Coast {
  readonly start = { at: V(-215, 120, 1690), to: V(40, 6, -500) };
  readonly roof = 345;
  readonly reach = { x: 1450, z: 1750, top: 820 };

  constructor(rnd: () => number) {
    super(rnd);
    this.coasts([
      (z) => (z < 1060 ? [left(z), right(z)] : null),
      (z) => [-5200, -780 - 260 * smoothstep(z, 700, 1500) + 24 * sin(z / 190)],
      (z) => [650 + 20 * sin(z / 230) - 90 * smoothstep(z, 500, 800) + 420 * smoothstep(z, 1100, 1700), 5200],
    ], [{ x: -385, z: 1340, r: 52 }, { x: -470, z: 1100, r: 62 }, { x: 250, z: 1240, r: 95 }]);
    this.lay({ color: 0x0b1216 }, 0x57524a);
    this.liberty(); this.woolworth(); this.flatiron(); this.empire(); this.chrysler(); this.timesSquare(); this.rockefeller(); this.grandCentral(); this.bridges(); this.works_();
    const park: [number, number, number][] = [[-95, -900, 105], [85, -900, 105], [-95, -1090, 105], [85, -1090, 105], [-95, -1280, 105], [85, -1280, 105], [0, -1470, 130], [-25, 965, 52], [250, 1240, 80]];
    this.parks(park, [], { grass: 0x24331c, thick: 0.8, hole: 0.1 });
    const mid = (x: number, z: number): number => hypot(x * 0.8, (z + 330) * 0.72), down = (x: number, z: number): number => hypot(x - 20, (z - 800) * 1.1);
    this.houses({
      lot: LOT, gap: [28, 15], n: [22, 50], within: [2700, 3000], quay: 14, districts: [{ x: -62, z: -124, ry: 0 }],
      kinds: [
        rows(96, 46, 14, ['brick', BROWN], { stoop: 0x6b5346, trim: 0x3f332c }),
        block(96, 46, 21, ['brick', RED], { open: true, trim: 0x8a7a62, shops: 0xffb25a, tanks: 2 }),
        block(96, 46, 36, ['stone', GREY], { trim: LIME, tanks: 3, shops: 0xffc070 }),
        spire(96, 46, 30, [[60, 38, 26], [40, 30, 34], [26, 22, 14]], ['deco', BUFF], { trim: LIME }),
        spire(96, 46, 24, [[52, 34, 84], [38, 26, 18]], ['deco', LIME], { trim: 0xb8ae98, cap: 'lamp', side: -14 }),
        spire(96, 46, 34, [[44, 36, 52], [32, 28, 34], [22, 20, 12]], ['deco', 0x84705a], { trim: 0xa08c6c, cap: 'pyramid', side: 16 }),
        works(96, 46, 15, ['brick', 0x54372b]),
        church(96, 46, 0x6e6258, 0x4f7a6a),
      ],
      pick: (x, z, r) => {
        const island = x > left(z) - 5 && x < right(z) + 5 && z < 1060, shore = this.shore(x, z);
        if (!island) return r < 0.03 ? 7 : shore < 130 ? (r < 0.6 ? 6 : 1) : r < 0.62 ? 0 : r < 0.9 ? 1 : 2;
        if (Math.abs(z + 124) < 70 && x > 40) return r < 0.5 ? 1 : 0; // she comes this way
        const m = mid(x, z), d = down(x, z);
        if (shore < 75) return r < 0.5 ? 6 : 1;
        if (m < 270 || d < 190) return r < 0.24 ? 3 : r < 0.46 ? 4 : r < 0.7 ? 5 : 2;
        if (m < 400 || d < 260) return r < 0.12 ? 3 : r < 0.2 ? 5 : r < 0.66 ? 2 : 1;
        return r < 0.03 ? 7 : r < 0.4 ? 0 : r < 0.86 ? 1 : 2;
      },
    });
    // Yellow cabs up the avenues, and black cars down them.
    this.fleet(car(0xffffff, 0x2a2a2a), 90, 2300, [9, 8], (i, q, t) => { const up = i % 2; t.position.set((i % 5 - 2) * 124 + (up ? 4 : -4), 0.15, up ? 700 - q : -1600 + q); t.rotation.set(0, up ? 0 : PI, 0); t.scale.setScalar(1.15); }, [0xe0a020, 0x3a3a42, 0xe0a020, 0x6a3a2c, 0xe0a020]);
    this.seal();
    for (const [x, z] of [[-330, 880], [200, 1010], [-360, 420], [360, 300], [-340, -160], [330, -520], [-340, -760], [330, -960], [720, -200], [-840, 120], [-840, -640], [720, 620]]) this.lamps.push({ at: V(x, 3, z), dir: V(0, 1, 0), seed: rnd() * 9 });
  }

  private liberty(): void {
    const x = -385, z = 1340, m = new Mason(), G = 0x5c9482;
    m.coat('grass', 0x2c3d22).box(x, 0, z, 62, 0.5, 62).coat('stone', 0x77705f).turned(x, 0, z, Array.from({ length: 2 }, (_, i) => [34, i * 9] as const), 11).coat('street', 0x6c675b).turned(x, 9, z, [[34, 0], [0, 0.2]], 11);
    m.coat('stone', 0x8f8672).box(x, 9, z, 21, 12, 21, { top: 0.86 }).box(x, 21, z, 16, 20, 16, { top: 0.8 }).coat('plain', 0x9c927c).box(x, 41, z, 15, 2, 15);
    // The robe, the arm with the torch, the tablet and the crown; she looks out to sea.
    m.coat('lead', G).turned(x, 43, z, [[6.4, 0], [6, 6], [5.2, 14], [4.7, 20], [4.9, 25], [4.2, 29], [1.9, 31.4], [1.5, 32.6]], 14).ball(x, 77.4, z, 2.5, 3, 10).cyl(x, 79.2, z, 2.9, 1.2, 12, 3.1);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * PI * 1.1; m.bar([x + sin(a) * 2.8, 80, z + cos(a) * 2.4], [x + sin(a) * 6.4, 83.2, z + cos(a) * 5], 0.3, 4, 0.06); }
    m.bar([x - 3.6, 71, z], [x - 6.4, 80, z + 1], 1.5, 8, 1).bar([x - 6.4, 80, z + 1], [x - 6.6, 89, z + 1.4], 1, 8, 0.8).cyl(x - 6.6, 89, z + 1.4, 1.7, 1, 10).coat('lamp', 0xffc05a).ball(x - 6.6, 92, z + 1.4, 1.5, 2.3, 9).coat('lead', G).bar([x + 3.8, 70, z + 1], [x + 5.4, 62, z + 4], 1.5, 8, 1).box(x + 5, 60, z + 4.6, 4.6, 9, 1.2, { ry: 0.5 });
    for (const a of [-0.7, 0, 0.7]) m.bar([x + sin(a) * 5, 67, z + cos(a) * 4], [x + sin(a + 0.5) * 6.4, 44, z + cos(a + 0.5) * 6], 0.8, 5);
    this.sight('liberty', 'LIBERTY', m, V(x, 52, z), 40, 10, 0);
    this.wall(x, z, 34, 0, 0, 9); this.wall(x, z, 9.5, 9.5, 9, 43); this.wall(x, z, 5.4, 0, 43, 84); this.wall(x - 6.5, z + 1, 2, 0, 76, 95);
  }

  private woolworth(): void {
    const x = -62, z = 700, m = new Mason(), W = 0xb0a68e;
    let y = this.tower(m, x, z, [[66, 42, 82]], 'gothic', W); y = this.tower(m, x, z + 4, [[30, 28, 62], [24, 23, 20]], 'gothic', W, W, y);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.pinnacle(m, x + a * 14, y - 24, z + 4 + b * 13, 4, 16, 9, 'gothic', W);
    m.coat('lead', COPPER).box(x, y, z + 4, 22, 24, 21, { top: 0.3 }).coat('plain', 0xd8b25a).cyl(x, y + 24, z + 4, 2.6, 4, 8).coat('lead', COPPER).cyl(x, y + 28, z + 4, 2.8, 9, 8, 0.1);
    this.wall(x, z + 4, 7, 7, y, y + 30);
    this.sight('woolworth', 'THE WOOLWORTH', m, V(x, 90, z), 40, 11, 52);
  }

  private flatiron(): void {
    const x = 62, z = 190, m = new Mason(), W = 0x9c8e74, h = 78, p = (k: number, y: number): [number, number, number] => ([[x - 15, y, z + 26], [x + 15, y, z + 26], [x + 2, y, z - 32], [x - 2, y, z - 32]] as [number, number, number][])[k];
    for (const [y0, y1, look, c] of [[0, 14, 'stone', 0x8a7d66], [14, h, 'deco', W]] as const) { m.coat(look, c); for (let k = 0; k < 4; k++) m.quad(p(k, y0), p((k + 1) % 4, y0), p((k + 1) % 4, y1), p(k, y1)); }
    m.coat('plain', 0xb3a68a); for (let k = 0; k < 4; k++) { const a = p(k, h), b = p((k + 1) % 4, h); m.bar([a[0], h, a[2]], [b[0], h, b[2]], 1.5, 5); } m.coat('street', 0x4a4640).quad(p(0, h), p(1, h), p(2, h), p(3, h));
    this.sight('flatiron', 'THE FLATIRON', m, V(x, 40, z), 34, 6, 46);
    this.wall(x, z + 12, 12, 14, 0, h + 1); this.wall(x, z - 14, 5, 16, 0, h + 1);
  }

  private empire(): void {
    const { x, z, steps } = EMPIRE, m = new Mason(), W = 0xb3a993;
    const y = this.tower(m, x, z, steps, 'deco', W, 0xc9bfa8);
    for (const e of [-1, 1]) for (const k of [-0.3, 0, 0.3]) m.coat('metal', 0x8f9aa0).box(x + k * 50, 102, z + e * 17.3, 1, 150, 0.6);
    m.coat('metal', 0xa9b2b4).cyl(x, y, z, 7, 20, 16, 5.4); for (let i = 0; i < 4; i++) m.box(x + sin(i * PI / 2) * 6.4, y, z + cos(i * PI / 2) * 6.4, 2.4, 22, 2.4, { top: 0.5 });
    m.coat('lamp', 0xffe0b0).cyl(x, y + 20, z, 5, 3, 16).coat('metal', 0xa9b2b4).dome(x, y + 23, z, 5, 6, 16).cyl(x, y + 28, z, 0.8, 20, 7, 0.2).coat('lamp', 0xff5a3a).ball(x, y + 48, z, 0.9, 0.9, 6);
    this.wall(x, z, 6, 0, y, y + 29); this.wall(x, z, 1.2, 0, y + 29, y + 48);
    this.sight('empire', 'THE EMPIRE STATE', m, V(x, 150, z), 50, 20, 58);
  }

  private chrysler(): void {
    const x = 186, z = -307, m = new Mason(), W = 0xa7a294;
    const y = this.tower(m, x, z, [[64, 44, 46], [50, 40, 34], [34, 32, 96]], 'deco', W, 0x8d949a);
    for (const e of [-1, 1]) for (const k of [-1, 1]) m.coat('metal', 0xc3ccd0).bar([x + e * 17, y - 8, z + k * 16], [x + e * 22, y - 6, z + k * 21], 0.9, 6, 0.3);
    // The crown: arches within arches, with a light in every one.
    m.coat('metal', 0xc3ccd0);
    for (let i = 0; i < 6; i++) { const q = 1 - i * 0.15; m.coat('metal', i % 2 ? 0xb2bcc2 : 0xd2dadd).box(x, y + i * 7.5, z, 30 * q, 8.2, 28 * q, { top: 0.86 }); for (let f = 0; f < 4; f++) { const a = f * PI / 2, r = (f % 2 ? 15 : 14) * q + 0.2; for (const k of [-0.6, -0.2, 0.2, 0.6]) { const u = k * 15 * q, h = 5 * (1 - Math.abs(k) * 0.6), px = (o: number, v: number): [number, number, number] => [x + sin(a) * r + cos(a) * (u + o), y + i * 7.5 + 1 + v, z + cos(a) * r - sin(a) * (u + o)]; m.coat('lamp', 0xffe3ae).quad(px(-1.3 * q, 0), px(1.3 * q, 0), px(0, h), px(0, h)); } } }
    m.coat('metal', 0xd2dadd).box(x, y + 45, z, 6, 42, 6, { top: 0.02 });
    this.wall(x, z, 12, 11, y, y + 26); this.wall(x, z, 6, 6, y + 26, y + 48); this.wall(x, z, 1.6, 0, y + 48, y + 86);
    this.sight('chrysler', 'THE CHRYSLER', m, V(x, 120, z), 40, 15, 52);
  }

  private timesSquare(): void {
    const x = -186, z = -307, m = new Mason();
    this.tower(m, x, z + 20, [[20, 16, 62], [14, 12, 12]], 'deco', 0xa59b84);
    for (const [px, pz, w, h, d] of [[-26, -14, 18, 34, 46], [26, -14, 18, 40, 46], [-26, 24, 18, 26, 20], [26, 26, 18, 30, 18]] as const) this.tower(m, x + px, z + pz, [[w, d, h]], 'brick', 0x6f5a48, 0x8d8068);
    // Signs on everything.
    const C = [0xff5a3a, 0xffc23a, 0x4fd0c8, 0xf4f0e0, 0x7ee06a, 0xff8a30];
    for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const pz = z - 32 + i * 9, y = 8 + (i * 7) % 17; m.coat('lamp', C[(i + (e > 0 ? 2 : 0)) % 6]).box(x + e * 16.6, y, pz, 0.7, 5 + (i * 3) % 7, 7); m.coat('lamp', C[(i * 2 + 1) % 6]).box(x + e * 16.4, y - 3, pz, 0.5, 1.6, 6); }
    for (let i = 0; i < 5; i++) m.coat('lamp', C[i]).box(x, 12 + i * 9, z + 28.4, 15, 5, 0.6).box(x, 12 + i * 9, z + 11.6, 15, 4, 0.6);
    m.coat('lamp', 0xffe9b0).ball(x, 78, z + 20, 1.8, 1.8, 8).coat('iron', 0x444444).cyl(x, 74, z + 20, 0.3, 14, 4);
    this.sight('times', 'TIMES SQUARE', m, V(x, 34, z), 46, 9, 56);
  }

  private rockefeller(): void {
    const x = -62, z = -551, m = new Mason(), W = 0xaaa08a;
    this.tower(m, x, z, [[92, 40, 20], [70, 24, 96], [58, 21, 46], [44, 18, 34]], 'deco', W, 0xbdb39c);
    for (const e of [-1, 1]) this.tower(m, x + e * 40, z + 58, [[20, 40, 26]], 'deco', W);
    m.coat('street', 0x77705f).box(x, 0, z + 56, 54, 0.5, 44).coat('lamp', 0x9fd6ff).box(x, 0.4, z + 50, 24, 0.3, 16).coat('glow', 0xe8b040).ball(x, 3.4, z + 40, 1.8, 2.2, 7).coat('leaf', 0x254a2c).cyl(x, 0.5, z + 36, 5, 19, 10, 0.1);
    this.sight('rockefeller', 'ROCKEFELLER CENTER', m, V(x, 80, z), 52, 10, 74);
  }

  private grandCentral(): void {
    const x = 62, z = -429, m = new Mason(), W = 0xa69a80;
    m.coat('stone', W).box(x, 0, z, 92, 26, 44, { bare: true }).coat('lead', COPPER).gable(x, 26, z, 92, 9, 44, ['plain', W]).coat('plain', W).box(x, 25, z, 94, 1.6, 46);
    for (const k of [-1, 0, 1]) m.coat('lamp', 0xffd08a).box(x + k * 22, 6, z + 22.2, 11, 15, 0.5); for (const k of [-34, -11, 11, 34]) m.coat('plain', 0xb8ac92).cyl(x + k, 4, z + 23.4, 1.5, 19, 9);
    m.coat('dial', 0xffffff).quad([x - 3.4, 28, z + 23.4], [x + 3.4, 28, z + 23.4], [x + 3.4, 34.8, z + 23.4], [x - 3.4, 34.8, z + 23.4], [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]]).coat('plain', W).ball(x - 6, 30, z + 23, 2.4, 3, 7).ball(x + 6, 30, z + 23, 2.4, 3, 7);
    this.wall(x, z, 46, 22, 0, 34);
    this.sight('grand', 'GRAND CENTRAL', m, V(x, 18, z), 50, 7, 54);
  }

  private bridges(): void {
    const m = new Mason(), n = new Mason();
    this.suspension(m, { x: EAST, z: 560, ry: 0, main: 200, side: 110, deck: 24, top: 66, wide: 20, iron: 0x6b5a48, stone: 0x8d7f6a });
    for (const e of [-1, 1]) this.keep.push({ x: EAST + e * 170, z: 560, r: 62 });
    this.sight('brooklyn', 'BROOKLYN BRIDGE', m, V(EAST, 34, 560), 130, 12, 0);
    this.suspension(n, { x: HUDSON, z: -1310, ry: 0, main: 400, side: 110, deck: 40, top: 122, wide: 24, iron: 0x8a9498 });
    for (const e of [-1, 1]) this.keep.push({ x: HUDSON + e * 255, z: -1310, r: 60 });
    this.stand(n);
    const q = new Mason(); // two more over the East River, plainer
    this.suspension(q, { x: EAST + 4, z: 330, ry: 0, main: 210, side: 110, deck: 26, top: 72, wide: 20, iron: 0x3f5f78 });
    this.suspension(q, { x: EAST + 4, z: -560, ry: 0, main: 210, side: 110, deck: 28, top: 70, wide: 20, iron: 0x6a6252 });
    for (const z of [330, -560]) for (const e of [-1, 1]) this.keep.push({ x: EAST + e * 172, z, r: 46 });
    this.stand(q);
  }

  /** Piers along the Hudson, gasworks and power stations over the rivers. */
  private works_(): void {
    const m = new Mason();
    for (let z = 480; z > -760; z -= 62) { const x = left(z) - 42; m.coat('wood', 0x4a3c2e).box(x, -4, z, 92, 5, 22).coat('plain', z % 124 ? 0x4b5a50 : 0x6b4438).box(x, 1, z, 84, 9, 18).coat('slate', 0x3a3d3e).gable(x, 10, z, 84, 3.6, 18, ['plain', 0x5a5248]); this.wall(x, z, 46, 11, -4, 13); }
    for (const [x, z, h] of [[720, 60, 74], [736, 60, 74], [752, 60, 74], [768, 60, 74], [-850, 380, 58], [-880, 400, 52], [790, -820, 60], [-860, -300, 56], [860, 760, 50]] as const) this.chimney(m, x, z, h);
    m.coat('brick', 0x6a4636).box(744, 0, 86, 84, 30, 34); this.wall(744, 86, 42, 17, 0, 30); this.keep.push({ x: 744, z: 80, r: 54 });
    this.stand(m);
    for (const [x, z, r, h] of [[760, 230, 24, 44], [824, 250, 22, 40], [800, 190, 18, 34], [-860, 620, 24, 42], [-920, 640, 20, 36], [330, -660, 20, 36], [780, -430, 24, 44]] as const) this.gasholder(x, z, r, h);
  }
}

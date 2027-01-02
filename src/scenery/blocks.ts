import type { Kind } from './city';
import { Mason, type Wall } from './mason';

/** The blocks that the American cities are built of. Each is drawn round its middle, its long side along x. */

const ROOF = 0x3a3834;
type Look = readonly [Wall, number];
const yard = (m: Mason, w: number, d: number, color = 0x6a675f): void => { m.coat('street', color).box(0, 0, 0, w + 5, 0.35, d + 5); };
/** Foundations, for where the ground is not level. */
const foot = (m: Mason, w: number, d: number, deep: number): void => { if (deep) m.coat('stone', 0x6d6659).box(0, -deep, 0, w, deep, d, { bare: true }); };
const tank = (m: Mason, x: number, y: number, z: number): void => { m.coat('iron', 0x2c2a28); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.bar([x + a * 1.3, y, z + b * 1.3], [x + a * 1.1, y + 3.4, z + b * 1.1], 0.16, 3); m.coat('wood', 0x6b4c34).cyl(x, y + 3.3, z, 1.9, 3.8, 9).coat('slate', 0x3c3630).cyl(x, y + 7.1, z, 2.2, 1.7, 9, 0.05); };
/** The edge of a roof, with the roof inside it. */
const lid = (m: Mason, x: number, y: number, z: number, w: number, d: number, trim: number, roof = ROOF): void => { m.coat('plain', trim).box(x, y - 1, z, w + 1.2, 1.5, d + 1.2).coat('street', roof).box(x, y + 0.5, z, w - 0.8, 0.12, d - 0.8); };

/** Houses in two rows, back to back, with gardens between: with stoops, or with bays and pointed roofs. */
export const rows = (w: number, d: number, h: number, look: Look, o: { gable?: number; roof?: number; stoop?: number; bays?: boolean; deep?: number; tints?: readonly number[]; trim?: number; garden?: boolean } = {}): Kind => {
  const a = Math.min(12, d * 0.3), z0 = d / 2 - a / 2 - 1;
  return {
    h: h + (o.gable ?? 1), tints: o.tints, walls: [[0, z0, w / 2, a / 2, h + (o.gable ?? 1) * 0.7], [0, -z0, w / 2, a / 2, h + (o.gable ?? 1) * 0.7]],
    make: (plain) => {
      const m = new Mason(); yard(m, w, d); foot(m, w, d, o.deep ?? 0);
      for (const e of [-1, 1]) {
        m.coat(...look).box(0, 0, e * z0, w, h, a, { bare: true });
        if (o.gable) { const n = plain ? 1 : Math.round(w / 9); if (n === 1) m.coat('slate', o.roof ?? 0x3b3a3c).gable(0, h, e * z0, w, o.gable, a, look as [Wall, number]); else for (let i = 0; i < n; i++) m.coat('slate', o.roof ?? 0x3b3a3c).gable((i + 0.5) * (w / n) - w / 2, h, e * z0, a, o.gable, w / n - 0.3, look as [Wall, number], Math.PI / 2); }
        else lid(m, 0, h + 0.6, e * z0, w, a, o.trim ?? 0x4e4138, o.roof);
        if (plain) continue;
        const step = 8.6; for (let x = -w / 2 + step / 2; x < w / 2 - 1; x += step) {
          if (o.stoop) m.coat('plain', o.stoop).box(x - 2, 0, e * (z0 + a / 2 + 1), 2, 1.5, 2.2).box(x - 2, 0, e * (z0 + a / 2 + 2.2), 2, 0.8, 1);
          if (o.bays) m.coat(...look).box(x + 1.4, 0.8, e * (z0 + a / 2 + 0.5), 3.4, h - 1.2, 1.6, { bare: true }).coat('plain', 0xe8e2d4).box(x + 1.4, h - 0.5, e * (z0 + a / 2 + 0.5), 3.8, 0.7, 2);
          if (!o.gable) m.coat('plain', 0x5d3d30).box(x + 3.6, h, e * z0, 1, 2.6, 1.6);
        }
      }
      if (o.garden !== false) m.coat('garden', 0xffffff).quad([-w / 2, 0.42, z0 - a / 2], [w / 2, 0.42, z0 - a / 2], [w / 2, 0.42, -z0 + a / 2], [-w / 2, 0.42, -z0 + a / 2], [[0, -9], [w, -9], [w, 9], [0, 9]]);
      return m.geometry();
    },
  };
};

/** One building round a yard, or all of it: tenements, lofts, offices, hotels. */
export const block = (w: number, d: number, h: number, look: Look, o: { trim?: number; roof?: number; tanks?: number; open?: boolean; deep?: number; tints?: readonly number[]; shops?: number; tiles?: number; vary?: readonly [number, number] } = {}): Kind => ({
  h: h + 2, tints: o.tints, vary: o.vary, walls: [[0, 0, w / 2, d / 2, h + 1.5]],
  make: (plain) => {
    const m = new Mason(), t = 11; yard(m, w, d); foot(m, w, d, o.deep ?? 0);
    if (o.open) {
      for (const e of [-1, 1]) { m.coat(...look).box(0, 0, e * (d / 2 - t / 2), w, h, t, { bare: true }); lid(m, 0, h, e * (d / 2 - t / 2), w, t, o.trim ?? look[1], o.roof); m.coat(...look).box(e * (w / 2 - t / 2), 0, 0, t, h, d - t * 2, { bare: true }); lid(m, e * (w / 2 - t / 2), h, 0, t, d - t * 2, o.trim ?? look[1], o.roof); }
    } else { m.coat(...look).box(0, 0, 0, w, h, d, { bare: true }); lid(m, 0, h, 0, w, d, o.trim ?? look[1], o.roof); }
    if (o.tiles) for (const e of [-1, 1]) m.coat('slate', o.tiles).box(0, h, e * (d / 2 - t / 2), w + 1, 2.4, t + 1, { top: 0.78 });
    if (plain) return m.geometry();
    m.coat('plain', o.trim ?? look[1]).box(0, 4.3, 0, w + 0.9, 0.6, d + 0.9);
    if (o.shops) for (let x = -w / 2 + 6; x < w / 2 - 3; x += 12) for (const e of [-1, 1]) m.coat('lamp', o.shops).box(x, 1, e * (d / 2 + 0.1), 7, 2.4, 0.3);
    for (let i = 0; i < (o.tanks ?? 0); i++) tank(m, (i / Math.max(1, (o.tanks ?? 1) - 1) - 0.5) * w * 0.7, h + 0.6, (i % 2 ? 1 : -1) * (d / 2 - t / 2));
    for (const x of [-0.31, 0.12]) m.coat('plain', 0x5b554c).box(x * w, h, (x < 0 ? 1 : -1) * (d / 2 - t / 2), 5, 3.4, 4);
    return m.geometry();
  },
});

/** A tall one that goes back in steps, on a wide foot: each step as [width, depth, height]. */
export const spire = (w: number, d: number, foot0: number, steps: readonly (readonly [number, number, number])[], look: Look, o: { trim?: number; cap?: 'tank' | 'pyramid' | 'mast' | 'lamp'; capColor?: number; side?: number; tints?: readonly number[] } = {}): Kind => {
  const all = foot0 + steps.reduce((n, s) => n + s[2], 0), x = o.side ?? 0; let y = foot0;
  return {
    h: all, tints: o.tints, vary: [0.82, 0.36], walls: [[0, 0, w / 2, d / 2, foot0 + 1], ...steps.map(([a, b, h]) => { y += h; return [x, 0, a / 2, b / 2, y + 1] as const; })],
    make: (plain) => {
      const m = new Mason(); let y = foot0; yard(m, w, d); m.coat(...look).box(0, 0, 0, w, foot0, d, { bare: true }); lid(m, 0, foot0, 0, w, d, o.trim ?? look[1]);
      for (const [a, b, h] of steps) { m.coat(...look).box(x, y, 0, a, h, b, { bare: true }); lid(m, x, y + h, 0, a, b, o.trim ?? look[1]); y += h; }
      const [a, b] = steps[steps.length - 1];
      if (o.cap === 'pyramid') m.coat('lead', o.capColor ?? 0x5f8a7a).box(x, y, 0, a * 0.96, a * 0.9, b * 0.96, { top: 0.05 }).coat('glow', 0xffc46a).ball(x, y + a * 0.94, 0, 0.9, 1, 6);
      else if (o.cap === 'mast') m.coat('metal', 0x9aa0a0).cyl(x, y, 0, 1.4, 16, 8, 0.3).coat('lamp', 0xff5a3a).ball(x, y + 16.4, 0, 0.7, 0.7, 6);
      else if (o.cap === 'lamp') m.coat('plain', 0x8d8472).cyl(x, y, 0, a * 0.3, 6, 10).coat('lamp', 0xffd9a0).cyl(x, y + 6, 0, a * 0.22, 3, 10).coat('lead', 0x6d7f80).dome(x, y + 9, 0, a * 0.24, 3, 10);
      else if (!plain) { tank(m, x - a * 0.2, y + 0.6, b * 0.14); tank(m, x + a * 0.24, y + 0.6, -b * 0.16); }
      if (!plain) for (let q = -w / 2 + 6; q < w / 2 - 3; q += 12) for (const e of [-1, 1]) m.coat('lamp', 0xffc98a).box(q, 1, e * (d / 2 + 0.1), 7, 2.6, 0.3);
      return m.geometry();
    },
  };
};

/** Sheds and warehouses, with saw-tooth roofs. */
export const works = (w: number, d: number, h: number, look: Look, roof = 0x3c4144): Kind => ({
  h: h + 5, walls: [[0, 0, w / 2 - 2, d / 2 - 2, h + 3]],
  make: (plain) => { const m = new Mason(), n = plain ? 2 : 5; yard(m, w, d, 0x5b5852); m.coat(...look).box(0, 0, 0, w - 4, h, d - 4, { bare: true }); for (let i = 0; i < n; i++) m.coat('slate', roof).gable(0, h, ((i + 0.5) / n - 0.5) * (d - 4), w - 4, 4.4, (d - 4) / n, look as [Wall, number]); if (!plain) for (const x of [-0.3, 0, 0.3]) m.coat('iron', 0x343b3e).box(x * w, 1, d / 2 - 1.9, 6, 5, 0.5).box(x * w, 1, -d / 2 + 1.9, 6, 5, 0.5); return m.geometry(); },
});

/** A church with one steeple, in some trees. */
export const church = (w: number, d: number, wall: number, spireColor: number, deep = 0): Kind => ({
  h: 34, walls: [[6, 0, 20, 8.5, 17], [-20, 0, 5.5, 5.5, 44]],
  make: (plain) => { const m = new Mason(); foot(m, w, d, deep); m.coat('grass', 0x33451f).box(0, 0, 0, w + 4, 0.5, d + 4); m.coat('gothic', wall).box(6, 0, 0, 40, 12, 17, { bare: true }).coat('slate', 0x39393b).gable(6, 12, 0, 40, 8, 17, ['gothic', wall]).coat('gothic', wall).box(-20, 0, 0, 11, 26, 11, { bare: true }).coat('plain', 0xcfc8b6).box(-20, 26, 0, 12, 1.2, 12).coat('slate', spireColor).cyl(-20, 27, 0, 5.6, 22, 8, 0.05); if (!plain) for (const [x, z] of [[-w * 0.4, d * 0.3], [w * 0.4, -d * 0.3], [w * 0.36, d * 0.33]]) m.coat('leaf', 0x35491f).ball(x, 3, z, 4.4, 5, 7).coat('wood', 0x3b2d20).cyl(x, 0, z, 0.4, 4, 5); return m.geometry(); },
});

/** What stands in the corners that are left over. */
export const corner = (looks: readonly number[], look: Wall = 'brick', deep = 0, flat = false): Kind => ({
  h: 12, walls: [[0, 0, 16, 16, 11]],
  make: (plain) => { const m = new Mason(); m.coat('street', 0x6a675f).box(0, 0, 0, 36, 0.3, 36); foot(m, 34, 34, deep); ([[-9, 8, 15, 15, 9, 4], [9, 10, 14, 11, 12, 3.4], [8, -9, 16, 14, 8, 4.6], [-9, -10, 13, 9, 10, 3.2]] as const).forEach(([x, z, a, b, h, rise], i) => { const c = looks[i % looks.length]; m.coat(look, c).box(x, 0, z, a, h, b, { bare: true }); if (flat) lid(m, x, h, z, a, b, c, 0x8a7460); else m.coat('slate', 0x38393c).gable(x, h, z, a, rise, b, [look, c]); if (!plain && !flat) m.coat('plain', 0x5d3d30).box(x + a * 0.3, h + rise * 0.3, z + 1.5, 1.5, rise, 1.3); }); return m.geometry(); },
});

/** A car, a cab or a lorry, for streets that want some. */
export const car = (body: number, roof: number): Mason => new Mason().coat('plain', body).box(0, 0.5, 0, 1.9, 0.9, 4.6).coat('plain', roof).box(0, 1.4, 0.3, 1.7, 0.8, 2.5, { top: 0.84 }).coat('lamp', 0xffe2a8).box(-0.6, 0.8, -2.35, 0.4, 0.35, 0.1).box(0.6, 0.8, -2.35, 0.4, 0.35, 0.1).coat('lamp', 0xc23a28).box(-0.7, 0.8, 2.35, 0.3, 0.3, 0.1).box(0.7, 0.8, 2.35, 0.3, 0.3, 0.1);

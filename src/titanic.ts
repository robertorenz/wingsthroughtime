import * as THREE from 'three';
import { Inside, finishGate, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { Aboard, ship, title } from './scenery/aboard';
import { GATE, FORE, Liner, SINKS } from './scenery/liner';
import type { Step } from './scenery/route';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Giant Titanic: in through a cargo hatch, through her rooms while she goes down, and out of a funnel. */

const { lerp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
/** How far one may stray from the way out at sea, and how near it is brought back. */
const STRAY = 210, BACK = 120;

export class Titanic extends Inside<Liner, Aboard> {
  protected readonly sign = '🛟';
  protected readonly mends = ['smoke', 'engine'];
  readonly sight = 4200;
  protected readonly storey = 55;
  private time = 0;
  private nextSpray = 0; private nextSteam = 0; private nextRocket = 4;
  private rocket: { at: V3; v: V3; t: number } | null = null;
  private flicker = 0; private nextFlicker = 9;
  private lost3 = false;

  constructor(world: World, seed: string) {
    const rock = new Liner();
    super(world, rock, new Aboard(rock, seeded(seed)));
    this.lid = 640;
    ship.uPower.value = 1;
    // The gate stands on the last deck, between two flagstaffs.
    const gate = finishGate(24), turn = new THREE.Matrix4().makeTranslation(0, FORE, -GATE);
    gate.matrixAutoUpdate = false;
    gate.matrix.multiplyMatrices(rock.tilt, turn);
    this.scene.root.add(gate);
    rock.stir(0, 0, world.at);
  }

  protected title(zone: string): string { return title(zone); }
  protected warn(zone: string): string | undefined { return { road: '⚠ SCOTLAND ROAD: THE DOORS ARE COMING DOWN, STAY LOW', shaft: '⚠ THE LIFT SHAFT: ROUND AND DOWN', funnel: '⚠ THE LIGHTS ARE GOING: UP THE FUNNEL!' }[zone]; }
  protected fork(way: string): string { return way === 'below' ? 'FORK! LEFT: THE SWIMMING BATH · RIGHT: THE PROMENADE DECK' : 'FORK! LEFT: THE DINING SALOON · RIGHT: THE GALLEY, MORE LIFEBELTS'; }
  gauge(): { label: string; share: number; value: string } {
    const k = 0.55 + 0.45 * (this.rock.sea / SINKS);
    return { label: 'SUNK', share: k, value: `${Math.round(k * 100)}%` };
  }

  /** Over the open sea there is nothing to keep one near the ship. */
  protected astray(p: V3): boolean {
    const s = this.step, d = s.at.distanceTo(p);
    if (s.zone !== 'sea' && s.zone !== 'out') return (this.lost3 = false);
    if (!this.lost3 && d > STRAY) { this.lost3 = true; this.world.say('⟲ THE SHIP IS THE OTHER WAY'); } else if (d < BACK) this.lost3 = false;
    return this.lost3;
  }

  /** It skims over the water, inside as well as out. */
  protected water(p: V3): void {
    const w = this.world, level = this.rock.waterAt(p);
    if (p.y >= level + 2.2 || p.y < level - 40) return;
    p.y = level + 2.2;
    this.pitch = Math.max(this.pitch, 0.02);
    if (w.now() < this.nextSpray) return;
    this.nextSpray = w.now() + 45;
    w.puff(p.clone().addScaledVector(this.fwd, -3).setY(level + 0.5), 0x9fc4c4, 1.8, 0.6, V(0, 5, 0));
  }

  protected stir(dt: number, p: V3): void {
    const { world: w, rock } = this;
    this.time += dt;
    rock.stir(this.time, dt, p);
    // The lights hold on for as long as they can.
    this.nextFlicker -= dt;
    if (this.nextFlicker < 0) { this.flicker = 0.5; this.nextFlicker = (this.step.zone === 'engine' || this.step.zone === 'boilers' ? 3 : 9) + Math.random() * 6; }
    this.flicker = Math.max(0, this.flicker - dt);
    const burns = this.step.zone === 'funnel' ? 0.3 : this.step.zone === 'out' ? 0.55 : this.step.zone === 'engine' ? 0.85 : 1;
    ship.uPower.value = damp(ship.uPower.value, burns * (this.flicker > 0 && Math.sin(this.flicker * 52) > 0 ? 0.35 : 1), 22, dt);
    if (w.now() > this.nextSteam) {
      this.nextSteam = w.now() + 55;
      const near = rock.vents.map((v) => ({ v, at: v.at.clone().applyMatrix4(rock.tilt) })).filter((e) => { const d = e.at.clone().sub(p); return d.length() < 190 && d.dot(this.fwd) > -12; });
      for (const { v, at } of near.slice(0, 3)) w.puff(at, 0xc9ccc8, 2.1, 0.9, v.dir.clone().multiplyScalar(1.1 + Math.random() * 0.5));
    }
    this.distress(dt, p);
  }

  /** White rockets, as they were sent up that night. */
  private distress(dt: number, p: V3): void {
    const w = this.world, r = this.rocket;
    if (this.open < 0.5) { this.rocket = null; return; }
    if (!r) {
      this.nextRocket -= dt;
      if (this.nextRocket > 0) return;
      this.nextRocket = 3.5;
      const at = p.clone().addScaledVector(this.fwd, 330).add(V((Math.random() - 0.5) * 260, -60, 0));
      this.rocket = { at, v: V(0, 120, 0), t: 0 };
      return;
    }
    r.t += dt;
    r.v.y -= 42 * dt;
    r.at.addScaledVector(r.v, dt);
    w.puff(r.at.clone(), 0xffe2b0, 1.5, 0.5);
    if (r.t < 1.9) return;
    for (let i = 0; i < 34; i++) { const a = i * 2.4, y = 1 - (i / 33) * 2, k = Math.sqrt(1 - y * y); w.puff(r.at.clone(), i % 3 ? 0xffffff : 0xfff0c0, 3, 1.5, V(Math.cos(a) * k, y, Math.sin(a) * k).multiplyScalar(46)); }
    this.rocket = null;
  }

  protected air(dt: number, p: V3): void {
    const q = this.rock.local(p, V()), out = this.rock.hull(q.x, q.y, q.z) > -1, s = -q.z;
    // Under the hatch and near the top of the funnel the sky looks in.
    const k = out ? 1 : this.step.zone === 'funnel' ? smoothstep(q.y, 300, 500) * 0.7 : this.step.zone === 'hold' ? 0.4 * (1 - smoothstep(Math.abs(s - 560), 60, 190)) : 0;
    this.open = damp(this.open, k, 4, dt);
    ship.uOpen.value = this.open;
    ship.uAir.value.setHex(0x120e0b).lerp(C.setHex(0x0b1624), this.open);
    ship.uThick.value = lerp(0.0021, 0.00052, this.open);
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.75), g = this.glow, mix = (a: number, b: number, t: number): number => C.setHex(a).lerp(C2.setHex(b), t).getHex();
    return {
      top: 0x050b16, mid: 0x0a1526, hor: 0x16273a, haze: mix(0x120e0b, 0x0b1624, k), near: lerp(60, 300, k), far: lerp(560, 2600, k),
      sun: 0.35 * k, sunColor: 0xbfd0e8, hemi: 1, above: C.setRGB(0.36 + g.r * 0.5, 0.35 + g.g * 0.5, 0.35 + g.b * 0.5).getHex(), below: C.setRGB(0.15 + g.r * 0.35, 0.14 + g.g * 0.35, 0.13 + g.b * 0.35).getHex(),
      night: 1, rain: 0, glow: 0, clouds: false, clear: true,
    };
  }

  /** The deck plan: the rooms at this height, and the way through them. */
  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: Step) => boolean): void {
    const p = this.world.at, { rock } = this, q = rock.local(p, V()), now = this.step.q;
    const path = (corners: [number, number, number][]): void => { c.beginPath(); for (const [x, h, s] of corners) { rock.world(x, h, s, T); c.lineTo((T.x - p.x) * k, (T.z - p.z) * k); } c.closePath(); };
    const here = rock.rooms.filter((r) => r.y0 - 14 < q.y && r.y1 + 14 > q.y && Math.abs((r.s0 + r.s1) / 2 + q.z) < 520);
    for (const edge of [true, false]) for (const r of here) {
      const h = (r.y0 + r.y1) / 2;
      path([[r.x0, h, r.s0], [r.x1, h, r.s0], [r.x1, h, r.s1], [r.x0, h, r.s1]]);
      if (edge) { c.strokeStyle = '#7fa8c9'; c.lineWidth = 7; c.stroke(); } else { c.fillStyle = '#2c3f51'; c.fill(); }
    }
    c.lineWidth = 6;
    for (const w of rock.ways) for (let i = w.from + 1; i <= w.to; i++) {
      const a = rock.steps[i - 1], b = rock.steps[i];
      if (!near(b) || b.q < now - 20 || b.q > now + 420) continue;
      c.strokeStyle = Math.abs(b.at.y - p.y) > 60 ? '#4a667d' : '#a9c6dd';
      c.beginPath();
      c.moveTo((a.safe.x - p.x) * k, (a.safe.z - p.z) * k);
      c.lineTo((b.safe.x - p.x) * k, (b.safe.z - p.z) * k);
      c.stroke();
    }
  }
}

const C = new THREE.Color(), C2 = new THREE.Color(), T = V();

/** The level as one of the strange ones. */
export const titanic = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'belts', (w) => new Titanic(w, 'the giant titanic'));

import * as THREE from 'three';
import { Inside, finishGate, floorPlan, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { Aboard, title } from './scenery/aboard';
import { GATE, FORE, Liner, SINKS } from './scenery/liner';
import type { Step } from './scenery/route';
import { indoor } from './scenery/surfaces';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Giant Titanic: in through a cargo hatch, through her rooms while she goes down, and out of a funnel. */

const { lerp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

export class Titanic extends Inside<Liner, Aboard> {
  protected readonly sign = '🛟';
  protected readonly mends = ['smoke', 'engine'];
  readonly sight = 4200;
  protected readonly storey = 55;
  private time = 0;
  private nextSpray = 0; private nextSteam = 0; private nextRocket = 4;
  private rocket: { at: V3; v: V3; t: number } | null = null;
  private flicker = 0; private nextFlicker = 9;

  constructor(world: World, seed: string) {
    const rock = new Liner();
    super(world, rock, new Aboard(rock, seeded(seed)));
    this.lid = 640;
    indoor.uPower.value = 1;
    indoor.uRoom.value.setRGB(0.05, 0.043, 0.038);
    indoor.uSky.value.setRGB(0.05, 0.075, 0.12);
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
    const zone = this.step.zone;
    return (zone === 'sea' || zone === 'out') && this.bring(p, p.z > 100 || zone === 'out' ? 210 : 150, zone === 'out' ? null : V(p.x * 0.9, 170, Math.max(300, p.z)), '⟲ THE SHIP IS THE OTHER WAY');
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
    indoor.uPower.value = damp(indoor.uPower.value, burns * (this.flicker > 0 && Math.sin(this.flicker * 52) > 0 ? 0.35 : 1), 22, dt);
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
    indoor.uOpen.value = this.open;
    indoor.uAir.value.setHex(0x120e0b).lerp(C.setHex(0x0b1624), this.open);
    indoor.uThick.value = lerp(0.0021, 0.00052, this.open);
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
  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: Step) => boolean): void { floorPlan(c, k, near, this.rock, this.world.at, this.step.q); }
}

const C = new THREE.Color(), C2 = new THREE.Color();

/** The level as one of the strange ones. */
export const titanic = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'belts', (w) => new Titanic(w, 'the giant titanic'));

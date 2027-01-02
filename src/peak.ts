import * as THREE from 'three';
import { Inside, finishGate, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { Frost } from './scenery/frost';
import { Mountain, SEA_Z, ZONES, type Zone } from './scenery/summit';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The White Mountain: from the summit through the ice and down the long slope to the frozen sea, with the snow coming after. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { damp, lerp, smoothstep } = THREE.MathUtils;
const C = new THREE.Color(), C2 = new THREE.Color();
/** Higher than this over the snow the gauge is full. */
const HIGH = 120;

export class Skiing extends Inside<Mountain, Frost> {
  protected readonly sign = '🏮';
  protected readonly mends = ['glacier', 'snout'];
  protected readonly bright = true;
  readonly sight = 5600;
  readonly shade = 260;
  private high = 20;
  /** 1 in daylight, and already on the way out of a cave. */
  private light = 1;
  private nextSpray = 0; private nextRoar = 4000; private nextHit = 0; private toldBear = false;

  constructor(world: World, seed: string, luck: () => number = Math.random) {
    const land = new Mountain(luck);
    super(world, land, new Frost(land, seeded(seed)));
    const gate = finishGate(30), at = this.scene.gate;
    gate.position.set(at.x, at.level - 9, at.z);
    gate.updateMatrix();
    this.scene.root.add(gate);
  }

  protected title(zone: string): string { return ZONES[zone as Zone].name; }
  protected warn(zone: string): string | undefined { return { summit: '🏮 THE WHITE MOUNTAIN: DOWN TO THE FROZEN SEA', couloir: '⚠ THE COULOIR: NOSE DOWN OVER THE EDGE', rift: '⚠ THE GREAT CREVASSE: UNDER THE SNOW BRIDGES', blue: '🧊 THE BLUE CAVE: WATCH FOR ICICLES', slope: '⚠ THE LONG SLOPE: SNOWBALLS!', seracs: '⚠ THE ICE FALL: TOWERS COME DOWN', palace: '🧊 THE ICE PALACE', fjord: '🐻‍❄️ THE FROZEN SEA' }[zone]; }
  protected fork(way: string): string { return way === 'top' ? 'FORK! LEFT: THE BLUE CAVE, MORE LANTERNS · RIGHT: THE CREVASSES' : 'FORK! LEFT: THE ICE FALL, MORE LANTERNS · RIGHT: THE FOREST'; }
  gauge(): { label: string; share: number; value: string } {
    const back = this.rock.behind(this.world.at, this.step);
    if (back !== null) return { label: 'SLIDE', share: THREE.MathUtils.clamp(1 - back / 200, 0, 1), value: `${Math.max(0, Math.round(back))}\u00a0m` };
    return { label: 'HEIGHT', share: Math.min(1, this.high / HIGH), value: `${Math.round(this.high)}\u00a0m` };
  }

  /** One may cut a corner, but not leave the mountain. */
  protected astray(p: V3): boolean {
    const { rock } = this, s = this.step, way = rock.ways[s.way], on = rock.steps[Math.min(way.to, s.i + 5)], top = rock.ground(p.x, p.z), ice = rock.ground(on.at.x, on.at.z);
    // Over a cave it goes on above the ice, to the next place where one can go down.
    let to = on;
    if (rock.deep(on.at.x, on.at.z) && p.y > ice - 12) while (to.i < way.to && rock.deep(to.at.x, to.at.z)) to = rock.steps[to.i + 1];
    const c = rock.spot(to.at.x, to.at.z), rim = Math.max(c.rim, rock.ground(to.at.x, to.at.z), this.home_(p, to.at));
    return this.bring(p, rock.deep(s.at.x, s.at.z) ? 110 : 170, p.y > top - 4 ? V(to.at.x, rim + 46, to.at.z) : null, '⟲ STAY WITH THE LANTERNS');
  }
  /** The highest ground between here and there. */
  private home_(p: V3, to: V3): number { let h = -Infinity; for (let i = 1; i < 10; i++) h = Math.max(h, this.rock.ground(lerp(p.x, to.x, i / 10), lerp(p.z, to.z, i / 10))); return h; }

  /** Low over the snow it throws up powder, and over the open water spray. */
  protected water(p: V3): void {
    const w = this.world, sea = p.z < SEA_Z + 30, g = Math.max(this.rock.floor(p.x, p.y, p.z), sea ? 0 : -Infinity);
    this.high = Math.max(0, p.y - g);
    if (sea && p.y < 2.3 && g === 0) { p.y = 2.3; this.pitch = Math.max(this.pitch, 0.02); }
    if (this.high > 9 || w.now() < this.nextSpray || this.open < 0.2) return;
    this.nextSpray = w.now() + 45;
    for (const q of [-1, 1]) this.scene.blow(p.clone().addScaledVector(this.fwd, -4).add(V(Math.cos(this.yaw) * q * 2, 0, -Math.sin(this.yaw) * q * 2)).setY(g + 0.8), V(Math.cos(this.yaw) * q * 7, 5, -Math.sin(this.yaw) * q * 7), 3, 1, 0.35, 2.4);
  }

  protected stir(dt: number, p: V3): void {
    const w = this.world, { rock, scene } = this, burst = (at: V3, n: number, size: number, wide: number, up: number): void => { for (let i = 0; i < n; i++) scene.blow(at.clone().add(V((Math.random() - 0.5) * wide, Math.random() * 3, (Math.random() - 0.5) * wide)), V((Math.random() - 0.5) * 18, up * (0.4 + Math.random()), (Math.random() - 0.5) * 18), size * (0.6 + Math.random() * 0.8), 1.7, 0.6); };
    rock.stirAll(dt, p, this.fwd, this.speed, this.step, (what, at) => {
      if (this.done) return;
      if (what === 'creak') { const ice = this.step.zone === 'seracs'; w.say(ice ? '🧊 THE ICE IS BREAKING!' : '🌲 TIMBER!'); w.sound('screech', 0); burst(at, 8, 6, 8, 5); }
      else if (what === 'loose') { w.sound('screech', 0); burst(at, 5, 4, 5, 2); }
      else if (what === 'ball') { w.sound('boost', 0); burst(at, 9, 8, 9, 7); }
      else if (what === 'slip') { w.say('⚠ AVALANCHE! FLY FAST OR FLY HIGH'); w.sound('roar', 0); if (at !== p) burst(at, 20, 18, 60, 10); }
      else if (what === 'burst') { burst(at, 22, 10, 12, 15); if (at.distanceTo(p) < 160) w.sound('miss', 0); }
      else { burst(at, 16, 9, 12, 14); w.sound('miss', 0); }
    });
    if (this.done) return;
    // Caught up by the avalanche: it shakes one about, and costs a life every so often until one is out of it.
    const back = rock.behind(p, this.step);
    if (back !== null && back < 0) {
      for (let i = 0; i < 2; i++) scene.blow(p.clone().addScaledVector(this.fwd, 12 + Math.random() * 30).add(V((Math.random() - 0.5) * 30, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 30)), this.fwd.clone().multiplyScalar(this.speed), 16, 0.8, 0.5);
      p.y += dt * 7;
      if (w.now() > this.nextHit) { this.nextHit = w.now() + 2600; if (w.hurt()) w.sound('miss', 0); }
    } else this.nextHit = Math.max(this.nextHit, w.now() + 500);
    if (w.now() < this.nextRoar) return;
    let near = 105, bear: { at: V3; pose: string; size: number } | null = null;
    for (const b of rock.bears) { const d = b.at.distanceTo(p); if (d < near && b.size > 0.8 && (b.at.x - p.x) * this.fwd.x + (b.at.z - p.z) * this.fwd.z > 0) { near = d; bear = b; } }
    if (!bear) return;
    this.nextRoar = w.now() + 7000;
    if (bear.pose === 'begs' || bear.pose === 'stands') w.sound('roar', 0);
    if (!this.toldBear) { this.toldBear = true; w.say('🐻‍❄️ POLAR BEARS'); }
  }

  protected air(dt: number, p: V3): void {
    this.open = damp(this.open, 1 - this.rock.under(p.x, p.y, p.z), 3, dt);
    this.scene.open = this.open;
    let n = 0;
    for (; n < 46; n++) { const s = this.rock.steps[this.step.i + n]; if (!s || this.rock.under(s.at.x, s.at.y, s.at.z) <= 0.5) break; }
    this.light = damp(this.light, Math.max(this.open, 1 - n / 46), 3, dt);
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.9), e = smoothstep(this.light, 0, 0.9), g = this.glow;
    return {
      top: 0x1d5ea8, mid: 0x7fb0d8, hor: 0xf0e6d6, haze: C.setHex(0x123a50).lerp(C2.setHex(0xc9d6e2), e).getHex(), near: lerp(60, 340, e), far: lerp(620, 4700, e), sun: 2.7, sunColor: 0xffe3b8, hemi: lerp(1.0, 1.32, k),
      above: C.setRGB(g.r, g.g, g.b).lerp(C2.setHex(0x9fc4ec), k).getHex(), below: C.setRGB(g.r * 0.6, g.g * 0.7, g.b * 0.75).lerp(C2.setHex(0x8ba0b6), k).getHex(), night: 0, rain: 0, glow: 1, clouds: false,
    };
  }

  /** The avalanche is on the map, because one cannot see behind. */
  protected plan(c: CanvasRenderingContext2D, k: number, near: (s: import('./scenery/route').Step) => boolean): void {
    super.plan(c, k, near);
    const { rock } = this, p = this.world.at, a = rock.chase;
    if (a.state !== 'runs') return;
    const w = rock.ways[a.way], q0 = rock.steps[w.from].q;
    c.strokeStyle = '#f4f8fb';
    c.lineWidth = 120 * k;
    c.lineCap = 'butt';
    c.beginPath();
    for (let i = w.from; i <= w.to; i++) { const s = rock.steps[i], d = s.q - q0; if (d > a.s || d < a.s - 260) continue; c.lineTo((s.at.x - p.x) * k, (s.at.z - p.z) * k); }
    c.stroke();
    c.lineCap = 'round';
  }
}

/** The level as one of the strange ones. */
export const peak = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'lanterns', (w) => new Skiing(w, 'the white mountain'));

import * as THREE from 'three';
import { Inside, finishGate, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { CaveScene, cave } from './scenery/cavern';
import { Hollow, LAKE, RIM, STREAM, ZONES, type Zone } from './scenery/hollow';
import { makeCactus } from './scenery/strange';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** The Hollow Mountain: through canyons and caves, in and around the stalactites. */

const { lerp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

export class Cavern extends Inside<Hollow, CaveScene> {
  protected readonly sign = '🔶';
  protected readonly mends = ['crystal', 'gorge'];
  private sun = 1; private near = 1;
  private nextSpray = 0;

  constructor(world: World, seed: string) {
    const rock = new Hollow();
    super(world, rock, new CaveScene(rock, seeded(seed)));
    this.lid = RIM - 16;
    furnish(this, seeded('cactus'));
  }

  protected title(zone: string): string { return ZONES[zone as Zone].name; }
  protected warn(zone: string): string | undefined { return { plunge: '⚠ THE PLUNGE: STRAIGHT DOWN', loose: '⚠ THE LOOSE ROOF: IT COMES DOWN' }[zone]; }
  protected fork(way: string): string { return way === 'mouth' ? 'FORK! LEFT: THE NARROWS, MORE GOLD · RIGHT: THE LONG GALLERY' : 'FORK! UP: THE CHIMNEY · LEFT AND LOW: THE FLOODED PASSAGE'; }
  gauge(): { label: string; share: number; value: string } {
    const deep = Math.max(0, RIM - this.world.at.y); // below the country above
    return { label: 'DEEP', share: deep / (RIM - LAKE), value: String(Math.round(deep)) };
  }

  protected air(dt: number, p: V3): void {
    const { rock } = this, k = rock.sky(p.x, p.y, p.z);
    this.open = damp(this.open, k, 3, dt);
    this.sun = damp(this.sun, k > 0.1 ? k * rock.sunny(p.x, p.y, p.z, cave.uSun.value) : 0, 5, dt);
    this.near = damp(this.near, 1 - smoothstep(rock.outside(p.x, p.y, p.z), 60, 330), 2, dt);
  }

  /** It skims over water, and flies through a waterfall with no more than a wet tail. */
  protected water(p: V3): void {
    const w = this.world, zone = this.step.zone, level = p.y < LAKE + 20 ? LAKE : zone === 'gorge' ? STREAM : -Infinity;
    if (p.y < level + 2.2) {
      p.y = level + 2.2;
      this.pitch = Math.max(this.pitch, 0.02);
      if (w.now() > this.nextSpray) {
        this.nextSpray = w.now() + 45;
        w.puff(p.clone().addScaledVector(this.fwd, -3).setY(level + 0.5), 0x9fc4c4, 1.8, 0.6, V(0, 5, 0));
      }
    }
    for (const f of this.scene.falls) {
      const d = p.clone().sub(f.at), along = d.dot(f.on);
      if (Math.abs(along) > 4) { f.wet = f.wet && Math.abs(along) < 30; continue; }
      if (f.wet || Math.hypot(d.x - f.on.x * along, d.z - f.on.z * along) > f.wide) continue;
      f.wet = true;
      w.sound('lift', 0);
      for (let i = 0; i < 16; i++) w.puff(p.clone().addScaledVector(this.fwd, 4 + Math.random() * 14).add(V((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 12)), 0xb4d8d8, 2.2, 0.7, this.fwd.clone().multiplyScalar(this.speed * 0.5).setY(-9));
    }
  }

  /** The stalactites, which are not part of the rock. */
  protected bump(q: V3, r: number, hit: (deep: number, out: V3) => void): void {
    for (const t of this.scene.teeth) {
      if (t.loose?.state === 'gone' || Math.abs(t.x - q.x) > 9 || Math.abs(t.z - q.z) > 9) continue;
      hit(r - 0.2 - this.scene.gap(t, q), V(q.x - t.x, 0, q.z - t.z).normalize());
    }
  }

  /** Some of them only need the sound of an engine. */
  protected stir(dt: number, p: V3): void {
    const w = this.world;
    for (const t of this.scene.teeth) {
      const l = t.loose;
      if (!l || l.state === 'gone') continue;
      const mesh = l.mesh, tip = V(t.x, t.y - t.long, t.z);
      if (l.state === 'hangs') {
        const d = Math.hypot(t.x - p.x, t.z - p.z), toward = (t.x - p.x) * this.fwd.x + (t.z - p.z) * this.fwd.z;
        if (toward > 0 && d < 62 + this.speed * 1.3) { l.state = 'shakes'; l.t = 0; if (Math.random() < 0.4) w.sound('screech', 0); }
      } else if (l.state === 'shakes') {
        l.t += dt;
        mesh.position.set(Math.sin(l.t * 70) * 0.16, 0, Math.cos(l.t * 61) * 0.16);
        if (Math.random() < dt * 14) w.puff(V(t.x + (Math.random() - 0.5) * 4, t.y - 1, t.z + (Math.random() - 0.5) * 4), 0x9a8362, 1.6, 1.1, V(0, -9, 0));
        if (l.t > 0.55) l.state = 'falls';
      } else {
        l.v += 24 * dt;
        t.y -= l.v * dt;
        mesh.position.set(0, t.y - l.y0, 0);
        if (this.rock.at(tip.x, tip.y, tip.z) < 0) continue;
        l.state = 'gone';
        mesh.visible = false;
        for (let i = 0; i < 9; i++) w.puff(tip.clone().add(V((Math.random() - 0.5) * 6, 1 + Math.random() * 7, (Math.random() - 0.5) * 6)), 0x8f7a5c, 3.2, 1.2, V((Math.random() - 0.5) * 12, 6, (Math.random() - 0.5) * 12));
      }
    }
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.75), g = this.glow, out = this.near, mix = (a: number, b: number, t: number): number => C.setHex(a).lerp(C2.setHex(b), t).getHex();
    // From inside, the sky in the mouth of the cave is still the sky, as long as the mouth is near.
    return {
      top: mix(0x070c0f, 0x3f86c8, out), mid: mix(0x070c0f, 0x8fc3e6, out), hor: mix(0x070c0f, 0xe6d2b2, out), haze: mix(0x070c0f, 0xe6d2b2, k), near: lerp(40, 150, k), far: lerp(330, 660, k),
      sun: this.sun * 1.9, sunColor: 0xfff0d6, hemi: lerp(0.95, 1.05, k), above: C.setRGB(0.42 + g.r * 0.5, 0.47 + g.g * 0.5, 0.52 + g.b * 0.5).lerp(C2.setHex(0xcfe4f4), k).getHex(), below: C.setRGB(0.16 + g.r * 0.35, 0.15 + g.g * 0.35, 0.14 + g.b * 0.35).lerp(C2.setHex(0xa06a44), k).getHex(),
      night: 0.8 * (1 - k), rain: 0, glow: out * 0.6, clouds: false,
    };
  }
}

const C = new THREE.Color(), C2 = new THREE.Color();

/** What stands in the canyons: the gate at the end, and cactuses. */
function furnish(c: Cavern, rnd: () => number): void {
  const { rock, scene } = c, down = V(0, -1, 0), end = rock.find(rock.steps.find((s) => rock.ways[s.way].id === 'out' && s.q >= rock.length)!.at), gate = finishGate(22);
  gate.position.set(end.at.x, end.at.y - rock.cast(end.at, down, 60) - 0.5, end.at.z);
  gate.rotation.y = Math.atan2(end.on.x, end.on.z);
  scene.root.add(gate);
  for (const s of rock.steps) {
    if ((s.zone !== 'canyon' && s.zone !== 'out') || s.i % 3) continue;
    const at = s.at.clone().add(V((rnd() < 0.5 ? -1 : 1) * (10 + rnd() * 12), -8, (rnd() - 0.5) * 20)), d = rock.cast(at, down, 50);
    if (rock.at(at.x, at.y, at.z) > -2 || d >= 50) continue;
    const g = makeCactus(s.i);
    g.position.set(at.x, at.y - d - 0.4, at.z);
    g.rotation.y = rnd() * 3;
    scene.root.add(g);
  }
}

/** The level as one of the strange ones. */
export const caves = <R>(o: Oddity<R>): Twist<R> => freeFlight(o, 'gems', (w) => new Cavern(w, 'the hollow mountain'));

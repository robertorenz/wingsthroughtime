import * as THREE from 'three';
import { Inside, finishGate, freeFlight, type World } from './inside';
import { seeded } from './peace';
import { Jungle, VENT } from './scenery/jungle';
import { Primeval, title } from './scenery/primeval';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/** Dinosaur Valley: over the lagoon, through the jungle and the volcano, and past the king to the shore. */

type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const { damp, lerp, smoothstep } = THREE.MathUtils;
const C = new THREE.Color(), C2 = new THREE.Color(), R = Math.random;
const HIGH = 120;

export class Safari extends Inside<Jungle, Primeval> {
  protected readonly sign = '🟠';
  protected readonly mends = ['rookery', 'bones'];
  protected readonly bright = true;
  readonly sight = 9000;
  readonly shade = 300;
  private high = 20; private light = 1; private ash = 0;
  private nextSpray = 0; private nextCall = 5000; private heard = new Set<string>();
  private time = 0; private blew = new Set<number>(); private puffed = 0;
  private quake = 0;

  constructor(world: World, seed: string) {
    const land = new Jungle();
    super(world, land, new Primeval(land, seeded(seed)));
    const gate = finishGate(30), at = this.scene.gate;
    gate.position.set(at.x, at.level - 9, at.z);
    gate.updateMatrix();
    this.scene.root.add(gate);
  }

  protected title(zone: string): string { return title(zone); }
  protected warn(zone: string): string | undefined { return { lagoon: '🦕 DINOSAUR VALLEY: PAST THE VOLCANO TO THE SHORE', plain: '⚠ THE STAMPEDE: STAY ABOVE THE HORNS', rookery: '⚠ THE ROOKERY: WINGS ACROSS THE CANYON · 🔧', slopes: '🌋 THE BLACK SLOPES: BOMBS COME DOWN', crater: '🌋 THE CRATER', tube: '🌋 THE LAVA TUBE', bones: '🦴 THE FIELD OF BONES: THROUGH THE RIBS · 🔧', king: '⚠ THE KING’S GROUND: KEEP OFF HIS TEETH' }[zone]; }
  protected fork(way: string): string { return way === 'top' ? 'FORK! LEFT: THE STAMPEDE, MORE AMBER · RIGHT: THE SWAMP' : 'FORK! LEFT: THE CRATER, MORE AMBER · RIGHT: THE LAVA TUBE'; }
  gauge(): { label: string; share: number; value: string } {
    if (this.ash > 0.5) return { label: 'BLAST', share: Math.max(0, this.rock.next / 11.5), value: `${Math.max(0, Math.ceil(this.rock.next))}\u00a0s` };
    return { label: 'HEIGHT', share: Math.min(1, this.high / HIGH), value: `${Math.round(this.high)}\u00a0m` };
  }

  /** One may cut a corner, but not leave the valley. */
  protected astray(p: V3): boolean {
    const { rock } = this, s = this.step, way = rock.ways[s.way], on = rock.steps[Math.min(way.to, s.i + 5)], top = rock.ground(p.x, p.z), roof = rock.ground(on.at.x, on.at.z);
    let to = on;
    if (rock.deep(on.at.x, on.at.z) && p.y > roof - 12) while (to.i < way.to && rock.deep(to.at.x, to.at.z)) to = rock.steps[to.i + 1];
    let ridge = rock.ground(to.at.x, to.at.z);
    for (let i = 1; i < 10; i++) ridge = Math.max(ridge, rock.ground(lerp(p.x, to.at.x, i / 10), lerp(p.z, to.at.z, i / 10)));
    return this.bring(p, rock.deep(s.at.x, s.at.z) ? 110 : 170, p.y > top - 4 ? V(to.at.x, Math.max(rock.spot(to.at.x, to.at.z).rim, ridge) + 46, to.at.z) : null, '⟲ STAY WITH THE RIVER');
  }

  /** It is a flying boat: it can skim the water. Lava is another matter. */
  protected water(p: V3): void {
    const w = this.world, { rock } = this, s = rock.spot(p.x, p.z), f = rock.flow(s.way, s.i), sea = p.z < -7000, level = sea ? 0 : f && s.d < s.half + 3 ? f.level : null, g = Math.max(rock.floor(p.x, p.y, p.z), level ?? -Infinity);
    this.high = Math.max(0, p.y - g);
    if (level === null || (f?.lava && !sea)) { if (f?.lava && level !== null && p.y < level + 3.4 && p.y > level - 12) { p.y = level + 3.4; this.pitch = Math.max(this.pitch, 0.14); if (w.hurt()) { w.sound('miss', 0); this.burst(p.clone().setY(level), 14, 0xff8a2a, 3, 8, 18); } } return; }
    if (p.y > level + 2.5 || p.y < level - 12 || rock.ground(p.x, p.z) > level + 1) return;
    p.y = level + 2.5;
    this.pitch = Math.max(this.pitch, 0.02);
    if (w.now() < this.nextSpray) return;
    this.nextSpray = w.now() + 40;
    for (const q of [-1, 1]) w.puff(p.clone().addScaledVector(this.fwd, -3).add(V(Math.cos(this.yaw) * q * 1.6, 0, -Math.sin(this.yaw) * q * 1.6)).setY(level + 0.4), 0xe4f0e6, 1.9, 0.6, V(Math.cos(this.yaw) * q * 5, 6, -Math.sin(this.yaw) * q * 5));
  }

  private burst(at: V3, n: number, color: number, size: number, wide: number, up: number): void { for (let i = 0; i < n; i++) this.world.puff(at.clone().add(V((R() - 0.5) * wide, R() * 3, (R() - 0.5) * wide)), color, size * (0.7 + R() * 0.6), 1.3, V((R() - 0.5) * 14, up * (0.5 + R()), (R() - 0.5) * 14)); }
  private once_(key: string, text: string): void { if (!this.heard.has(key)) { this.heard.add(key); this.world.say(text); } }

  protected stir(dt: number, p: V3): void {
    const w = this.world, { rock } = this, zone = this.step.zone;
    this.time += dt;
    rock.live_(dt, p, this.fwd, this.speed, this.step, (what, at) => {
      if (this.done) return;
      const near = at.distanceTo(p);
      if (what === 'creak') { w.say('🌴 TIMBER!'); w.sound('screech', 0); this.burst(at, 8, 0x7a7048, 2.4, 6, 5); }
      else if (what === 'loose') { w.sound('screech', 0); }
      else if (what === 'splash') { const hot = this.ash > 0.4; this.burst(at, 15, hot ? 0xff8a2e : 0xe4f0ea, 3.4, 9, 16); if (hot) this.burst(at, 8, 0x4a403a, 6, 10, 9); if (near < 200) w.sound('miss', 0); }
      else if (what === 'crash') { this.burst(at, 14, 0x8a8054, 3.4, 9, 12); w.sound('miss', 0); }
      else if (what === 'stampede') { this.once_('herd', '🦏 STAMPEDE!'); if (w.now() > this.nextCall) { this.nextCall = w.now() + 2600; w.sound('moo', 0); } }
      else if (what === 'step') { w.sound('stomp', 0); if (near < 200) this.quake = 0.35; if (near < 150) this.burst(at, 5, 0xd8e4d8, 3, 12, 7); }
      else if (what === 'call') { w.sound('roar', 0); this.quake = 0.3; this.once_(`rex ${zone}`, zone === 'king' ? '👑 THE KING HAS SEEN YOU' : '🦖 TYRANNOSAURUS!'); }
      else if (what === 'snap') w.sound('boost', 0);
      else if (what === 'flock') { w.sound('shriek', 0); this.once_('flock', '🪽 YOU HAVE COMPANY'); }
      else if (what === 'blast') { const far = Math.hypot(p.x - VENT.x, p.z - VENT.z); if (far < 2200) { w.sound('boom', far < 1300 ? 2 : 1); this.quake = far < 1300 ? 0.9 : 0.35; } }
    });
    if (this.done) return;
    // The ground shakes, and the air with it.
    this.quake = Math.max(0, this.quake - dt * 0.55);
    if (this.quake > 0.05) { const k = this.quake * dt * 9; for (const [x, y] of [[(R() - 0.5) * k, (R() - 0.5) * k]]) if (rock.at(p.x + x, p.y + y, p.z) < -5.5) { p.x += x; p.y += y; } }
    this.dust(p);
    this.steam(dt, p);
    if (zone === 'shore' && this.scene.fall < 0) { this.scene.fall = 0; w.say('☄️ LOOK UP!'); }
    if (w.now() < this.nextCall) return;
    for (const b of rock.beasts) {
      if (b.at.distanceTo(p) > 130 || (b.at.x - p.x) * this.fwd.x + (b.at.z - p.z) * this.fwd.z < 0) continue;
      const voice = { duckbill: 'trumpet', longneck: 'moo', plated: 'moo', wing: 'shriek', sea: 'honk', horned: null, runner: null, rex: null }[b.breed] as 'trumpet' | 'moo' | 'shriek' | 'honk' | null;
      if (!voice) continue;
      this.nextCall = w.now() + 4200;
      w.sound(voice, 0);
      this.once_(b.breed, { duckbill: '🎺 PARASAUROLOPHUS', longneck: '🦕 BRACHIOSAURUS', plated: '🦕 STEGOSAURUS', wing: '🪽 PTERANODON', sea: '🐉 ELASMOSAURUS', horned: '', runner: '', rex: '' }[b.breed]);
      break;
    }
  }
  /** Behind everything that runs. */
  private dust(p: V3): void { for (const b of this.rock.beasts) if (b.pose === 'runs' && b.state === 'goes' && R() < 0.16 && b.at.distanceToSquared(p) < 260 * 260) this.world.puff(b.at.clone().add(V((R() - 0.5) * 6, 1, (R() - 0.5) * 6)), 0xb59a68, 5, 1.2, V((R() - 0.5) * 4, 4 + R() * 4, (R() - 0.5) * 4)); }
  /** Geysers: each blows for a while and then rests, and lifts whoever is over it. */
  private steam(dt: number, p: V3): void {
    const { world: w, rock } = this, beat = Math.floor(this.time * 22);
    for (const [i, v] of rock.vents.entries()) {
      const far = Math.hypot(v.x - p.x, v.z - p.z);
      if (far > 300) continue;
      if ((this.time + i * 1.7) % 5.2 > 2.6) { this.blew.delete(i); continue; }
      if (!this.blew.has(i)) { this.blew.add(i); if (far < 180) w.sound('whistle', -14); }
      if (beat !== this.puffed) w.puff(v.clone(), 0xe6e0d4, 6, 1.5, V((R() - 0.5) * 8, 58, (R() - 0.5) * 8));
      if (far < 15 && p.y > v.y && p.y < v.y + 110 && rock.at(p.x, p.y + dt * 18, p.z) < -6.5) p.y += dt * 18 * (1 - far / 22);
    }
    this.puffed = beat;
  }

  protected air(dt: number, p: V3): void {
    const { rock, step } = this;
    this.open = damp(this.open, 1 - rock.under(p.x, p.y, p.z), 3, dt);
    let n = 0;
    for (; n < 46; n++) { const s = rock.steps[step.i + n]; if (!s || rock.under(s.at.x, s.at.y, s.at.z) <= 0.5) break; }
    this.light = damp(this.light, Math.max(this.open, 1 - n / 46), 3, dt);
    const s = rock.spot(p.x, p.z);
    this.ash = damp(this.ash, rock.hot(s.way, s.i), 0.9, dt);
  }

  mood(): Mood {
    const k = smoothstep(this.open, 0.05, 0.9), e = smoothstep(this.light, 0, 0.9), g = this.glow, a = smoothstep(this.ash, 0.15, 1), flash = Math.exp(-this.rock.blast * 1.6) * a;
    return {
      top: C.setHex(0x2f78ac).lerp(C2.setHex(0x3a2c30), a).getHex(), mid: C.setHex(0x8fc0c4).lerp(C2.setHex(0x7a4a38), a).getHex(), hor: C.setHex(0xf6e2b0).lerp(C2.setHex(0xe08a48), a).getHex(),
      haze: C.setHex(0x1e0f0b).lerp(C2.setHex(0xbfc79e), e).lerp(C2.setHex(0x6a5046), a * 0.85 * e).getHex(), near: lerp(70, lerp(260, 200, a), e), far: lerp(620, lerp(6800, 3000, a), e),
      sun: lerp(2.5, 1.5, a), sunColor: C.setHex(0xffe2a6).lerp(C2.setHex(0xff9a5c), a).getHex(), hemi: lerp(1.0, 1.18 + flash * 0.9, k),
      above: C.setRGB(g.r, g.g, g.b).lerp(C2.setHex(0xbcd8d2), k).lerp(C2.setHex(0x8a7a78), a * k * 0.8).getHex(), below: C.setRGB(g.r * 1.1, g.g * 0.7, g.b * 0.5).lerp(C2.setHex(0x5c6434), k).lerp(C2.setHex(0x5a3424), a * k * 0.8).getHex(),
      night: 0, rain: 0, glow: 0.8, clouds: false,
    };
  }
}

/** The level as one of the strange ones. */
export const dinos = <T>(o: Oddity<T>): Twist<T> => freeFlight(o, 'ambers', (w) => new Safari(w, 'dinosaur valley'));

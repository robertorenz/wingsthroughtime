import * as THREE from 'three';
import { MEDALS, seeded } from './peace';
import { CaveScene, cave, type Tooth } from './scenery/cavern';
import { Hollow, LAKE, RIM, STREAM, ZONES, type Step } from './scenery/hollow';
import { makeCactus, makeFinish } from './scenery/strange';
import type { Mood, Oddity } from './strange';
import type { Twist } from './twists';

/**
 * The Hollow Mountain: the one level that is flown in three dimensions. Elsewhere the land comes towards an
 * aircraft that only moves up, down and sideways; here the land stays where it is, and the aircraft turns,
 * climbs and dives through it with the camera behind its tail.
 */

const { clamp, lerp, damp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

/** Metres a second: with the brake on, as it comes, and flat out. */
export const SPEED = { slow: 27, usual: 43, fast: 66 };
/** Half the wingspan that every aircraft is drawn at in there, and how far forward its nose is. */
export const HALF = 4.3;
const STEEPEST = 1.38, TURN = 1.35, TILT = 1.15;

export interface Stick { x: number; y: number; fast: boolean; slow: boolean }

/** What the level needs from the game; the tests have one of their own. */
export interface CavernWorld {
  at: V3;
  now(): number;
  hurt(): boolean;
  say(text: string): void;
  sound(kind: 'good' | 'miss' | 'boost' | 'lift' | 'screech', streak: number): void;
  puff(at: V3, color: number, size: number, life: number, vel?: V3): void;
  mend(): boolean;
  /** A gem has been taken. */
  gem(): void;
  through(): void;
}

const MAP = 168, SEEN = 300;

/** Flying through the mountain: where the aircraft is, what it touches, and how far it has come. */
export class Cavern {
  readonly rock: Hollow;
  readonly scene: CaveScene;
  yaw = 0; pitch = 0; roll = 0;
  speed = SPEED.usual;
  step: Step;
  done = false;
  private turn = 0; private tilt = 0;
  private slowed = 0;
  private fwd = V(0, 0, -1);
  private look = { yaw: 0, pitch: 0, back: 1, roll: 0 };
  private told = new Set<string>(['canyon']);
  private lost = 0;
  private safeUntil = 0;
  private sun = 1; private open = 1; private near = 1;
  private glow = new THREE.Color();
  private map: HTMLCanvasElement | null = null;
  private nextMap = 0;
  private nextSpray = 0;

  constructor(readonly world: CavernWorld, seed: string) {
    this.rock = new Hollow();
    this.scene = new CaveScene(this.rock, seeded(seed));
    this.step = this.rock.steps[2];
    world.at.copy(this.step.safe);
    this.aim(this.rock.ahead(this.step, 4).safe);
    this.look.yaw = this.yaw;
  }

  get left(): number { return Math.max(0, this.rock.length - this.step.q); }
  get forward(): V3 { return this.fwd; }

  private aim(to: V3): void {
    const d = to.clone().sub(this.world.at).normalize();
    this.yaw = Math.atan2(-d.x, -d.z);
    this.pitch = clamp(Math.asin(d.y), -STEEPEST, STEEPEST);
    this.point();
  }
  private point(): void {
    const c = Math.cos(this.pitch);
    this.fwd.set(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c);
  }

  /** After the gate it flies itself. */
  pilot(ahead = 4): Stick {
    const p = this.world.at, to = this.rock.ahead(this.step, ahead, p.clone().addScaledVector(this.fwd, 60)).safe.clone().sub(p).normalize();
    const turn = Math.atan2(Math.sin(Math.atan2(-to.x, -to.z) - this.yaw), Math.cos(Math.atan2(-to.x, -to.z) - this.yaw)), tilt = Math.asin(to.y) - this.pitch;
    return { x: Math.abs(turn) < 0.05 ? 0 : clamp(-turn * 4, -1, 1), y: Math.abs(tilt) < 0.03 ? 0 : clamp(tilt * 4, -1, 1), fast: false, slow: false };
  }

  fly(dt: number, stick: Stick): void {
    const p = this.world.at, { rock } = this;
    if (this.done) stick = this.pilot();
    this.slowed = Math.max(0, this.slowed - dt / 1.8);
    this.speed = damp(this.speed, (stick.fast ? SPEED.fast : stick.slow ? SPEED.slow : SPEED.usual) * (1 - this.slowed * 0.45), 1.7, dt);
    // Slower is tighter, but not by much: nobody should have to think about it.
    const grip = clamp(1.12 - (this.speed - SPEED.usual) * 0.006, 0.9, 1.25);
    this.turn = damp(this.turn, -stick.x * TURN * grip, 6, dt);
    this.tilt = damp(this.tilt, stick.y * TILT * grip, 7, dt);
    this.yaw += this.turn * dt;
    this.pitch = clamp(this.pitch + this.tilt * dt, -STEEPEST, STEEPEST);
    if (!stick.y) {
      // Left alone, the nose settles along the cave rather than on the horizon.
      const on = this.step.on, along = clamp(on.x * this.fwd.x + on.y * this.fwd.y + on.z * this.fwd.z, -1, 1);
      this.pitch = damp(this.pitch, Math.asin(clamp(on.y, -1, 1)) * along, 0.75, dt);
    }
    this.roll = damp(this.roll, this.turn * 0.72, 7, dt);
    this.point();
    p.addScaledVector(this.fwd, this.speed * dt);
    // Nobody gets out over the top of the canyon.
    if (p.y > RIM - 16) { p.y = RIM - 16; this.pitch = Math.min(this.pitch, 0); }
    this.water(p);
    this.touch(p);
    this.step = rock.find(p);
    if (!this.done) this.report(dt);
    this.fall(dt, p);
    this.take(p);
    this.scene.carve(this.step.q + 430, 3.5);
    this.scene.cull(p, this.open);
    const k = rock.sky(p.x, p.y, p.z);
    this.open = damp(this.open, k, 3, dt);
    this.sun = damp(this.sun, k > 0.1 ? k * rock.sunny(p.x, p.y, p.z, cave.uSun.value) : 0, 5, dt);
    this.near = damp(this.near, 1 - smoothstep(rock.outside(p.x, p.y, p.z), 60, 330), 2, dt);
    this.glow.lerp(this.scene.lit(p, C), 1 - Math.exp(-4 * dt));
    cave.uHead.value.copy(p).addScaledVector(this.fwd, 3);
    cave.uHeadDir.value.copy(this.fwd);
    this.draw();
  }

  /** It skims over water, and flies through a waterfall with no more than a wet tail. */
  private water(p: V3): void {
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

  /** Both wingtips and the middle: how deep they are in something, and the way out of it. */
  contact(p: V3): { deep: number; out: V3; tooth: Tooth | null } | null {
    const side = V(Math.cos(this.yaw) * Math.cos(this.roll), Math.sin(this.roll), -Math.sin(this.yaw) * Math.cos(this.roll));
    let hit: { deep: number; out: V3; tooth: Tooth | null } | null = null;
    for (const [k, r] of [[0, 1.3], [-1, 0.5], [1, 0.5]]) {
      const q = p.clone().addScaledVector(side, k * (HALF - 0.5)), v = this.rock.at(q.x, q.y, q.z) + r;
      if (v > 0.35 && v > (hit?.deep ?? 0)) hit = { deep: v, out: this.rock.slope(q, V()).negate(), tooth: null };
      for (const t of this.scene.teeth) {
        if (t.loose?.state === 'gone' || Math.abs(t.x - q.x) > 9 || Math.abs(t.z - q.z) > 9) continue;
        const d = r - 0.2 - this.scene.gap(t, q);
        if (d > 0 && d > (hit?.deep ?? 0)) hit = { deep: d, out: V(q.x - t.x, 0, q.z - t.z).normalize(), tooth: t };
      }
    }
    return hit;
  }

  private touch(p: V3): void {
    const hit = this.contact(p), w = this.world;
    if (!hit) return;
    if (!this.done && w.now() > this.safeUntil && w.hurt()) {
      this.safeUntil = w.now() + 1600;
      this.slowed = 1;
      w.sound('miss', 0);
    }
    // Thrown back into the open, along the rock and towards the way on.
    p.addScaledVector(hit.out, hit.deep + 0.6);
    const into = Math.min(0, this.fwd.dot(hit.out)), on = this.rock.ahead(this.rock.find(p), 4, p.clone().addScaledVector(this.fwd, 60)).safe.clone().sub(p).normalize();
    const go = this.fwd.clone().addScaledVector(hit.out, -into * 1.25).multiplyScalar(0.8).addScaledVector(hit.out, 0.3).addScaledVector(on, 0.5 - into * 0.8).normalize();
    this.yaw = Math.atan2(-go.x, -go.z);
    this.pitch = clamp(Math.asin(go.y), -STEEPEST, STEEPEST);
    this.point();
    if (this.rock.at(p.x, p.y, p.z) < 1.5) return;
    // Further in than that, and it starts again in the middle.
    const s = this.rock.find(p);
    p.copy(s.safe);
    this.aim(this.rock.ahead(s, 4).safe);
  }

  /** Where one is, and what to expect. */
  private report(dt: number): void {
    const w = this.world, s = this.step, once = (key: string, text: string): void => { if (!this.told.has(key)) { this.told.add(key); w.say(text); } };
    const way = this.rock.ways[s.way], ends = this.rock.steps[way.to].q - s.q, side = this.rock.ways.some((q) => q.next.length > 1 && q.next.includes(s.way));
    // Not before it is clear which side of a fork it is.
    if (!this.told.has(s.zone) && s.i - way.from > (side ? 5 : 0) && way.to - s.i > 4) {
      const mend = (s.zone === 'crystal' || s.zone === 'gorge') && w.mend();
      once(s.zone, { plunge: '⚠ THE PLUNGE: STRAIGHT DOWN', loose: '⚠ THE LOOSE ROOF: IT COMES DOWN' }[s.zone as string] ?? `${ZONES[s.zone].name}${mend ? ' · 🔧 ONE HIT MENDED' : ''}`);
    }
    if (way.next.length > 1 && ends < 150) once(`fork${s.way}`, s.way === 1 ? 'FORK! LEFT: THE NARROWS, MORE GOLD · RIGHT: THE LONG GALLERY' : 'FORK! UP: THE CHIMNEY · LEFT AND LOW: THE FLOODED PASSAGE');
    this.lost = this.fwd.dot(s.on) < -0.35 ? this.lost + dt : 0;
    if (this.lost > 2.2) { this.lost = -4; w.say('⟲ YOU ARE GOING BACK THE WAY YOU CAME'); }
    if (way.id !== 'out' || s.q < this.rock.length) return;
    this.done = true;
    w.through();
  }

  /** Some of them only need the sound of an engine. */
  private fall(dt: number, p: V3): void {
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

  private take(p: V3): void {
    if (this.done) return;
    for (const g of this.scene.gems) {
      if (g.taken || g.at.distanceToSquared(p) > 46) continue;
      g.taken = true;
      g.mesh.visible = false;
      for (let i = 0; i < 7; i++) this.world.puff(g.at.clone(), 0xffc65c, 0.9, 0.45, V(Math.cos(i * 0.9) * 13, Math.sin(i * 0.9) * 13, 0).addScaledVector(this.fwd, this.speed * 0.8));
      this.world.gem();
    }
  }

  // -------------------------------------------------------------- what is seen of it

  /** Put the camera behind the tail, and never inside the rock. */
  watch(cam: THREE.PerspectiveCamera, dt: number): void {
    const l = this.look, p = this.world.at;
    // The short way round.
    l.yaw = this.yaw + Math.atan2(Math.sin(l.yaw - this.yaw), Math.cos(l.yaw - this.yaw)) * Math.exp(-5 * dt);
    l.pitch = damp(l.pitch, this.pitch, 5, dt);
    l.roll = damp(l.roll, this.roll * 0.3, 4, dt);
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), off = clamp((HALF * 1.45) / (tan * cam.aspect), 17, 27) + (this.speed - SPEED.usual) * 0.1;
    const c = Math.cos(l.pitch), on = V(-Math.sin(l.yaw) * c, Math.sin(l.pitch), -Math.cos(l.yaw) * c), up = V(Math.sin(l.yaw) * Math.sin(l.pitch), c, Math.cos(l.yaw) * Math.sin(l.pitch));
    const to = on.clone().multiplyScalar(-off).addScaledVector(up, off * 0.3);
    let free = 1;
    for (let k = 0.25; k <= 1.001; k += 0.125) if (this.rock.at(p.x + to.x * k, p.y + to.y * k, p.z + to.z * k) > -1.7) { free = Math.max(0.3, k - 0.125); break; }
    l.back = damp(l.back, free, free < l.back ? 16 : 2.5, dt);
    cam.position.copy(p).addScaledVector(to, l.back);
    cam.up.copy(up).applyAxisAngle(on, -l.roll);
    cam.lookAt(p.x + on.x * 24 + up.x * 1.5, p.y + on.y * 24 + up.y * 1.5, p.z + on.z * 24 + up.z * 1.5);
    this.scene.update(dt, p, cam.position);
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

  /** A small map of the caves round about, with the nose always up. */
  private draw(): void {
    if (this.world.now() < this.nextMap || typeof document === 'undefined') return;
    this.nextMap = this.world.now() + 50;
    if (!this.map) {
      this.map = Object.assign(document.createElement('canvas'), { id: 'cavemap', width: MAP * 2, height: MAP * 2 });
      this.map.setAttribute('role', 'img');
      this.map.setAttribute('aria-label', 'Map of the caves nearby, with the way you are facing at the top');
      document.getElementById('app')?.append(this.map);
    }
    const c = this.map.getContext('2d')!, p = this.world.at, k = MAP / SEEN, { rock } = this, now = this.step.q;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, MAP * 2, MAP * 2);
    c.save();
    c.beginPath();
    c.arc(MAP, MAP, MAP - 3, 0, 7);
    c.fillStyle = 'rgba(19, 28, 38, 0.78)';
    c.fill();
    c.clip();
    c.translate(MAP, MAP * 1.28);
    c.rotate(this.yaw);
    c.lineCap = 'round';
    const near = (s: Step): boolean => Math.hypot(s.at.x - p.x, s.at.z - p.z) < SEEN * 1.5;
    for (const edge of [6, 0]) for (const w of rock.ways) for (let i = w.from + 1; i <= w.to; i++) {
      const a = rock.steps[i - 1], b = rock.steps[i];
      if (!near(b)) continue;
      c.strokeStyle = edge ? '#39516a' : b.q < now - 4 ? '#2c3f51' : Math.abs(b.at.y - p.y) > 60 ? '#4a667d' : '#7fa8c9';
      c.lineWidth = (a.r + b.r) * 0.8 * k + edge;
      c.beginPath();
      c.moveTo((a.at.x - p.x) * k, (a.at.z - p.z) * k);
      c.lineTo((b.at.x - p.x) * k, (b.at.z - p.z) * k);
      c.stroke();
    }
    c.fillStyle = '#e8a33d';
    for (const g of this.scene.gems) if (!g.taken && near(g.step)) {
      c.beginPath();
      c.arc((g.at.x - p.x) * k, (g.at.z - p.z) * k, 4, 0, 7);
      c.fill();
    }
    c.restore();
    c.fillStyle = '#f4f8fb';
    c.beginPath();
    for (const [x, y] of [[0, -15], [11, 12], [0, 5], [-11, 12]]) c.lineTo(MAP + x, MAP * 1.28 + y);
    c.fill();
    c.strokeStyle = '#39516a';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(MAP, MAP, MAP - 3, 0, 7);
    c.stroke();
    // On a map one cannot see that a cave goes up or down.
    const s = rock.ahead(this.step, 9, p.clone().addScaledVector(this.fwd, 60)), rise = (s.at.y - p.y) / Math.max(30, s.at.distanceTo(p));
    if (Math.abs(rise) < 0.3) return;
    c.fillStyle = '#e8a33d';
    c.font = '800 30px system-ui, sans-serif';
    c.textAlign = 'center';
    c.fillText(rise > 0 ? '▲ UP' : '▼ DOWN', MAP, MAP * 1.72);
  }

  /** Take the map off the screen. */
  close(): void {
    this.map?.remove();
    this.map = null;
  }

  text(have: number, marks: readonly number[]): string {
    const won = marks[2] <= have ? 3 : marks[1] <= have ? 2 : 1, place = ZONES[this.step.zone].name;
    return `🔶 ${have} · ${place} · ${this.done ? 'THROUGH!' : `${Math.round(this.left / 10) * 10} m TO GO`} · ${won === 3 ? '🥇 GOLD!' : `${MEDALS[won + 1]} AT ${marks[won]}`}`;
  }
}

const C = new THREE.Color(), C2 = new THREE.Color();

/** What stands in the canyons: the gate at the end, and cactuses. */
function furnish(c: Cavern, rnd: () => number): void {
  const { rock, scene } = c, down = V(0, -1, 0), end = rock.find(rock.steps.find((s) => rock.ways[s.way].id === 'out' && s.q >= rock.length)!.at), gate = makeFinish(22);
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
export function caves<R>(o: Oddity<R>): Twist<R> {
  let c: Cavern | null = null;
  return {
    begin: () => {
      const w = o.world;
      c = o.cave = new Cavern({
        at: w.plane(), now: () => w.now(), hurt: () => w.hurt(), say: (t) => w.say(t), sound: (k, n) => w.sound(k, n), mend: () => w.mend(),
        puff: (at, color, size, life, vel = V()) => w.puff(at, color, size, life, vel),
        gem: () => o.good(150, null, 'gems'),
        through: () => o.end(o.medal(w.hits())),
      }, 'the hollow mountain');
      o.total = c.scene.gems.length;
      furnish(c, seeded('cactus'));
      c.scene.carve(430, 0);
      w.add(c.scene.root);
    },
    reset: () => {
      if (!c) return;
      c.close();
      c.scene.root.traverse((g) => { if (g instanceof THREE.Points) g.geometry.dispose(); });
      o.world.drop(c.scene.root);
      c = o.cave = null;
    },
    mood: () => c!.mood(),
    text: () => c!.text(o.have, o.strange!.marks),
  };
}

import * as THREE from 'three';
import { Flyer, HALF, MAP, type Arms, type Flown, type Stick } from './flyer';
import type { World } from './inside';
import { Lines, Puffs, type Puff } from './scenery/sparks';
import { HOT, town } from './scenery/mason';
import type { Mood } from './strange';

/**
 * A shooter in three dimensions: fly wherever you like, and hunt. The guns get hot, the rockets find their own
 * way, and the sights show what there is to shoot at, how far off it is, and where to aim.
 */

const { PI, abs, acos, atan2, ceil, cos, exp, hypot, max, min, random, sin } = Math;
const { clamp } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);

/** Faster than in the caves: there is room here. */
export const PACE = { slow: 32, usual: 52, fast: 84 } as const;
const MUZZLE = 430, LIFE = 1.35, STOCK = 8, RELOAD = 3.4, FAR = 950;

/** What the game has to do for such a level, besides what it does for the others. */
export interface HuntWorld extends World { earn(points: number, text: string | null, tally: string): void; bar(name: string | null, health: number): void; /** An aircraft of one's own side. */ craft(i: number): THREE.Group; fail(why: string): void }

/** Something to shoot at. */
export interface Target {
  at: V3; vel: V3; r: number; name: string;
  hp: number; max: number;
  alive: boolean;
  /** It is there, but nothing can be done to it yet. */
  shut?: boolean;
  /** Worth a sign of its own from further off. */
  big?: boolean;
  /** One of several close together: its name only when the sights are on it. */
  plain?: boolean;
  /** Not an enemy: something that is better hit when enemies are near it. */
  keg?: boolean;
  /** Part of something large: the guns of a friend do less to it. */
  soft?: boolean;
  hit(damage: number, at: V3): void;
}
interface Shot { p: V3; v: V3; t: number; ours: boolean; damage: number; color: number }
interface Rocket { p: V3; v: V3; t: number; to: Target | null }
interface Fire { at: V3; r: number; color: THREE.Color; power: number; fade: number }
/** Something that burns on for a while. */
export interface Blaze { at: V3; size: number; until: number; next: number; smoke: number }

const A = V(), B = V(), C = V(), D = V(), P = new THREE.Vector4();

export abstract class Hunter extends Flyer implements Flown {
  readonly sight: number = 5200;
  readonly shade: number = 420;
  abstract readonly scene: { readonly root: THREE.Group };
  readonly arms: Arms = { heat: 0, jammed: false, rockets: STOCK, next: 0, firing: false };
  readonly targets: Target[] = [];
  /** Nothing that stands there is higher. */
  protected get roof(): number { return 130; }
  readonly puffs = new Puffs();
  readonly lines = new Lines();
  time = 0;
  done = false;
  lock: Target | null = null;
  private shots: Shot[] = [];
  private rockets: Rocket[] = [];
  private fires: Fire[] = [];
  protected blazes: Blaze[] = [];
  private nextShot = 0; private nextRocket = 0; private safeUntil = 0; private nicks = 0; private barrel = 1;
  private sights: HTMLCanvasElement | null = null;
  private shake = 0; private red = 0; private dark = 0;
  /** How thick the mist is that one is in, 0 to 1. */
  mist = 0;
  private lost = false;
  protected shots_ = { fired: 0, struck: 0 };

  constructor(readonly world: HuntWorld) { super(); }

  // -------------------------------------------------------------- what a level has to say

  /** How deep a ball is in something solid, and the way out of it. */
  protected abstract solid(p: V3, r: number, out: V3): number;
  /** How high what stands there is. */
  protected abstract top(x: number, z: number, under?: number): number;
  /** Everything that moves by itself. */
  protected abstract stir(dt: number): void;
  /** A shot of ours that is stopped by armour; true if it is. */
  protected armour(_p: V3, _from: V3): boolean { return false; }
  /** Something of theirs has hit the ground. */
  protected landed(_p: V3): void { /* nothing */ }
  /** How far out one may go: the way back, or nothing. */
  protected abstract back(p: V3): V3 | null;
  protected abstract chartInner(c: CanvasRenderingContext2D, k: number): void;
  abstract gauge(): { label: string; share: number; value: string };
  abstract mood(): Mood;
  abstract text(have: number, marks: readonly number[]): string;
  protected extra(_c: CanvasRenderingContext2D, _at: (p: V3) => { x: number; y: number; ahead: boolean }, _u: number): void { /* nothing */ }

  // -------------------------------------------------------------- a frame

  fly(dt: number, stick: Stick): void {
    const p = this.world.at, home = this.back(p);
    this.time += dt;
    town.uNow.value = this.time;
    if (this.done) stick = this.rest(p); else if (home) { stick = this.towards(A.copy(home).sub(p).normalize()); if (!this.lost) this.world.say('⟲ THE BATTLE IS THE OTHER WAY'); }
    this.lost = !!home;
    this.steer(dt, stick, p, () => { this.pitch = THREE.MathUtils.damp(this.pitch, 0, 0.35, dt); }, PACE);
    this.touch(p);
    this.lines.clear();
    this.aimFor();
    this.shoot(dt, !!stick.fire && !this.done, !!stick.rocket && !this.done);
    this.stir(dt);
    this.fly_(dt);
    this.burn(dt);
    this.lines.done();
    this.puffs.flush();
    this.shine();
    this.shake = max(0, this.shake - dt * 2.2); this.red = max(0, this.red - dt * 1.5);
    this.onMap(this.world.now(), (c) => this.chartInner(c, MAP / 620), undefined, 'Radar: what is near, with the way you are facing at the top');
  }

  /** When it is all over it goes round in peace. */
  private rest(p: V3): Stick { const t = atan2(p.x, p.z) + 0.5; return this.towards(A.set(sin(t) * 620, 230, cos(t) * 620).sub(p).normalize()); }

  /** What it costs to be hit: a knock is half of what a blow is. */
  wound(whole: boolean): boolean {
    const w = this.world;
    if (this.done || w.now() < this.safeUntil) return false;
    this.red = 1; this.shake = 1;
    if (!whole && ++this.nicks % 2) { w.sound('clack', 0); this.burst('spark', w.at, 8, 24, 0.4, 0.7, 0.1, 0xffd27a); this.safeUntil = w.now() + 250; return true; }
    if (!w.hurt()) return false;
    this.nicks = 0;
    this.safeUntil = w.now() + 1700;
    return true;
  }
  get weak(): boolean { return this.nicks % 2 === 1; }
  mended(): void { this.nicks = 0; }
  dim(k: number): void { this.dark = k; }
  jolt(k: number): void { this.shake = max(this.shake, k); }

  private touch(p: V3): void {
    const c = cos(this.yaw), s = -sin(this.yaw); let deep = 0;
    for (const k of [0, -1, 1]) { const d = this.solid(A.set(p.x + c * k * (HALF - 0.6), p.y + k * sin(this.roll) * (HALF - 0.6), p.z + s * k * (HALF - 0.6)), k ? 0.5 : 1.4, B); if (d > deep) { deep = d; C.copy(B); } }
    if (deep <= 0) return;
    // Between tall buildings a wing tip that scrapes along one costs half of what flying into it does.
    if (this.wound(this.roof <= 130 || this.fwd.dot(C) < -0.55)) { this.slowed = 1; this.world.sound('miss', 0); this.burst('spark', p, 14, 26, 0.6, 0.8, 0.1, 0xffc060); }
    p.addScaledVector(C, min(deep, 40) + 0.8);
    // Off it, and up: nobody should have to guess which way is out.
    const into = min(0, this.fwd.dot(C)), go = this.fwd.clone().addScaledVector(C, -into * 1.5 + 0.35); go.y = max(go.y, 0.28);
    this.face(go.normalize());
    for (let i = 0; i < 12 && this.solid(p, 2, B) > 1.5; i++) p.y += 6;
  }

  // -------------------------------------------------------------- the guns

  /** What the sights are on: the nearest to the middle of them, and near ones before far ones. */
  private aimFor(): void {
    const p = this.world.at; let best: Target | null = null, least = Infinity;
    for (const t of this.targets) {
      if (!t.alive || t.shut) continue;
      const d = A.subVectors(t.at, p).length(), off = acos(clamp(A.dot(this.fwd) / (d || 1), -1, 1));
      if (d > FAR || off > 0.42) continue;
      const score = off * 3 + d / 900 - (t === this.lock ? 0.12 : 0) + (t.keg ? 0.5 : 0);
      if (score < least) { least = score; best = t; }
    }
    this.lock = best;
  }
  /** Where a shot has to go to meet it. */
  lead(t: Target, from: V3, speed: number, out: V3): V3 { const d = t.at.distanceTo(from) / speed; out.copy(t.at).addScaledVector(t.vel, d); return out.addScaledVector(t.vel, (out.distanceTo(from) / speed) - d); }

  private shoot(dt: number, fire: boolean, rocket: boolean): void {
    const a = this.arms, p = this.world.at;
    a.heat = max(0, a.heat - (a.jammed ? 38 : 24) * dt); a.firing = false;
    if (a.jammed && a.heat < 30) a.jammed = false;
    if (a.rockets < STOCK && (a.next += dt / RELOAD) >= 1) { a.next = 0; a.rockets++; }
    if (fire && !a.jammed && this.time > this.nextShot) {
      this.nextShot = this.time + 0.075; a.firing = true; a.heat += 2.9;
      if (a.heat >= 100) { a.heat = 100; a.jammed = true; this.world.say('⚠ GUNS TOO HOT'); }
      const side = V(cos(this.yaw), 0, -sin(this.yaw)).multiplyScalar((this.barrel = -this.barrel) * 0.55), from = p.clone().addScaledVector(this.fwd, 3.4).add(side).add(V(0, 0.5, 0)), to = this.fwd.clone(), t = this.lock;
      if (t) { // the pilot is good at this: near enough is as good as on it
        const q = this.lead(t, from, MUZZLE + this.speed, A).sub(from), d = q.length(), off = acos(clamp(q.dot(this.fwd) / d, -1, 1)), give = 0.09 + (t.r * 0.8) / d;
        if (off < give) to.lerp(q.divideScalar(d), 0.88).normalize();
      }
      to.x += (random() - 0.5) * 0.009; to.y += (random() - 0.5) * 0.009; to.z += (random() - 0.5) * 0.009;
      this.shots.push({ p: from, v: to.multiplyScalar(MUZZLE + this.speed), t: 0, ours: true, damage: 1, color: 0xffcf7a }); this.shots_.fired++;
      this.puffs.add('glow', from.x + this.fwd.x, from.y + this.fwd.y, from.z + this.fwd.z, this.fwd.x * this.speed, this.fwd.y * this.speed, this.fwd.z * this.speed, 0.06, 3.4, 2, 0xffb050);
    }
    if (!rocket || this.time < this.nextRocket || a.rockets < 1) return;
    this.nextRocket = this.time + 0.28; a.rockets--; this.barrel = -this.barrel;
    const from = p.clone().add(V(cos(this.yaw) * this.barrel * 2.6, -0.3, -sin(this.yaw) * this.barrel * 2.6));
    this.rockets.push({ p: from, v: this.fwd.clone().multiplyScalar(this.speed + 60), t: 0, to: this.lock });
    this.world.sound('launch', 0);
  }

  /** A shot of theirs, or of a friend. */
  bolt(from: V3, dir: V3, speed: number, ours = false, damage = 1): void { if (this.shots.length < 260) this.shots.push({ p: from.clone(), v: dir.clone().multiplyScalar(speed), t: 0, ours, damage, color: ours ? 0xffcf7a : 0x66ff7a }); }

  private fly_(dt: number): void {
    const me = this.world.at;
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i], was = A.copy(s.p); let gone = (s.t += dt) > (s.ours ? LIFE : 4.5);
      s.p.addScaledVector(s.v, dt);
      if (s.ours) {
        let hit: Target | null = null, near = 1.5;
        for (const t of this.targets) { if (!t.alive || t.shut || (t.keg && s.damage < 1)) continue; const d = swept(was, s.p, t.at, t.r + 2); if (d < near) { near = d; hit = t; } }
        if (hit) { gone = true; C.copy(was).lerp(s.p, near); this.ping(C, hit.keg ? 0xffb060 : 0xffe0a0); hit.hit(s.damage, C.clone()); if (s.damage === 1) this.shots_.struck++; }
        else if (this.armour(s.p, was)) { gone = true; this.ping(s.p, 0xc8d4dc); }
      } else if (!this.done && swept(was, s.p, me, 3) <= 1) { gone = true; this.wound(false); }
      if (!gone && s.p.y < this.roof && s.p.y < this.top(s.p.x, s.p.z, s.p.y)) { gone = true; if (!s.ours) this.landed(s.p); else this.puffs.add('smoke', s.p.x, s.p.y + 1, s.p.z, 0, 5, 0, 0.8, 1.5, 5, 0x8a7c68, 1); }
      if (gone) { this.shots.splice(i, 1); continue; }
      const l = s.ours ? 15 : 9; B.copy(s.p).addScaledVector(s.v, -min(l / s.v.length(), s.t));
      this.lines.add('tracer', B, s.p, s.ours ? 0.35 : 1.1, s.ours ? 0.45 : 1.5, s.color, s.ours ? 1.3 : 1.6);
    }
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i], t = r.to?.alive && !r.to.shut ? r.to : null, v = min(300, r.v.length() + 260 * dt); let gone = (r.t += dt) > 5;
      const dir = D.copy(r.v).normalize();
      if (t && r.t > 0.15) { this.lead(t, r.p, v, A).sub(r.p).normalize(); const off = acos(clamp(A.dot(dir), -1, 1)); if (off > 1e-3) dir.lerp(A, min(1, (3.1 * dt) / off)).normalize(); }
      const was = A.copy(r.p); r.v.copy(dir).multiplyScalar(v); r.p.addScaledVector(r.v, dt);
      for (const q of this.targets) if (!gone && q.alive && !q.shut && swept(was, r.p, q.at, q.r + 2) <= 1) { gone = true; }
      if (!gone && (this.armour(r.p, was) || (r.p.y < this.roof && r.p.y < this.top(r.p.x, r.p.z, r.p.y)))) gone = true;
      if (gone) { this.rockets.splice(i, 1); this.blast(r.p.clone(), 1.1, 24, 11); continue; }
      this.lines.add('tracer', B.copy(r.p).addScaledVector(dir, -9), r.p, 0.6, 1.1, 0xff9a40, 2);
      this.puffs.add('smoke', r.p.x, r.p.y, r.p.z, -dir.x * 12, -dir.y * 12, -dir.z * 12, 0.8, 0.6, 2.6, 0x8f8a82, 1.5);
      this.puffs.add('fire', r.p.x - dir.x * 2, r.p.y - dir.y * 2, r.p.z - dir.z * 2, -dir.x * 20, -dir.y * 20, -dir.z * 20, 0.14, 1.4, 0.6, 0xffa030);
    }
  }
  private ping(at: V3, color: number): void { for (let i = 0; i < 4; i++) this.puffs.add('spark', at.x, at.y, at.z, (random() - 0.5) * 46, random() * 26, (random() - 0.5) * 46, 0.3 + random() * 0.25, 0.9, 0.1, color); this.puffs.add('glow', at.x, at.y, at.z, 0, 0, 0, 0.1, 5, 2, color); }

  // -------------------------------------------------------------- fire and noise

  burst(kind: Puff, at: V3, n: number, speed: number, life: number, size0: number, size1: number, color: number, drag = 0, up = 0): void {
    for (let i = 0; i < n; i++) { const a = random() * PI * 2, c = random() * 2 - 1, s = Math.sqrt(1 - c * c), v = speed * (0.35 + 0.65 * random()); this.puffs.add(kind, at.x, at.y, at.z, cos(a) * s * v, c * v + up, sin(a) * s * v, life * (0.6 + random() * 0.6), size0, size1 * (0.7 + random() * 0.6), color, drag); }
  }
  /** An explosion; `damage` is what it does to everything of theirs within `reach`. */
  blast(at: V3, size: number, reach = 0, damage = 0): void {
    const d = at.distanceTo(this.world.at);
    this.burst('fire', at, ceil(7 + size * 4), 17 * size, 0.75 + size * 0.18, 5 * size, 15 * size, 0xff8a30, 2.4);
    this.burst('smoke', at, ceil(4 + size * 3), 11 * size, 2.6 + size * 0.7, 6 * size, 24 * size, 0x4a423c, 1.3, 5 * size);
    this.burst('spark', at, ceil(9 + size * 5), 58 * Math.sqrt(size), 1.1, 1.1 * size, 0.2, 0xffc860);
    this.puffs.add('glow', at.x, at.y, at.z, 0, 0, 0, 0.24, 46 * size, 80 * size, 0xffb870);
    this.light(at, 95 * size + 60, 0xff9a48, 2.6, 2.6);
    this.world.sound('bang', clamp(1.25 * size * exp(-d / 480), 0.04, 1.6));
    if (d < 90 * size) this.jolt(min(1, size * 0.5) * (1 - d / (90 * size)));
    if (reach) for (const t of [...this.targets]) if (t.alive && !t.shut && t.at.distanceTo(at) < (t.keg ? min(reach, 75) : reach) + t.r) t.hit(damage, at);
  }
  /** Something bright: what stands round about is lit by it. */
  light(at: V3, r: number, color: number, power: number, fade: number): void { this.fires.push({ at: at.clone(), r, color: new THREE.Color(color), power, fade }); if (this.fires.length > 40) this.fires.shift(); }
  blaze(at: V3, size: number, long: number, smoke = 1): void { this.blazes.push({ at: at.clone(), size, until: this.time + long, next: 0, smoke }); if (this.blazes.length > 46) this.blazes.shift(); }

  private burn(dt: number): void {
    const p = this.world.at;
    this.blazes = this.blazes.filter((b) => b.until > this.time);
    for (const b of this.blazes) {
      if (this.time < b.next) continue;
      const d = b.at.distanceTo(p), k = d > 1400 ? 3 : d > 700 ? 1.7 : 1, s = b.size * min(1, (b.until - this.time) / 5);
      b.next = this.time + 0.13 * k * (0.7 + random() * 0.6);
      const x = b.at.x + (random() - 0.5) * s * 1.6, z = b.at.z + (random() - 0.5) * s * 1.6;
      this.puffs.add('fire', x, b.at.y, z, (random() - 0.5) * 3, 6 + s * 0.6, (random() - 0.5) * 3, 0.9 + random() * 0.5, s * 0.9 * k ** 0.5, s * 0.5, 0xff8228);
      if (b.smoke && random() < 0.5) this.puffs.add('smoke', x, b.at.y + s * 0.7, z, 2, 9 + random() * 4, 0, 6 + random() * 3, s * 0.9, s * 4.2, 0x2c2825, 0.25);
    }
    for (const f of this.fires) f.power *= exp(-f.fade * dt);
    this.fires = this.fires.filter((f) => f.power > 0.04);
  }
  /** The brightest of all that burns, as the walls see it. */
  private shine(): void {
    const p = this.world.at, all = [...this.fires.map((f) => ({ at: f.at, r: f.r, c: f.color, k: f.power })), ...this.blazes.map((b) => ({ at: b.at, r: 30 + b.size * 6, c: EMBER, k: (0.75 + 0.25 * sin(this.time * 13 + b.at.x)) * min(1, (b.until - this.time) / 5) }))];
    for (const f of all) f.k = f.k > 0 ? f.k : 0;
    all.sort((a, b) => b.k * b.r / (80 + b.at.distanceTo(p)) - a.k * a.r / (80 + a.at.distanceTo(p)));
    for (let i = 0; i < HOT; i++) { const f = all[i], u = town.uHot.value[i], c = town.uHotC.value[i]; if (f) { u.set(f.at.x, f.at.y + 4, f.at.z, f.r); c.copy(f.c).multiplyScalar(f.k); } else { u.set(0, -1e4, 0, 1); c.setRGB(0, 0, 0); } }
  }

  // -------------------------------------------------------------- what the pilot sees

  watch(cam: THREE.PerspectiveCamera, dt: number): void {
    const p = this.world.at;
    this.chase(cam, dt, p, (x, y, z) => y < this.top(x, z, y) + 1.5, PACE.usual);
    if (this.shake) { const k = this.shake ** 2 * 1.1; cam.position.x += (random() - 0.5) * k; cam.position.y += (random() - 0.5) * k; }
    cam.updateMatrixWorld();
    this.overlay(cam);
  }

  /** Brackets round what there is to shoot at, arrows to what is out of sight, and the sight itself. */
  private overlay(cam: THREE.PerspectiveCamera): void {
    if (typeof document === 'undefined') return;
    const app = document.getElementById('app');
    if (!app) return;
    if (!this.sights) { this.sights = Object.assign(document.createElement('canvas'), { id: 'sights' }); this.sights.setAttribute('aria-hidden', 'true'); const under = app.querySelector('canvas'); if (under) under.after(this.sights); else app.prepend(this.sights); }
    const el = this.sights, W = app.clientWidth, H = app.clientHeight, k = min(window.devicePixelRatio || 1, 1.5);
    if (el.width !== Math.round(W * k) || el.height !== Math.round(H * k)) { el.width = Math.round(W * k); el.height = Math.round(H * k); }
    const c = el.getContext('2d')!, me = this.world.at, u = W < 700 ? 0.8 : 1;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, W, H);
    if (this.dark > 0.01) { c.fillStyle = `rgba(8, 9, 10, ${0.86 * this.dark})`; c.fillRect(0, 0, W, H); }
    if (this.mist > 0.01) { c.fillStyle = `rgba(190, 200, 203, ${0.8 * this.mist})`; c.fillRect(0, 0, W, H); }
    if (this.red > 0.01) { const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(196, 87, 74, 0)'); g.addColorStop(1, `rgba(196, 60, 44, ${0.55 * this.red})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (this.done) return;
    const at = (p: V3): { x: number; y: number; ahead: boolean } => { P.set(p.x, p.y, p.z, 1).applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix); const ahead = P.w > 0, w = abs(P.w) || 1e-3; return { x: (P.x / w * 0.5 + 0.5) * W, y: (-P.y / w * 0.5 + 0.5) * H, ahead }; };
    const scale = H / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)));
    c.lineJoin = 'round'; c.font = `700 ${11 * u}px system-ui, sans-serif`; c.textAlign = 'center';
    this.extra(c, at, u);
    const arrows: { a: number; d: number; color: string }[] = [];
    for (const t of this.targets) {
      if (!t.alive) continue;
      const d = t.at.distanceTo(me), q = at(t.at), on = t === this.lock, color = on ? '#e8a33d' : t.keg ? '#7fa8c9' : '#e07a66';
      if (!q.ahead || q.x < 14 || q.x > W - 14 || q.y < 40 || q.y > H - 14) { if (!t.keg && !t.shut) { const a = atan2((q.ahead ? 1 : -1) * (q.y - H / 2), (q.ahead ? 1 : -1) * (q.x - W / 2)); arrows.push({ a, d, color }); } continue; }
      if (t.keg ? d > 650 : d > (t.big ? 2600 : 1500)) continue;
      const s = clamp((t.r * scale) / d + 5, 9, 120), e = s * 0.42;
      c.globalAlpha = t.shut ? 0.35 : on ? 1 : clamp(1.2 - d / 1700, 0.45, 0.85); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = on ? 2.4 : 1.5;
      c.beginPath();
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(q.x + a * s, q.y + b * (s - e)); c.lineTo(q.x + a * s, q.y + b * s); c.lineTo(q.x + a * (s - e), q.y + b * s); }
      c.stroke();
      if (on || (t.big && !t.plain)) { c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 4; c.fillText(`${t.name}  ${Math.round(d / 10) * 10} m`, q.x, q.y - s - 7); c.shadowBlur = 0; }
      if ((on || t.hp < t.max) && !t.shut) { c.fillStyle = 'rgba(19, 28, 38, 0.8)'; c.fillRect(q.x - s, q.y + s + 5, s * 2, 4); c.fillStyle = color; c.fillRect(q.x - s, q.y + s + 5, s * 2 * clamp(t.hp / t.max, 0, 1), 4); }
      c.globalAlpha = 1;
    }
    // Arrows round the middle, for the nearest of those behind or beside.
    arrows.sort((a, b) => a.d - b.d);
    arrows.slice(0, 5).forEach(({ a, d, color }) => {
      const R = min(W, H) * 0.36, x = W / 2 + cos(a) * R * min(1.35, W / H), y = H / 2 + sin(a) * R, s = clamp(15 - d / 220, 7, 14) * u;
      c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = clamp(1.15 - d / 2600, 0.4, 0.95); c.fillStyle = color; c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.7, -s * 0.75); c.lineTo(-s * 0.3, 0); c.lineTo(-s * 0.7, s * 0.75); c.fill(); c.restore();
    });
    // The sight, where the guns point, and a ring where to aim at what moves.
    const g = at(A.copy(me).addScaledVector(this.fwd, 420)), hot = this.arms.jammed ? '#c4574a' : '#f4f8fb', r = 15 * u;
    if (g.ahead) {
      c.strokeStyle = hot; c.globalAlpha = 0.9; c.lineWidth = 1.8; c.beginPath(); c.arc(g.x, g.y, r, 0, 7);
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.moveTo(g.x + a * r, g.y + b * r); c.lineTo(g.x + a * r * 1.6, g.y + b * r * 1.6); }
      c.moveTo(g.x + 1.5, g.y); c.arc(g.x, g.y, 1.5, 0, 7); c.stroke();
      if (this.arms.heat > 25) { c.strokeStyle = this.arms.jammed ? '#c4574a' : '#e8a33d'; c.lineWidth = 3; c.beginPath(); c.arc(g.x, g.y, r + 5, -PI / 2, -PI / 2 + PI * 2 * this.arms.heat / 100); c.stroke(); }
      c.globalAlpha = 1;
    }
    const t = this.lock;
    if (t && t.vel.lengthSq() > 90 && t.at.distanceTo(me) < 640) { const q = at(this.lead(t, me, MUZZLE + this.speed, A)); if (q.ahead) { c.strokeStyle = '#e8a33d'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y, 6 * u, 0, 7); c.stroke(); } }
  }

  close(): void { super.close(); this.sights?.remove(); this.sights = null; }
}
const EMBER = new THREE.Color(0xff7a2c);

/** When, from 0 to 1, something that goes from `a` to `b` comes within `r` of a place; more than 1 if it does not. */
export function swept(a: V3, b: V3, at: V3, r: number): number {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = dx * dx + dy * dy + dz * dz, t = l ? clamp(((at.x - a.x) * dx + (at.y - a.y) * dy + (at.z - a.z) * dz) / l, 0, 1) : 0;
  return hypot(a.x + dx * t - at.x, a.y + dy * t - at.y, a.z + dz * t - at.z) < r ? t : 2;
}

import * as THREE from 'three';
import type { Target } from './hunter';
import { bone } from './queen';
import { Mason } from './scenery/mason';
import { dials, leg, type Dials } from './scenery/martian';
import type { Boss, Ray, War } from './war';

/** A machine with eight legs that comes out of the river, walks through the streets, and climbs the tallest building there is. */

const { PI, abs, atan2, cos, exp, hypot, max, min, random, sin } = Math;
const { clamp, smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), C = V(), D = V(), E = V(), M = new THREE.Matrix4(), UP = V(0, 1, 0);

const BOIL: readonly (readonly [number, number, number])[] = [[0, 17, 15], [-13, 12, 24], [13, 12, 24], [-9, 14, 38], [9, 14, 38]], LOW = 26, SPEED = 13, CLIMB = 3.1;
const BRONZE = 0x8a6a3e, DARK = 0x3c3a34, GREEN = 0x7dff8a;

/** All of it but the legs, in metres; its front is -z and its back is up. */
function body(): THREE.BufferGeometry {
  const m = new Mason(), part = (x: number, y: number, z: number, a: number, b: number, c: number, color: number): void => { for (let i = 0; i < 10; i++) for (let j = 0; j < 20; j++) { const p = (u: number, v: number): [number, number, number] => { const s = sin(u * PI), q = v * PI * 2; return [x + sin(q) * s * a, y + cos(q) * s * b, z - cos(u * PI) * c]; }; const u0 = i / 10, u1 = (i + 1) / 10, v0 = j / 20, v1 = (j + 1) / 20; m.coat('metal', (i + (j >> 1)) % 5 ? color : 0x9a7844).quad(p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1), [[v0 * 4, u0 * 3], [v0 * 4, u1 * 3], [v1 * 4, u1 * 3], [v1 * 4, u0 * 3]]); } };
  part(0, 0, 25, 18, 15, 24, BRONZE); part(0, -1, -7, 12, 9, 14, 0x7a5d38); part(0, -2, -22, 8, 6.5, 9, DARK);
  for (const [x, y, z, r] of [[-4, 2, -28, 2.6], [4, 2, -28, 2.6], [-7, 0, -25, 1.8], [7, 0, -25, 1.8], [-2.6, 4.6, -26.4, 1.3], [2.6, 4.6, -26.4, 1.3]] as const) m.coat('glow', GREEN).ball(x, y, z, r, r, 10);
  for (const e of [-1, 1]) m.coat('metal', 0xb0a890).bar([e * 4, -5, -28], [e * 5.5, -13, -33], 1.6, 8, 1).bar([e * 5.5, -13, -33], [e * 2, -19, -31], 1, 8, 0.15).coat('metal', DARK).bar([e * 9, 2, 2], [e * 10, 13, 6], 1, 7, 1.3).coat('glow', 0x4fdc6c).ball(e * 10, 13.4, 6, 1.3, 1, 8);
  for (const [x, y, z] of BOIL) m.coat('metal', DARK).ball(x * 0.9, y - 3.6, z, 7.4, 4.4, 14);
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.6; m.coat('metal', 0xa88246).bar([sin(a) * 15, cos(a) * 12, 41], [sin(a) * 19, cos(a) * 17, 53], 0.9, 6, 0.1); }
  return m.geometry();
}

interface Leg { side: number; out: number; along: number; foot: V3; from: V3; to: V3; t: number; thigh: [V3, V3]; shin: [V3, V3] }
/** A tall building to climb: its middle, and its steps from the ground up. */
export interface Tower { x: number; z: number; steps: readonly (readonly [number, number, number])[] }

export class Spider implements Boss {
  readonly hub = V(); readonly girth = 78; readonly under = false;
  readonly core: Target; readonly rays: Ray[];
  private d = dials(5); private hd = dials(4); private shell: THREE.Mesh; private heart: THREE.Mesh;
  private boilers: { mesh: THREE.Mesh; d: Dials; target: Target; at: V3 }[];
  private legs: Leg[];
  private x = V(1, 0, 0); private y = V(0, 1, 0); private z = V(0, 0, 1); private turn = new THREE.Quaternion();
  private state: 'away' | 'rise' | 'walk' | 'climb' | 'top' | 'dying' | 'dead' = 'away'; private t = 0; private next = 0; private angle = PI / 2; private high = 0; private drop = 0; private peak: number;

  constructor(private war: War, private from: readonly [number, number], private tower: Tower, private prey: string) {
    const ball = (r: number, c: number): THREE.BufferGeometry => new Mason().coat('glow', c).ball(0, 0, 0, r, r, 14).coat('metal', 0x5b5548).turned(0, -r * 0.9, 0, [[r * 1.1, 0], [r * 1.25, r * 0.4], [r, r * 0.7]], 14).geometry(), b = ball(5.4, 0xffa640);
    this.shell = war.machine(body(), this.d); this.heart = war.machine(ball(8, 0xff7a3a), this.hd);
    this.rays = [0, 1].map((k) => war.makeRay(this.d, 20, k));
    this.boilers = BOIL.map((at) => { const d = dials(4), l = { mesh: war.machine(b, d), d, at: V(...at), target: war.aim('BOILER', 8, 22, true, (n: number) => this.hurt(l, n)) }; l.target.alive = false; l.target.plain = l.target.soft = true; return l; });
    this.core = war.aim('ITS HEART', 11, 90, true, (n) => this.hurtHeart(n)); this.core.alive = false; this.core.soft = true;
    this.legs = [-1, 1].flatMap((side) => [-30, -11, 11, 32].map((along, i) => ({ side, out: [35, 42, 42, 36][i], along, foot: V(), from: V(), to: V(), t: -1, thigh: [V(), V()] as [V3, V3], shin: [V(), V()] as [V3, V3] })));
    this.peak = tower.steps.reduce((n, s) => n + s[2], 0) - 22;
  }
  get up(): boolean { return this.shell.visible; }
  get dying(): boolean { return this.state === 'dying'; }
  private get left(): number { return this.boilers.filter((l) => l.target.alive).length; }
  text(): string { return this.state === 'dying' ? 'IT IS FALLING' : this.state === 'rise' ? 'OUT OF THE RIVER' : !this.left ? 'SHOOT ITS HEART, AT THE TAIL' : `${this.left} BOILERS LEFT${this.state === 'climb' ? ` · ${Math.round(this.high)} m UP` : ''}`; }

  start(): void {
    const { war } = this; this.state = 'rise'; this.t = 0; this.hub.set(this.from[0], -34, this.from[1]); this.point(A.set(this.tower.x - this.from[0], 0, this.tower.z - this.from[1]).normalize(), UP);
    for (const o of [this.shell, this.heart, ...this.boilers.map((l) => l.mesh), ...this.rays.map((r) => r.mesh)]) o.visible = true;
    for (const l of this.legs) this.home(l, l.foot); war.world.sound('howl', 1.2);
  }
  /** Which way is ahead, and which way its back is. */
  private point(ahead: V3, up: V3): void { this.z.copy(ahead).negate(); this.y.copy(up).addScaledVector(this.z, -up.dot(this.z)).normalize(); this.x.crossVectors(this.y, this.z); this.turn.setFromRotationMatrix(M.makeBasis(this.x, this.y, this.z)); }
  private local(x: number, y: number, z: number, out: V3): V3 { return out.copy(this.hub).addScaledVector(this.x, x).addScaledVector(this.y, y).addScaledVector(this.z, z); }

  /** How far the wall is from the middle of the tower, that way and that high. */
  private wall(a: number, y: number): number { let h = 0, w = this.tower.steps[0]; for (const s of this.tower.steps) { w = s; h += s[2]; if (y < h) break; } return min(w[0] / 2 / max(1e-3, abs(sin(a))), w[1] / 2 / max(1e-3, abs(cos(a)))); }
  private home(l: Leg, out: V3): V3 {
    this.local(l.side * l.out, 0, l.along, out); const { x, z } = this.tower, a = atan2(out.x - x, out.z - z), w = this.wall(a, out.y);
    if ((this.state === 'climb' || this.state === 'top') && out.y > 14) return out.set(x + sin(a) * w, out.y, z + cos(a) * w);
    return out.setY(this.war.city.level(out.x, out.z));
  }

  private hurt(l: Spider['boilers'][number], n: number): void {
    const { war } = this; l.target.hp -= n; l.d.uFlash.value = 1; if (l.target.hp > 0) return;
    l.target.alive = false; l.mesh.visible = false; war.blast(l.target.at.clone(), 2.8); war.jolt(0.4); war.world.sound('howl', 1); this.d.uHurt.value = min(0.8, this.d.uHurt.value + 0.16);
    const left = this.left; war.world.earn(1500, left ? `💥 A BOILER IS GONE, ${left} LEFT  +1500` : '💥 IT IS LOSING STEAM! SHOOT ITS HEART, AT THE TAIL  +1500', 'lungs');
    if (left === 3 || left === 1) { const out = this.y.clone().addScaledVector(UP, 0.4).normalize(); for (let i = 0; i < 3; i++) war.hatch(l.target.at.clone().addScaledVector(out, 16 + i * 15), out); }
    if (!left) { this.core.alive = true; war.drop(); }
  }
  private hurtHeart(n: number): void {
    const { war } = this; this.core.hp -= n; this.hd.uFlash.value = 1; this.d.uHurt.value = 0.5 + 0.5 * (1 - this.core.hp / this.core.max); if (this.core.hp > 0) return;
    this.core.alive = false; war.world.bar(null, 0); war.world.sound('howl', 1.3); war.world.earn(10000, this.high > 60 ? '🕷️ IT HAS LOST ITS GRIP!  +10 000' : '🕷️ IT IS DOWN!  +10 000', 'queens');
    this.state = 'dying'; this.t = 0; this.drop = 0; for (const m of war.mantas) if (m.target.alive) war.hurtManta(m, 99);
  }

  run(dt: number): void {
    const { war, hub, tower } = this, w = war.world, me = w.at; if (this.state === 'away') return;
    this.t += dt; for (const d of [this.d, this.hd, ...this.boilers.map((l) => l.d)]) d.uFlash.value = max(0, d.uFlash.value - dt * 6);
    const living = this.state === 'walk' || this.state === 'climb' || this.state === 'top';
    if (this.state === 'rise') {
      hub.y = -34 + (34 + LOW) * smoothstep(this.t, 0, 6.5); war.jolt(0.25 * exp(-me.distanceTo(hub) / 900));
      for (let i = 0; i < 4; i++) { const a = random() * 7, r = 20 + random() * 34; war.puffs.add('spray', hub.x + sin(a) * r, -2, hub.z + cos(a) * r, sin(a) * 8, 20 + random() * 26, cos(a) * 8, 2, 6, 20, 0x8fa4aa); }
      if (this.t > 6.6) { this.state = 'walk'; this.t = 0; for (const l of this.boilers) l.target.alive = true; w.say('🕷️ IT IS MAKING FOR THE TALLEST TOWER. SHOOT THE BOILERS ON ITS BACK'); w.sound('howl', 1.2); this.rays.forEach((r, i) => { r.next = war.time + 2.5 + i * 2; }); this.next = war.time + 8; }
    } else if (this.state === 'walk') {
      const dx = tower.x - hub.x, dz = tower.z - hub.z, d = hypot(dx, dz), near = this.wall(atan2(-dx, -dz), LOW) + 34, lean = 0.05 * sin(this.t * 2.4);
      if (d > near) { hub.x += (dx / d) * SPEED * dt; hub.z += (dz / d) * SPEED * dt; hub.y = LOW + 8 * clamp(war.city.shore(hub.x, hub.z) / 60, 0, 1) + sin(this.t * 2.4) * 0.8; this.point(A.set(dx / d, lean * 0.4, dz / d).normalize(), UP); }
      else { this.state = 'climb'; this.t = 0; this.angle = atan2(-dx, -dz); this.high = hub.y; w.say('🕷️ IT IS CLIMBING! DO NOT LET IT GET TO THE TOP'); }
      if (random() < dt * 5) war.scorch(hub.x + (random() - 0.5) * 70, hub.z + (random() - 0.5) * 70, true);
    } else if (living) {
      if (this.state === 'climb') { this.high = min(this.peak, this.high + CLIMB * dt * smoothstep(this.t, 0, 5)); this.angle += dt * 0.055; if (this.high >= this.peak) { this.state = 'top'; w.say('🕷️ IT IS AT THE TOP!'); w.sound('howl', 1.4); } } else this.angle += dt * 0.12;
      const k = smoothstep(this.t, 0, 5), a = this.angle, r = this.wall(a, this.high) + 34 - 12 * k; A.set(tower.x + sin(a) * r, this.high, tower.z + cos(a) * r); hub.lerp(A, min(1, dt * 2.4));
      if (this.state === 'climb' || k < 1) this.point(B.set(-sin(a) * (1 - k), k, -cos(a) * (1 - k)).normalize(), C.set(sin(a) * k, 1 - k, cos(a) * k).normalize());
      const l = war.landmark(this.prey); if (l.whole > 0) war.harm(l, dt * (this.state === 'top' ? 0.011 : 0.0035)); if (random() < dt * 3) { A.copy(this.legs[Math.floor(random() * 8)].foot); war.burst('smoke', A, 4, 12, 1.4, 3, 11, 0x8a7a66, 1.1, 2); war.burst('spark', A, 3, 24, 0.7, 1, 0.2, 0xffd890); }
    } else if (this.state === 'dying') {
      this.d.uPower.value = max(0, 1.4 - this.t * 0.4) * (0.5 + random()); if (random() < dt * 9) war.blast(this.local((random() - 0.5) * 30, random() * 14, random() * 44 - 10, V()), 1.5 + random());
      if (this.t > 1.5) { const floor = war.city.level(hub.x, hub.z) + 9; this.drop += 34 * dt; hub.y = max(floor, hub.y - this.drop * dt); hub.x += sin(this.angle) * dt * (this.high > 60 ? 13 : 0); hub.z += cos(this.angle) * dt * (this.high > 60 ? 13 : 0); if (hub.y > floor) this.turn.multiply(Q2.setFromAxisAngle(A.set(1, 0, 0.3).normalize(), dt * (this.high > 60 ? 0.9 : 0.1)));
        M.makeRotationFromQuaternion(this.turn).extractBasis(this.x, this.y, this.z);
        if (hub.y <= floor) { this.state = 'dead'; this.d.uPower.value = 0; const p = hub.clone(); war.blast(p, 7); war.light(p, 900, 0xd8ffb0, 5, 0.8); war.jolt(1); war.burst('smoke', p, 60, 46, 5, 14, 60, 0x8a7a66, 0.9, 12); for (let i = 0; i < 5; i++) { war.blaze(V(p.x + (random() - 0.5) * 60, war.city.level(p.x, p.z) + 8, p.z + (random() - 0.5) * 60), 15, 70); war.scorch(p.x + (random() - 0.5) * 90, p.z + (random() - 0.5) * 90, true); } war.soon(1.6, () => war.win()); } }
    }
    if (living) {
      const busy = this.rays.some((r) => r.state !== 'idle' && r.prey === 'me'), prey = war.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(hub) - b.at.distanceTo(hub))[0] ?? war.city.landmarks[0];
      for (const r of this.rays) if (r.state === 'idle' && war.time > r.next) { if (busy) r.next = war.time + 1; else war.choose(r, hub, prey); break; }
      if (war.time > this.next && me.distanceTo(hub) < 560) { this.next = war.time + 8; const from = this.local(0, 16, 4, V()), to = A.copy(me).addScaledVector(war.forward, war.speed * 1.1).sub(from).normalize().clone(), r = V(-to.z, 0, to.x).normalize(), u = r.clone().cross(to); for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2; war.bolt(from, D.copy(to).addScaledVector(r, sin(a) * 0.09).addScaledVector(u, cos(a) * 0.09).normalize(), 130); } w.sound('zap', 0.8); }
      if (this.left) w.bar('THE SPIDER', this.boilers.reduce((n, l) => n + (l.target.alive ? l.target.hp / l.target.max : 0), 0) / 5); else w.bar('ITS HEART', this.core.hp / this.core.max);
      if (this.d.uHurt.value > 0.2 && random() < dt * 6) { this.local((random() - 0.5) * 20, 12, 16 + random() * 24, A); war.puffs.add('smoke', A.x, A.y, A.z, 0, 9, 0, 5, 7, 30, 0xb8b4aa, 0.3); }
    }
    this.walk(dt);
    this.shell.position.copy(hub); this.shell.quaternion.copy(this.turn);
    for (const l of this.boilers) { l.mesh.position.copy(this.local(l.at.x, l.at.y, l.at.z, l.target.at)); l.mesh.quaternion.copy(this.turn); l.d.uPower.value = 0.9 + 0.4 * sin(war.time * 4 + l.at.x); l.target.vel.copy(this.y).multiplyScalar(0); }
    this.heart.position.copy(this.local(0, -2, 48, this.core.at)); this.heart.quaternion.copy(this.turn); this.hd.uPower.value = this.core.alive ? 0.9 + 0.6 * sin(war.time * 5) ** 2 : 0.15;
    this.rays.forEach((r, i) => war.runRay(r, dt, this.local((i - 0.5) * 17, 3, -19, A), this.turn, 20, living, this.d));
  }

  private walk(dt: number): void {
    const { war } = this, gone = this.state === 'dying' || this.state === 'dead'; let busy = this.legs.filter((l) => l.t >= 0).length;
    const order = this.legs.map((l) => ({ l, d: this.home(l, A).distanceTo(l.foot) })).sort((a, b) => b.d - a.d);
    for (const { l, d } of order) if (!gone && l.t < 0 && busy < 4 && d > 11) { l.t = 0; l.from.copy(l.foot); busy++; }
    for (const l of this.legs) {
      if (gone) { this.local(l.side * 20, -6, l.along * 0.8, A); l.foot.lerp(A, min(1, dt * 3)); l.foot.y = max(l.foot.y, -4); } else if (l.t >= 0) { l.t += dt / 0.55; this.home(l, l.to); const t = smoothstep(min(1, l.t), 0, 1); l.foot.lerpVectors(l.from, l.to, t).addScaledVector(this.y, sin(min(1, l.t) * PI) * 13); if (l.t >= 1) { l.t = -1; l.foot.copy(l.to); if (this.state === 'walk') war.thud(l.foot, 1.3); } }
      this.local(l.side * 9, -3, l.along * 0.36 - 5, B); E.copy(this.y).addScaledVector(this.x, l.side * 0.35);
      leg(B.clone(), l.foot, E, 27, 48, 2.3, 0, war.limbs.add, l.thigh, l.shin);
    }
  }

  solid(p: V3, r: number, out: V3, deep: number): number {
    if (this.hub.distanceTo(p) > 130) return deep;
    for (const l of this.legs) { deep = bone(p, r, l.thigh[0], l.thigh[1], 2.4, out, deep); deep = bone(p, r, l.shin[0], l.shin[1], 2.1, out, deep); }
    return bone(p, r, this.local(0, 0, 14, C).clone(), this.local(0, 0, 36, D).clone(), 16, out, bone(p, r, this.local(0, -1, -22, C).clone(), this.local(0, -1, 0, D).clone(), 9, out, deep));
  }
  armour(p: V3, from: V3): boolean { if (this.hub.distanceToSquared(p) > 8100) return false; for (let i = 0; i <= 2; i++) { A.copy(from).lerp(p, i / 2); this.local(0, 0, 25, B); if (A.distanceTo(B) < 15 || A.distanceTo(this.local(0, -1, -8, B)) < 9) { if (random() < 0.05) this.war.world.sound('clack', 0); return true; } } return false; }
}
const Q2 = new THREE.Quaternion();

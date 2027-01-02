import * as THREE from 'three';
import type { Target } from './hunter';
import { Mason } from './scenery/mason';
import { dials, type Dials } from './scenery/martian';
import type { Landmark } from './scenery/city';
import type { Boss, Ray, War } from './war';

/** The ship they all came from: three hundred metres across. It goes from one great building to the next and burns straight down. */

const { PI, abs, cos, hypot, max, min, random, sin } = Math;
const { smoothstep } = THREE.MathUtils;
type V3 = THREE.Vector3;
const V = (x = 0, y = 0, z = 0): V3 => new THREE.Vector3(x, y, z);
const A = V(), B = V(), D = V(), UP = V(0, 1, 0), Q = new THREE.Quaternion(), R = 150, HIGH = 262, PORTS = 8;

/** Half as thick as it is there, over and under its edge. */
const above = (d: number): number => (d < 48 ? 40 - 12 * (d / 48) ** 2 : 28 * (1 - ((d - 48) / (R - 48)) ** 1.5) + 3), below = (d: number): number => (d < 30 ? 23 : 23 * (1 - ((d - 30) / (R - 30)) ** 1.6) + 3);

function ship(): THREE.BufferGeometry {
  const m = new Mason(), ring = (r0: number, r1: number, n: number, f: (d: number) => number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const d = r0 + (r1 - r0) * (i / n); return [d, f(d)] as [number, number]; });
  m.coat('metal', 0x8d979b).turned(0, 0, 0, ring(26, R, 9, (d) => -below(d)), 72).coat('metal', 0x9aa4a8).turned(0, 0, 0, ring(R, 48, 8, above), 72).coat('metal', 0xa88246).turned(0, 0, 0, [[R - 1, -3.6], [R + 4, -1.5], [R + 4, 1.5], [R - 1, 3.6]], 72).coat('metal', 0x7d878b).turned(0, 0, 0, ring(48, 0, 7, above), 48);
  m.coat('glow', 0xbfffd0).turned(0, 0, 0, [[47.5, 27.4], [49.6, 28.6], [47.6, 30.4]], 48).coat('metal', 0x3c3a34).turned(0, 0, 0, [[17, -23], [19, -28], [26, -26], [27, -22.6]], 36);
  for (const [r, n, s] of [[62, 20, 1.5], [96, 30, 1.7], [128, 40, 1.5]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; m.coat('glow', i % 5 ? 0x7dff8a : 0xfff0b0).ball(sin(a) * r, -below(r) - 0.2, cos(a) * r, s, s * 0.6, 7); }
  for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * PI * 2, s = sin(a), c = cos(a); m.coat('metal', i % 2 ? 0x6d777b : 0xa88246).bar([s * 30, -25, c * 30], [s * 142, -below(142) - 1, c * 142], 1.5, 6, 0.9).bar([s * 52, above(52), c * 52], [s * 144, above(144) + 0.4, c * 144], 1.3, 6, 0.7); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; m.coat('metal', 0x8d979b).bar([sin(a) * 16, 37, cos(a) * 16], [sin(a) * 20, 62, cos(a) * 20], 1.4, 6, 0.2).coat('glow', 0x7dff8a).ball(sin(a) * 20, 62.6, cos(a) * 20, 1.2, 1.2, 7); }
  return m.geometry();
}

interface Port { mesh: THREE.Mesh; d: Dials; target: Target; a: number }

export class Mothership implements Boss {
  readonly hub = V(0, 900, 0); readonly girth = 176; readonly under = true; readonly core: Target; readonly rays: Ray[];
  private d = dials(7); private hd = dials(4); private hull: THREE.Mesh; private heart: THREE.Mesh; private iris: THREE.Group; private ports: Port[];
  private state: 'away' | 'rise' | 'fight' | 'open' | 'dying' | 'dead' = 'away'; private t = 0; private spun = 0; private turn = new THREE.Quaternion(); private next = 0; private brood = 0; private fall = 0; private wide = 0; private drill = -1; private nextDrill = 0; private goal: Landmark | null = null; private burnt = 0;

  /** `grave` is where it goes down: in the river. */
  constructor(private war: War, private from: readonly [number, number], private order: readonly string[], private grave: readonly [number, number]) {
    this.hull = war.machine(ship(), this.d); this.heart = war.machine(new Mason().coat('metal', 0x5b5548).cyl(0, 6, 0, 4, 34, 12).turned(0, 4, 0, [[11.6, -2], [13.4, 1], [9, 6], [4, 9]], 20).coat('glow', 0xff7a3a).ball(0, 0, 0, 12, 10, 18).coat('glow', 0xfff0b0).ball(0, -6, 0, 5, 5, 10).geometry(), this.hd);
    this.iris = new THREE.Group(); for (let i = 0; i < 6; i++) { const g = new THREE.Group(), a0 = (i / 6) * PI * 2, a1 = ((i + 1) / 6) * PI * 2, q = war.machine(new Mason().coat('metal', 0xa88246).quad([0, -28.5, 0], [sin(a1) * 18, -27, cos(a1) * 18], [sin((a0 + a1) / 2) * 20, -27, cos((a0 + a1) / 2) * 20], [sin(a0) * 18, -27, cos(a0) * 18]).geometry(), this.d); q.visible = true; g.add(q); this.iris.add(g); } this.iris.visible = false; war.city.root.add(this.iris);
    const g = new Mason().coat('glow', 0xffa640).ball(0, 0, 0, 7, 6, 14).coat('metal', 0x5b5548).turned(0, 1, 0, [[7.2, -2], [9.4, 0], [9, 4], [5, 6]], 14).geometry(); this.ports = Array.from({ length: PORTS }, (_, i) => { const d = dials(4), l: Port = { mesh: war.machine(g, d), d, a: (i / PORTS) * PI * 2, target: war.aim('GENERATOR', 11, 15, true, (n: number) => this.hurt(l, n)) }; l.target.alive = false; l.target.plain = l.target.soft = true; return l; });
    this.core = war.aim('THE REACTOR', 16, 60, true, (n) => this.hurtHeart(n)); this.core.alive = false; this.core.soft = true; this.rays = [0, 1].map((k) => war.makeRay(this.d, 22, k));
  }
  get up(): boolean { return this.hull.visible; }
  get dying(): boolean { return this.state === 'dying'; }
  private get left(): number { return this.ports.filter((l) => l.target.alive).length; }
  text(): string { return this.state === 'rise' ? 'IT IS COMING DOWN' : this.state === 'fight' ? `${this.left} GENERATORS LEFT` : this.state === 'open' ? 'FLY UNDER IT, AND SHOOT THE REACTOR' : 'IT IS FALLING'; }
  start(): void { this.state = 'rise'; this.t = 0; this.hub.set(this.from[0], 900, this.from[1]); for (const o of [this.hull, this.heart, this.iris, ...this.ports.map((l) => l.mesh), ...this.rays.map((r) => r.mesh)]) o.visible = true; this.war.world.sound('howl', 1.3); }

  private hurt(l: Port, n: number): void {
    const { war } = this; l.target.hp -= n; l.d.uFlash.value = 1; if (l.target.hp > 0) return; l.target.alive = false; l.mesh.visible = false; war.blast(l.target.at.clone(), 3); war.jolt(0.4); war.world.sound('howl', 1); this.d.uHurt.value = min(0.75, this.d.uHurt.value + 0.09);
    const left = this.left; war.world.earn(1500, left ? `💥 A GENERATOR IS GONE, ${left} LEFT  +1500` : '💥 ALL GENERATORS GONE! THE HATCH IS OPEN: FLY UNDER IT  +1500', 'lungs'); if (!left) { this.state = 'open'; this.t = 0; this.core.alive = true; this.drill = -1; this.nextDrill = war.time + 9; war.drop(); } else if (left === 4) war.drop();
  }
  private hurtHeart(n: number): void { const { war } = this; this.core.hp -= n; this.hd.uFlash.value = 1; this.d.uHurt.value = 0.5 + 0.5 * (1 - this.core.hp / this.core.max); if (this.core.hp > 0) return; this.core.alive = false; this.state = 'dying'; this.t = 0; this.fall = 0; this.drill = -1; war.world.bar(null, 0); war.world.sound('howl', 1.4); war.world.earn(10000, '🛸 THE REACTOR IS OUT! GET AWAY FROM UNDER IT  +10 000', 'queens'); for (const m of war.mantas) if (m.target.alive) war.hurtManta(m, 99); }

  run(dt: number): void {
    const { war, hub } = this, w = war.world, me = w.at; if (this.state === 'away') return; this.t += dt; for (const d of [this.d, this.hd, ...this.ports.map((l) => l.d)]) d.uFlash.value = max(0, d.uFlash.value - dt * 6);
    const living = this.state === 'fight' || this.state === 'open', slow = this.state === 'dying' ? max(0, 1 - this.t / 7) : this.state === 'dead' ? 0 : 1; this.spun += dt * 0.07 * slow; let tilt = 0.02 * sin(war.time * 0.4);
    if (this.state === 'rise') { hub.y = HIGH + 638 * (1 - smoothstep(this.t, 0, 9)); war.jolt(0.14); if (this.t > 9.2) { this.state = 'fight'; for (const l of this.ports) l.target.alive = true; w.say('🛸 THE MOTHERSHIP! SHOOT THE EIGHT AMBER GENERATORS UNDER ITS RIM'); this.rays.forEach((r, i) => { r.next = war.time + 3 + i * 2.4; }); this.next = war.time + 9; this.brood = war.time + 12; this.nextDrill = war.time + 7; } }
    else if (living) {
      if (!this.goal || this.goal.whole <= 0) this.goal = this.order.map((id) => war.landmark(id)).find((l) => l.whole > 0) ?? null;
      if (this.goal) { const dx = this.goal.at.x - hub.x, dz = this.goal.at.z - hub.z, d = hypot(dx, dz), v = this.drill >= 0 ? 0 : 15 * dt; if (d > 8) { hub.x += (dx / d) * v; hub.z += (dz / d) * v; } } hub.y = HIGH + 3 * sin(war.time * 0.5);
      const near = war.city.landmarks.filter((l) => l.worth && l.whole > 0).sort((a, b) => a.at.distanceTo(hub) - b.at.distanceTo(hub))[0] ?? war.city.landmarks[0], busy = this.rays.some((r) => r.state !== 'idle' && r.prey === 'me');
      for (const r of this.rays) if (r.state === 'idle' && war.time > r.next) { if (busy) r.next = war.time + 1; else war.choose(r, hub, near); break; }
      if (war.time > this.next && me.distanceTo(hub) < 620) { this.next = war.time + 8; for (let k = 0; k < 14; k++) { const a = (k / 14) * PI * 2; A.set(hub.x + sin(a) * 140, hub.y - 5, hub.z + cos(a) * 140); war.bolt(A, D.copy(me).addScaledVector(war.forward, war.speed * 1.2).sub(A).normalize().addScaledVector(B.set(sin(a), 0, cos(a)), 0.1).normalize(), 130); } w.sound('zap', 0.8); }
      if (war.time > this.brood) { this.brood = war.time + (this.state === 'open' ? 40 : 20); if (war.mantas.filter((m) => m.target.alive).length < 4) for (let i = 0; i < 2; i++) { const a = random() * 7; war.hatch(V(hub.x + sin(a) * 168, hub.y, hub.z + cos(a) * 168), V(sin(a), 0.1, cos(a)).normalize()); } }
      this.burn(dt);
      if (this.left) w.bar('THE MOTHERSHIP', this.ports.reduce((n, l) => n + (l.target.alive ? l.target.hp / l.target.max : 0), 0) / PORTS); else w.bar('THE REACTOR', this.core.hp / this.core.max);
    } else if (this.state === 'dying') {
      this.d.uPower.value = max(0, 1.4 - this.t * 0.2) * (0.5 + random()); tilt = min(0.3, this.t * 0.035); if (random() < dt * 11) { const a = random() * 7, r = random() * 140; war.blast(V(hub.x + sin(a) * r, hub.y - 10 + random() * 20, hub.z + cos(a) * r), 1.8 + random()); }
      const dx = this.grave[0] - hub.x, dz = this.grave[1] - hub.z, d = hypot(dx, dz); if (d > 6) { const v = min(d, (30 + this.t * 14) * dt); hub.x += (dx / d) * v; hub.z += (dz / d) * v; } this.fall += (d < 190 ? 22 : 3) * dt; hub.y = max(20, hub.y - this.fall * dt);
      if (hub.y <= 20) { this.state = 'dead'; this.d.uPower.value = 0; const p = hub.clone(); war.blast(p, 8); war.light(p, 1200, 0xd8ffb0, 6, 0.8); war.jolt(1); for (let i = 0; i < 120; i++) { const a = random() * 7, r = 60 + random() * 90; war.puffs.add('spray', p.x + sin(a) * r, 0, p.z + cos(a) * r, sin(a) * 24, 40 + random() * 50, cos(a) * 24, 3.4, 10, 34, 0xb9c8ca); } war.burst('smoke', p, 60, 70, 6, 18, 70, 0x7f8688, 0.9, 12); for (let i = 0; i < 6; i++) { const a = random() * 7; war.blaze(V(p.x + sin(a) * 90, 30, p.z + cos(a) * 90), 16, 70); } this.burnt = tilt; war.soon(1.8, () => war.win()); }
    } else tilt = this.burnt;
    this.turn.setFromAxisAngle(A.set(0.3, 0, 1).normalize(), tilt).multiply(Q.setFromAxisAngle(UP, this.spun)); this.hull.position.copy(hub); this.hull.quaternion.copy(this.turn); this.iris.position.copy(hub); this.iris.quaternion.copy(this.turn);
    this.wide += ((this.state === 'open' || this.state === 'dying' || this.state === 'dead' ? 1 : this.drill >= 0 ? 0.25 : 0) - this.wide) * min(1, dt * 1.6); this.iris.children.forEach((g, i) => { const a = ((i + 0.5) / 6) * PI * 2; g.position.set(sin(a) * 17 * this.wide, 2.4 * this.wide, cos(a) * 17 * this.wide); });
    this.core.at.set(0, -25 - 34 * (this.state === 'open' || this.state === 'dying' || this.state === 'dead' ? this.wide : 0), 0).applyQuaternion(this.turn).add(hub); this.heart.position.copy(this.core.at); this.hd.uPower.value = this.core.alive ? 0.9 + 0.6 * sin(war.time * 5) ** 2 : this.state === 'dead' ? 0 : 0.5;
    for (const l of this.ports) { l.mesh.position.copy(l.target.at.set(sin(l.a) * 124, -below(124) - 4, cos(l.a) * 124).applyQuaternion(this.turn).add(hub)); l.mesh.quaternion.copy(this.turn); l.d.uPower.value = 0.9 + 0.4 * sin(war.time * 4 + l.a); }
    this.rays.forEach((r, i) => war.runRay(r, dt, A.set((i - 0.5) * 190, -14, 0).applyQuaternion(this.turn).add(hub).clone(), this.turn, 22, living, this.d));
  }

  /** The beam that goes straight down: a warning first, and then four seconds of it. */
  private burn(dt: number): void {
    const { war, hub, goal } = this, me = war.world.at; if (this.drill < 0) { if (goal && war.time > this.nextDrill && hypot(goal.at.x - hub.x, goal.at.z - hub.z) < 30) { this.drill = 0; war.world.sound('zap', 0.3); } return; }
    this.drill += dt; const from = A.set(hub.x, hub.y - 30, hub.z).clone(), to = V(hub.x, war.city.level(hub.x, hub.z), hub.z), hot = this.drill > 2.2; war.lines.add('beam', from, to, hot ? 5 : 1.2, hot ? 8 : 1.6, 0x9dff9a, hot ? 1.8 : 0.5 + 0.4 * sin(war.time * 30)); war.puffs.add('glow', from.x, from.y, from.z, 0, 0, 0, 0.08, hot ? 46 : 14 + this.drill * 10, 10, 0xa8ff7c);
    if (hot) { war.lines.add('beam', from, to, 2, 3, 0xffffff, 2); war.jolt(0.2 * max(0, 1 - me.distanceTo(to) / 700)); if (goal) war.harm(goal, dt * 0.045); if (random() < dt * 9) war.scorch(to.x + (random() - 0.5) * 60, to.z + (random() - 0.5) * 60, false); war.burst('fire', to, 2, 40, 1, 8, 20, 0xffa050, 1, 10); war.burst('smoke', to, 1, 26, 3, 9, 40, 0x6f6a60, 0.8, 12); if (me.y < hub.y && hypot(me.x - hub.x, me.z - hub.z) < 10) war.wound(true); }
    if (this.drill > 6.2) { this.drill = -1; this.nextDrill = war.time + 12; }
  }

  solid(p: V3, r: number, out: V3, deep: number): number { if (this.state === 'dead') return deep; const { hub } = this, x = p.x - hub.x, y = p.y - hub.y, z = p.z - hub.z, d = hypot(x, z) || 1; if (d > R + 6 + r || abs(y) > 70) return deep; const h = (y > 0 ? above(min(d, R)) : below(min(d, R))) + r - abs(y), q = R + 4 + r - d, k = min(h, q); if (k > deep) { deep = k; if (q < h) out.set(x / d, 0, z / d); else out.set(0, y > 0 ? 1 : -1, 0); } return deep; }
  armour(p: V3, from: V3): boolean { const { hub } = this; for (let i = 0; i <= 2; i++) { B.copy(from).lerp(p, i / 2); const d = hypot(B.x - hub.x, B.z - hub.z), y = B.y - hub.y; if (d < R && y < above(d) && y > -below(d) + 3 && !(this.state === 'open' && d < 16 && y < -10)) { if (random() < 0.05) this.war.world.sound('clack', 0); return true; } } return false; }
}

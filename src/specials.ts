import type { PlaneType } from './planes';

/** What an aircraft carries besides its guns and bombs. The X key fires it, except for gunners, who need no telling. */
export type Special = { name: string; /** Shown on the hangar card. */ blurb: string } & (
  | { kind: 'gunners'; /** Milliseconds between bursts. */ every: number; /** They can also fire dead ahead. */ all?: boolean; /** Metres they open fire at. */ range: number }
  | ({ /** Shots ready at once, and the seconds each takes to come back. */ charges: number; reload: number } & (
    | { kind: 'missiles'; /** Fired together, each at its own target. */ salvo: number }
    | { kind: 'rockets'; at: 'air' | 'ground'; salvo: number; speed?: number }
    | { kind: 'shells'; salvo: number }
    | { kind: 'guided'; salvo: number }
    | { kind: 'carpet'; salvo: number }
    | { kind: 'boom' }
    | { kind: 'pace'; /** How fast the world goes by meanwhile: over 1 is a dash behind a shock wave, under 1 slows everything but you. */ factor: number; lasts: number; /** Too slow for a shock wave: a slipstream does the work. */ subsonic?: boolean }
    | { kind: 'wingmen'; /** How many join you, and for how many seconds. */ salvo: number; lasts: number; /** Colours of their display smoke, in turn. */ smoke?: number[] }
    | { kind: 'rounds'; /** Seconds the guns fire hotter for. */ lasts: number }
  ))
);

const missiles = (name: string, salvo: number, charges = 3, reload = 9): Special => ({
  kind: 'missiles', name, salvo, charges, reload, blurb: salvo > 1 ? `${name}: ${salvo} homing missiles at a time` : `${name}: homing missile`,
});
const airRockets = (name: string, salvo: number, charges = 2, reload = 11, speed = 175): Special => ({
  kind: 'rockets', at: 'air', name, salvo, charges, reload, speed, blurb: `${name}: ${salvo} at a time, straight ahead`,
});
const groundRockets = (name: string, salvo: number): Special => ({
  kind: 'rockets', at: 'ground', name, salvo, charges: 2, reload: 12, blurb: `${name}: ${salvo} into the ground ahead`,
});
const gunners = (name: string, every: number, all = false): Special => ({ kind: 'gunners', name, every, all, range: all ? 85 : 140, blurb: `${name}: fires at fighters by itself` });
const guided = (name: string, salvo: number): Special => ({ kind: 'guided', name, salvo, charges: 2, reload: 13, blurb: `${name}: ${salvo} that steer to their targets` });

const bombs = (name: string, salvo: number): Special => ({ kind: 'carpet', name, salvo, charges: 2, reload: 12, blurb: `${name}: ${salvo} in one run` });
const shells = (name: string, salvo: number, charges = 3, reload = 6): Special => ({
  kind: 'shells', name, salvo, charges, reload, blurb: `${name}: heavy shells that burst near their target`,
});
const wingmen = (name: string, salvo: number, smoke?: number[]): Special => ({
  kind: 'wingmen', name, salvo, smoke, lasts: 11, charges: 1, reload: 24, blurb: `${name}: ${salvo} wingmen join you and shoot`,
});
const rounds = (name: string): Special => ({
  kind: 'rounds', name, lasts: 8, charges: 1, reload: 20, blurb: `${name}: 8 seconds of fast, deadly fire that cannot overheat`,
});

export const SPECIALS: Partial<Record<PlaneType, Special>> = {
  wright: { kind: 'pace', name: 'Kitty Hawk wind', factor: 0.42, lasts: 8, charges: 1, reload: 20, blurb: 'Kitty Hawk wind: slows everything but you for 8 seconds' },
  demoiselle: { ...wingmen('Free plans', 3), blurb: 'Free plans: 3 home-built copies join you and shoot' },
  eindecker: bombs('Hand grenades', 14),
  dr1: wingmen('Flying Circus', 2),
  albatros: rounds('Phosphorus rounds'),
  soptri: airRockets('Le Prieur rockets', 4, 2, 12, 120),
  d7: rounds('Incendiary rounds'),
  camel: airRockets('Le Prieur rockets', 4, 2, 12, 120),
  spad: airRockets('Le Prieur rockets', 6, 2, 12, 120),
  nieuport17: wingmen('Lafayette Escadrille', 3),
  bristol: gunners('Rear gunner', 400),
  se5a: rounds('Foster-mounted Lewis'),
  gotha: gunners('Gotha tunnel', 360),
  p26: bombs('Fragmentation bombs', 16),
  gladiator: wingmen('Faith, Hope and Charity', 2),
  swordfish: { kind: 'guided', name: 'Torpedo runs', salvo: 1, charges: 4, reload: 7, blurb: 'Torpedo runs: one at a time, each steered to its target' },
  i16: airRockets('RS-82 rockets', 6),
  stuka: gunners('Rear gunner', 380),
  he111: gunners('Gunners', 320),
  catalina: gunners('Blister gunners', 340),
  sbd: guided('Midway dive', 3),
  tbf: gunners('Turret gunner', 340),
  b17: gunners('Gunners all round', 300, true),
  hurricane: wingmen('Big Wing', 4),
  il2: groundRockets('RS-132 rockets', 8),
  spitfire: rounds('De Wilde rounds'),
  bf109: wingmen('Schwarm', 3),
  fw190: airRockets('Werfer mortars', 2, 4, 7, 150),
  b25: bombs('Skip bombs', 18),
  zero: shells('20 mm cannon', 4),
  p40: bombs('Parafrag bombs', 20),
  p51: wingmen('Mustang flight', 3),
  ho229: shells('30 mm cannon', 5),
  p38: groundRockets('Rocket racks', 6),
  corsair: groundRockets('Holy Moses rockets', 8),
  p47: groundRockets('Bazooka rockets', 6),
  mosquito: groundRockets('60-pounder rockets', 8),
  me163: { kind: 'pace', name: 'Walter rocket', factor: 1.9, lasts: 6, charges: 1, reload: 15, subsonic: true, blurb: 'Walter rocket: 6 seconds at full thrust, with a slipstream that throws aside whatever you pass' },
  me262: airRockets('R4M rockets', 24, 2, 14, 200),
  f86: airRockets('Mighty Mouse rockets', 16, 2, 13, 200),
  mig15: shells('37 mm cannon', 3, 4, 5),
  f4: missiles('Sparrow', 2),
  mig21: missiles('Atoll', 1, 4, 6),
  f104: rounds('Vulcan cannon'),
  viggen: groundRockets('135 mm rockets', 12),
  mirage3: missiles('Matra R.530', 2, 3, 8),
  f14: missiles('Phoenix', 6, 1, 15),
  f15: missiles('Sidewinder', 2),
  f16: missiles('Sidewinder', 2, 3, 8),
  f18: missiles('AMRAAM', 3, 2, 10),
  su27: missiles('Archer', 2, 3, 8),
  f22: missiles('AMRAAM', 4, 2, 9),
  harrier: groundRockets('Hydra rockets', 14),
  f117: guided('Laser-guided bombs', 2),
  typhoon: missiles('Meteor', 4, 2, 9),
  f35: guided('Small Diameter Bombs', 4),
  b2: guided('Satellite-guided bombs', 8),
  b52: { kind: 'carpet', name: 'Carpet bombing', salvo: 44, charges: 1, reload: 20, blurb: 'Carpet bombing: 44 extra bombs in one long run' },
  vulcan: { kind: 'carpet', name: 'Black Buck', salvo: 21, charges: 2, reload: 14, blurb: 'Black Buck: a stick of 21 thousand-pounders, as dropped on Stanley' },
  geebee: { kind: 'pace', name: 'Thompson Trophy', factor: 1.6, lasts: 7, charges: 1, reload: 15, subsonic: true, blurb: 'Thompson Trophy: 7 seconds flat out, with a slipstream that throws aside whatever you pass' },
  s6b: { kind: 'pace', name: 'Schneider Trophy', factor: 1.75, lasts: 7, charges: 1, reload: 15, subsonic: true, blurb: 'Schneider Trophy: 7 seconds flat out, with a slipstream that throws aside whatever you pass' },
  x15: { kind: 'pace', name: 'Mach 6.7', factor: 3, lasts: 7, charges: 1, reload: 22, blurb: 'Mach 6.7: 7 seconds of the fastest flight there is, behind a shock wave that clears the way' },
  x1: { kind: 'pace', name: 'Rocket burn', factor: 2.3, lasts: 6, charges: 1, reload: 15, blurb: 'Rocket burn: 6 seconds of supersonic flight behind a shock wave that clears the way' },
  concorde: { kind: 'pace', name: 'Mach 2', factor: 1.9, lasts: 10, charges: 1, reload: 20, blurb: 'Mach 2: 10 seconds of supersonic flight behind a shock wave that clears the way' },
  stipa: { kind: 'pace', name: 'Barrel blast', factor: 1.45, lasts: 7, charges: 1, reload: 15, subsonic: true, blurb: 'Barrel blast: 7 seconds flat out, with a slipstream that throws aside whatever you pass' },
  v173: { kind: 'pace', name: 'Hanging on the props', factor: 0.42, lasts: 8, charges: 1, reload: 20, blurb: 'Hanging on the props: slows everything but you for 8 seconds' },
  bv141: gunners('Tail-cone gunner', 380),
  k7: gunners('Gondola gunners', 300, true),
  xp55: rounds('Four nose guns'),
  avrocar: { ...wingmen('Invasion', 4), blurb: 'Invasion: 4 more flying saucers join you and shoot' },
  ad1: { kind: 'pace', name: 'Slewed wing', factor: 1.55, lasts: 8, charges: 1, reload: 15, subsonic: true, blurb: 'Slewed wing: 8 seconds flat out, with a slipstream that throws aside whatever you pass' },
  xf85: rounds('Four fifties'),
  coleoptere: { ...wingmen('Swarm of beetles', 3), blurb: 'Swarm of beetles: 3 more of them join you and shoot' },
  pogo: airRockets('Mighty Mouse rockets', 12, 2, 12, 200),
  x3: { kind: 'pace', name: 'Dive past Mach 1', factor: 1.7, lasts: 5, charges: 1, reload: 14, blurb: 'Dive past Mach 1: 5 seconds behind a shock wave that clears the way' },
  hl10: { kind: 'pace', name: 'Four-barrelled rocket', factor: 2, lasts: 6, charges: 1, reload: 15, blurb: 'Four-barrelled rocket: 6 seconds behind a shock wave that clears the way' },
  xf84h: { kind: 'boom', name: 'The Screech', charges: 1, reload: 17, blurb: 'The Screech: a noise so terrible that it downs every aircraft in sight' },
  yb49: bombs('Flying Wing bomb run', 26),
  vva14: guided('Homing torpedoes', 3),
  tacitblue: guided('Battlefield radar', 6),
  x29: { kind: 'pace', name: 'Forty corrections a second', factor: 0.42, lasts: 8, charges: 1, reload: 20, blurb: 'Forty corrections a second: slows everything but you for 8 seconds' },
  xb70: { kind: 'pace', name: 'Mach 3', factor: 2.4, lasts: 10, charges: 1, reload: 22, blurb: 'Mach 3: 10 seconds behind a shock wave that clears the way' },
  hellcat: wingmen('Turkey shoot', 3),
  b24: bombs('Low-level run', 24),
  b29: gunners('Robot turrets', 240, true),
  mig29: missiles('Look-and-shoot Archers', 3, 3, 9),
  u2: { kind: 'pace', name: 'Seventy thousand feet', factor: 0.42, lasts: 10, charges: 1, reload: 22, blurb: 'Seventy thousand feet: slows everything but you for 10 seconds' },
  wildcat: wingmen('Thach Weave', 3),
  tiffy: groundRockets('60-pounder rockets', 8),
  ju88: bombs('Shallow dive', 20),
  a4: guided('Shrike missiles', 3),
  eelightning: missiles('Red Top', 2, 3, 8),
  mig25: { kind: 'pace', name: 'Mach 2.83', factor: 2.3, lasts: 9, charges: 1, reload: 20, blurb: 'Mach 2.83: 9 seconds behind a shock wave that clears the way' },
  tu95: guided('Cruise missiles', 6),
  rafale: missiles('MICA', 5, 2, 10),
  yak3: wingmen('Normandie-Niemen', 3),
  beaufighter: groundRockets('Rockbeau rockets', 8),
  hunter: wingmen('Black Arrows', 4),
  mig17: shells('37 mm cannon', 3),
  f105: bombs('Heavier than a B-17', 28),
  f111: guided('Laser-guided bombs', 4),
  tornado: bombs('Runway busters', 34),
  dh88: { kind: 'pace', name: 'Race to Melbourne', factor: 1.6, lasts: 8, charges: 1, reload: 16, subsonic: true, blurb: 'Race to Melbourne: 8 seconds flat out, with a slipstream that throws aside whatever you pass' },
  mc72: { kind: 'pace', name: '709 km/h', factor: 1.85, lasts: 7, charges: 1, reload: 15, subsonic: true, blurb: '709 km/h: 7 seconds flat out, with a slipstream that throws aside whatever you pass' },
  h1: { kind: 'pace', name: 'Coast to coast', factor: 1.7, lasts: 8, charges: 1, reload: 16, subsonic: true, blurb: 'Coast to coast: 8 seconds flat out, with a slipstream that throws aside whatever you pass' },
  skyrocket: { kind: 'pace', name: 'First to Mach 2', factor: 2.5, lasts: 7, charges: 1, reload: 17, blurb: 'First to Mach 2: 7 seconds behind a shock wave that clears the way' },
  ss1: { kind: 'pace', name: 'Feathered tail', factor: 0.42, lasts: 9, charges: 1, reload: 20, blurb: 'Feathered tail: folds up and slows everything but you for 9 seconds' },
  shuttle: { kind: 'boom', name: 'Double sonic boom', charges: 1, reload: 18, blurb: 'Double sonic boom: downs every aircraft in sight' },
  taube: bombs('First air raid', 10),
  deperdussin: { kind: 'pace', name: 'Gordon Bennett Trophy', factor: 1.5, lasts: 7, charges: 1, reload: 15, subsonic: true, blurb: 'Gordon Bennett Trophy: 7 seconds flat out, with a slipstream that throws aside whatever you pass' },
  jenny: wingmen('Barnstormers', 3),
  fury: wingmen('The Fighting Cocks', 3),
  stearman: bombs('Crop dusting', 18),
  texan: groundRockets('Mosquito rockets', 6),
  storch: gunners('Rear gunner', 420),
  meteor: rounds('Flying bomb hunter'),
  hawk: { ...wingmen('Red Arrows', 4, [0xd6303a, 0xf4f4f0, 0x2f62c4]), blurb: 'Red Arrows: 4 more join you, in red, white and blue smoke, and shoot' },
  f5: wingmen('Aggressor squadron', 3),
  f100: groundRockets('Wild Weasel', 10),
  f8: missiles('Sidewinder', 2, 3, 8),
  a6: bombs('Night run', 28),
  p39: shells('37 mm cannon', 3),
  sunderland: gunners('Flying Porcupine', 280, true),
  bf110: gunners('Rear gunner', 380),
  p61: rounds('Radar and four cannon'),
  b26: bombs('Bridge busters', 22),
  b36: gunners('Sixteen cannon', 230, true),
  b47: { kind: 'pace', name: 'Rocket bottles', factor: 1.7, lasts: 7, charges: 1, reload: 16, subsonic: true, blurb: 'Rocket bottles: 7 seconds flat out, with a slipstream that throws aside whatever you pass' },
  b58: { kind: 'boom', name: 'Window rattler', charges: 1, reload: 16, blurb: 'Window rattler: a sonic boom that downs every aircraft in sight' },
  gripen: missiles('Meteor', 3, 2, 9),
  mirage2000: missiles('Matra Magic', 2, 3, 8),
  v22: gunners('Ramp gunner', 420),
  su57: missiles('Hidden missiles', 4, 2, 9),
  b1b: { kind: 'carpet', name: 'Low and fast', salvo: 48, charges: 1, reload: 20, blurb: 'Low and fast: 48 extra bombs in one long run' },
  sr71: { kind: 'boom', name: 'Sonic boom', charges: 1, reload: 14, blurb: 'Sonic boom: a shock wave that downs every aircraft in sight' },
};

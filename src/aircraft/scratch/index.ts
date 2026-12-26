import * as THREE from 'three';
import type { Airframe, PlaneModel } from '../types';
import { ALBATROS } from './albatros';
import { assemble, type Style } from './assemble';
import { makeCamel } from './camel';
import { makeCamelClassic, makeEindeckerClassic } from './classic';
import { DR1 } from './dr1';
import { makeEindecker } from './eindecker';
import { SPAD } from './spad';
import { SOPTRI } from './soptri';
import { BRISTOL } from './bristol';
import { D7 } from './d7';
import { P26 } from './p26';
import { GLADIATOR } from './gladiator';
import { I16 } from './i16';
import { SPITFIRE } from './spitfire';
import { BF109 } from './bf109';
import { P40 } from './p40';
import { P38 } from './p38';
import { P51 } from './p51';
import { TBF } from './tbf';
import { ME262 } from './me262';
import { HO229 } from './ho229';
import { F14 } from './f14';
import { F15 } from './f15';
import { F16 } from './f16';
import { F18 } from './f18';
import { F117 } from './f117';
import { SR71 } from './sr71';
import { AA1 } from './aa1';
import { B52 } from './b52';
import { B2 } from './b2';
import { ZERO } from './zero';
import { CORSAIR } from './corsair';
import { B17 } from './b17';
import { F86 } from './f86';
import { MIG15 } from './mig15';
import { A10 } from './a10';
import { STUKA } from './stuka';
import { HE111 } from './he111';
import { P47 } from './p47';
import { MOSQUITO } from './mosquito';
import { LANCASTER } from './lancaster';
import { CATALINA } from './catalina';
import { F4 } from './f4';
import { MIG21 } from './mig21';
import { HARRIER } from './harrier';
import { F22 } from './f22';
import { SU27 } from './su27';
import { AC130 } from './ac130';
import { CUB } from './cub';
import { C172 } from './c172';
import { CHEROKEE } from './cherokee';
import { BONANZA } from './bonanza';
import { BEAVER } from './beaver';
import { CARAVAN } from './caravan';
import { AEROSTAR } from './aerostar';
import { KINGAIR } from './kingair';
import { LEARJET } from './learjet';
import { WRIGHT } from './wright';
import { BLERIOT } from './bleriot';
import { SPIRIT } from './spirit';
import { HURRICANE } from './hurricane';
import { IL2 } from './il2';
import { DC3 } from './dc3';
import { X1 } from './x1';
import { MIRAGE3 } from './mirage3';
import { F35 } from './f35';
import { CONCORDE } from './concorde';
import { NIEUPORT17 } from './nieuport17';
import { SWORDFISH } from './swordfish';
import { JU52 } from './ju52';
import { GEEBEE } from './geebee';
import { FW190 } from './fw190';
import { B25 } from './b25';
import { VULCAN } from './vulcan';
import { X15 } from './x15';
import { B747 } from './b747';
import { TYPHOON } from './typhoon';
import { DEMOISELLE } from './demoiselle';
import { SE5A } from './se5a';
import { GOTHA } from './gotha';
import { S6B } from './s6b';
import { VEGA } from './vega';
import { SBD } from './sbd';
import { VAL } from './val';
import { KATE } from './kate';
import { ME163 } from './me163';
import { F104 } from './f104';
import { VIGGEN } from './viggen';
import { CONSTELLATION } from './constellation';
import { TRIMOTOR } from './trimotor';
import { RAPIDE } from './rapide';
import { CLIPPER } from './clipper';
import { AN2 } from './an2';
import { COMET } from './comet';
import { B707 } from './b707';
import { TWINOTTER } from './twinotter';
import { SR22 } from './sr22';
import { CL415 } from './cl415';
import { A380 } from './a380';
import { AN225 } from './an225';
import { CA60 } from './ca60';
import { STIPA } from './stipa';
import { K7 } from './k7';
import { BV141 } from './bv141';
import { V173 } from './v173';
import { XP55 } from './xp55';
import { H4 } from './h4';
import { YB49 } from './yb49';
import { XF85 } from './xf85';
import { X3 } from './x3';
import { POGO } from './pogo';
import { XF84H } from './xf84h';
import { COLEOPTERE } from './coleoptere';
import { AVROCAR } from './avrocar';
import { XB70 } from './xb70';
import { HL10 } from './hl10';
import { VVA14 } from './vva14';
import { AD1 } from './ad1';
import { TACITBLUE } from './tacitblue';
import { X29 } from './x29';
import { B737 } from './b737';
import { A320 } from './a320';
import { B787 } from './b787';
import { B29 } from './b29';
import { HELLCAT } from './hellcat';
import { B24 } from './b24';
import { MIG29 } from './mig29';
import { C130 } from './c130';
import { U2 } from './u2';
import { B1B } from './b1b';
import { WILDCAT } from './wildcat';
import { TIFFY } from './tiffy';
import { JU88 } from './ju88';
import { A4 } from './a4';
import { EELIGHTNING } from './eelightning';
import { MIG25 } from './mig25';
import { TU95 } from './tu95';
import { RAFALE } from './rafale';
import { B777 } from './b777';
import { TIGERMOTH } from './tigermoth';
import { B727 } from './b727';
import { DC10 } from './dc10';
import { MIG17 } from './mig17';
import { F105 } from './f105';
import { F111 } from './f111';
import { TORNADO } from './tornado';
import { HUNTER } from './hunter';
import { YAK3 } from './yak3';
import { BEAUFIGHTER } from './beaufighter';
import { C17 } from './c17';
import { VIMY } from './vimy';
import { SOUTHERNCROSS } from './southerncross';
import { DH88 } from './dh88';
import { MC72 } from './mc72';
import { H1 } from './h1';
import { SKYROCKET } from './skyrocket';
import { ALBATROSS } from './albatross';
import { VOYAGER } from './voyager';
import { SS1 } from './ss1';
import { SHUTTLE } from './shuttle';
import { TAUBE } from './taube';
import { DEPERDUSSIN } from './deperdussin';
import { JENNY } from './jenny';
import { FURY } from './fury';
import { STAGGERWING } from './staggerwing';
import { STEARMAN } from './stearman';
import { TEXAN } from './texan';
import { STORCH } from './storch';
import { METEOR } from './meteor';
import { PITTS } from './pitts';
import { HAWK } from './hawk';
import { F5 } from './f5';
import { F100 } from './f100';
import { F8 } from './f8';
import { A6 } from './a6';
import { V22 } from './v22';
import { C5 } from './c5';
import { P39 } from './p39';
import { SUNDERLAND } from './sunderland';
import { B757 } from './b757';
import { BF110 } from './bf110';
import { P61 } from './p61';
import { B26 } from './b26';
import { B36 } from './b36';
import { B58 } from './b58';
import { B47 } from './b47';
import { GRIPEN } from './gripen';
import { MIRAGE2000 } from './mirage2000';
import { SU57 } from './su57';
import { MD80 } from './md80';
import { DH2 } from './dh2';
import { MUROMETS } from './muromets';
import { PO2 } from './po2';
import { WELLINGTON } from './wellington';
import { LYSANDER } from './lysander';
import { LA7 } from './la7';
import { FOLGORE } from './folgore';
import { DO335 } from './do335';
import { G4M } from './g4m';
import { SKYRAIDER } from './skyraider';
import { VAMPIRE } from './vampire';
import { DRAKEN } from './draken';
import { A7 } from './a7';
import { VICTOR } from './victor';
import { SU25 } from './su25';
import { TU160 } from './tu160';
import { J20 } from './j20';
import { TRISTAR } from './tristar';
import { BELUGA } from './beluga';
import { TU144 } from './tu144';
import { HP400 } from './hp400';
import { DH4 } from './dh4';
import { BE2 } from './be2';
import { PUP } from './pup';
import { BREGUET14 } from './breguet14';
import { NIEUPORT28 } from './nieuport28';
import { CA3 } from './ca3';
import { JUNKERSJ1 } from './junkersj1';
import { STAAKEN } from './staaken';
import { D8 } from './d8';
import { FELIXSTOWE } from './felixstowe';
import { LILIENTHAL } from './lilienthal';
import { LANGLEY } from './langley';
import { BIS14 } from './bis14';
import { CODY1 } from './cody1';
import { ANTOINETTE } from './antoinette';
import { ROE1 } from './roe1';
import { FARMAN3 } from './farman3';
import { FABRE } from './fabre';
import { COANDA } from './coanda';
import { CURTISSD } from './curtissd';
import { VINFIZ } from './vinfiz';
import { MORANEH } from './moraneh';
import { DO17 } from './do17';
import { DEFIANT } from './defiant';
import { BLENHEIM } from './blenheim';
import { LA5 } from './la5';
import { YAK9 } from './yak9';
import { CR42 } from './cr42';
import { P11 } from './p11';
import { D520 } from './d520';
import { KI43 } from './ki43';
import { PE2 } from './pe2';
import { SM79 } from './sm79';
import { HALIFAX } from './halifax';
import { TEMPEST } from './tempest';
import { AR234 } from './ar234';
import { PANTHER } from './panther';
import { F84 } from './f84';
import { CANBERRA } from './canberra';
import { F106 } from './f106';
import { MIG23 } from './mig23';
import { BUCCANEER } from './buccaneer';
import { TU22M } from './tu22m';
import { VISCOUNT } from './viscount';
import { CARAVELLE } from './caravelle';
import { A350 } from './a350';
import { SOLAR } from './solar';
import { TNCA } from './tnca';
import { AZCARATE } from './azcarate';
import { MIG3 } from './mig3';
import { KI61 } from './ki61';
import { TBD } from './tbd';
import { CONDOR } from './condor';
import { ME323 } from './me323';
import { HE162 } from './he162';
import { A26 } from './a26';
import { BEARCAT } from './bearcat';
import { P80 } from './p80';
import { PULQUI2 } from './pulqui2';
import { PUCARA } from './pucara';
import { JAGUAR } from './jaguar';
import { SUPERETENDARD } from './superetendard';
import { HAWKEYE } from './hawkeye';
import { YF23 } from './yf23';
import { DOX } from './dox';
import { VC10 } from './vc10';
import { EXTRA300 } from './extra300';
import { PULQUI1 } from './pulqui1';
import { NANCU } from './nancu';
import { CALQUIN } from './calquin';
import { PAMPA } from './pampa';
import { IA38 } from './ia38';
import { BOMBI } from './bombi';
import { DL22 } from './dl22';
import { HUANQUERO } from './huanquero';
import { GUARANI } from './guarani';
import { BOYERO } from './boyero';
import { MICROPLANO } from './microplano';
import { PARASOL } from './parasol';
import { SONORA } from './sonora';
import { QED } from './qed';
import { AURA } from './aura';
import { PEGASUS } from './pegasus';
import { TEZIUTLAN } from './teziutlan';
import { TAURO } from './tauro';
import { TONATIUH } from './tonatiuh';
import { HALCON } from './halcon';
import { SUPERCUB } from './supercub';
import { PAWNEE } from './pawnee';
import { COMANCHE } from './comanche';
import { NAVAJO } from './navajo';
import { SENECA } from './seneca';
import { MALIBU } from './malibu';
import { AZTEC } from './aztec';
import { TOMAHAWK } from './tomahawk';
import { CHEYENNE } from './cheyenne';
import { ENFORCER } from './enforcer';
import { BIRDDOG } from './birddog';
import { A37 } from './a37';
import { SKYMASTER } from './skymaster';
import { C150 } from './c150';
import { CITATION } from './citation';
import { CITATIONX } from './citationx';
import { C195 } from './c195';
import { C310 } from './c310';
import { C185 } from './c185';
import { AGWAGON } from './agwagon';
import { LVLLS } from './lvlls';
import { JUNEBUG, SILVERDART } from './aea';
import { aced } from './ace';

/** Wings covered in clear film: light comes through them, and so does the framework. */
function sheer(m: PlaneModel): PlaneModel {
  const film = (q: THREE.Material): THREE.Material => Object.assign(q.clone(), { transparent: true, opacity: 0.58, depthWrite: false });
  for (const half of m.wingHalves ?? []) half.traverse((o) => {
    if (o instanceof THREE.Mesh) o.material = Array.isArray(o.material) ? o.material.map(film) : film(o.material);
  });
  return m;
}

/** Every scratch-built aircraft, in every style. */
export const SCRATCH: Record<Airframe, (style: Style) => PlaneModel> = {
  eindecker: (s) => (s === 'classic' ? makeEindeckerClassic() : makeEindecker(s)),
  camel: (s) => (s === 'classic' ? makeCamelClassic() : makeCamel(s)),
  dr1: (s) => assemble(DR1, s),
  albatros: (s) => assemble(ALBATROS, s),
  spad: (s) => assemble(SPAD, s),
  soptri: (s) => assemble(SOPTRI, s),
  bristol: (s) => assemble(BRISTOL, s),
  d7: (s) => assemble(D7, s),
  p26: (s) => assemble(P26, s),
  gladiator: (s) => assemble(GLADIATOR, s),
  i16: (s) => assemble(I16, s),
  spitfire: (s) => assemble(SPITFIRE, s),
  bf109: (s) => assemble(BF109, s),
  p40: (s) => assemble(P40, s),
  p38: (s) => assemble(P38, s),
  p51: (s) => assemble(P51, s),
  tbf: (s) => assemble(TBF, s),
  me262: (s) => assemble(ME262, s),
  ho229: (s) => assemble(HO229, s),
  f14: (s) => assemble(F14, s),
  f15: (s) => assemble(F15, s),
  f16: (s) => assemble(F16, s),
  f18: (s) => assemble(F18, s),
  f117: (s) => assemble(F117, s),
  sr71: (s) => assemble(SR71, s),
  aa1: (s) => assemble(AA1, s),
  b52: (s) => assemble(B52, s),
  b2: (s) => assemble(B2, s),
  zero: (s) => assemble(ZERO, s),
  corsair: (s) => assemble(CORSAIR, s),
  b17: (s) => assemble(B17, s),
  f86: (s) => assemble(F86, s),
  mig15: (s) => assemble(MIG15, s),
  a10: (s) => assemble(A10, s),
  stuka: (s) => assemble(STUKA, s),
  he111: (s) => assemble(HE111, s),
  p47: (s) => assemble(P47, s),
  mosquito: (s) => assemble(MOSQUITO, s),
  lancaster: (s) => assemble(LANCASTER, s),
  catalina: (s) => assemble(CATALINA, s),
  f4: (s) => assemble(F4, s),
  mig21: (s) => assemble(MIG21, s),
  harrier: (s) => assemble(HARRIER, s),
  f22: (s) => assemble(F22, s),
  su27: (s) => assemble(SU27, s),
  ac130: (s) => assemble(AC130, s),
  cub: (s) => assemble(CUB, s),
  c172: (s) => assemble(C172, s),
  cherokee: (s) => assemble(CHEROKEE, s),
  bonanza: (s) => assemble(BONANZA, s),
  beaver: (s) => assemble(BEAVER, s),
  caravan: (s) => assemble(CARAVAN, s),
  kingair: (s) => assemble(KINGAIR, s),
  aerostar: (s) => assemble(AEROSTAR, s),
  learjet: (s) => assemble(LEARJET, s),
  wright: (s) => assemble(WRIGHT, s),
  bleriot: (s) => assemble(BLERIOT, s),
  spirit: (s) => assemble(SPIRIT, s),
  hurricane: (s) => assemble(HURRICANE, s),
  il2: (s) => assemble(IL2, s),
  dc3: (s) => assemble(DC3, s),
  x1: (s) => assemble(X1, s),
  mirage3: (s) => assemble(MIRAGE3, s),
  f35: (s) => assemble(F35, s),
  concorde: (s) => assemble(CONCORDE, s),
  nieuport17: (s) => assemble(NIEUPORT17, s),
  swordfish: (s) => assemble(SWORDFISH, s),
  ju52: (s) => assemble(JU52, s),
  geebee: (s) => assemble(GEEBEE, s),
  fw190: (s) => assemble(FW190, s),
  b25: (s) => assemble(B25, s),
  vulcan: (s) => assemble(VULCAN, s),
  x15: (s) => assemble(X15, s),
  b747: (s) => assemble(B747, s),
  typhoon: (s) => assemble(TYPHOON, s),
  demoiselle: (s) => assemble(DEMOISELLE, s),
  se5a: (s) => assemble(SE5A, s),
  gotha: (s) => assemble(GOTHA, s),
  s6b: (s) => assemble(S6B, s),
  vega: (s) => assemble(VEGA, s),
  sbd: (s) => assemble(SBD, s),
  val: (s) => assemble(VAL, s),
  kate: (s) => assemble(KATE, s),
  me163: (s) => assemble(ME163, s),
  f104: (s) => assemble(F104, s),
  viggen: (s) => assemble(VIGGEN, s),
  constellation: (s) => assemble(CONSTELLATION, s),
  trimotor: (s) => assemble(TRIMOTOR, s),
  rapide: (s) => assemble(RAPIDE, s),
  clipper: (s) => assemble(CLIPPER, s),
  an2: (s) => assemble(AN2, s),
  comet: (s) => assemble(COMET, s),
  b707: (s) => assemble(B707, s),
  twinotter: (s) => assemble(TWINOTTER, s),
  sr22: (s) => assemble(SR22, s),
  cl415: (s) => assemble(CL415, s),
  a380: (s) => assemble(A380, s),
  an225: (s) => assemble(AN225, s),
  ca60: (s) => assemble(CA60, s),
  stipa: (s) => assemble(STIPA, s),
  k7: (s) => assemble(K7, s),
  bv141: (s) => assemble(BV141, s),
  v173: (s) => assemble(V173, s),
  xp55: (s) => assemble(XP55, s),
  h4: (s) => assemble(H4, s),
  yb49: (s) => assemble(YB49, s),
  xf85: (s) => assemble(XF85, s),
  x3: (s) => assemble(X3, s),
  pogo: (s) => assemble(POGO, s),
  xf84h: (s) => assemble(XF84H, s),
  coleoptere: (s) => assemble(COLEOPTERE, s),
  avrocar: (s) => assemble(AVROCAR, s),
  xb70: (s) => assemble(XB70, s),
  hl10: (s) => assemble(HL10, s),
  vva14: (s) => assemble(VVA14, s),
  ad1: (s) => assemble(AD1, s),
  tacitblue: (s) => assemble(TACITBLUE, s),
  x29: (s) => assemble(X29, s),
  b737: (s) => assemble(B737, s),
  a320: (s) => assemble(A320, s),
  b787: (s) => assemble(B787, s),
  b29: (s) => assemble(B29, s),
  hellcat: (s) => assemble(HELLCAT, s),
  b24: (s) => assemble(B24, s),
  mig29: (s) => assemble(MIG29, s),
  c130: (s) => assemble(C130, s),
  u2: (s) => assemble(U2, s),
  b1b: (s) => assemble(B1B, s),
  wildcat: (s) => assemble(WILDCAT, s),
  tiffy: (s) => assemble(TIFFY, s),
  ju88: (s) => assemble(JU88, s),
  a4: (s) => assemble(A4, s),
  eelightning: (s) => assemble(EELIGHTNING, s),
  mig25: (s) => assemble(MIG25, s),
  tu95: (s) => assemble(TU95, s),
  rafale: (s) => assemble(RAFALE, s),
  b777: (s) => assemble(B777, s),
  tigermoth: (s) => assemble(TIGERMOTH, s),
  b727: (s) => assemble(B727, s),
  dc10: (s) => assemble(DC10, s),
  mig17: (s) => assemble(MIG17, s),
  f105: (s) => assemble(F105, s),
  f111: (s) => assemble(F111, s),
  tornado: (s) => assemble(TORNADO, s),
  hunter: (s) => assemble(HUNTER, s),
  yak3: (s) => assemble(YAK3, s),
  beaufighter: (s) => assemble(BEAUFIGHTER, s),
  c17: (s) => assemble(C17, s),
  vimy: (s) => assemble(VIMY, s),
  southerncross: (s) => assemble(SOUTHERNCROSS, s),
  dh88: (s) => assemble(DH88, s),
  mc72: (s) => assemble(MC72, s),
  h1: (s) => assemble(H1, s),
  skyrocket: (s) => assemble(SKYROCKET, s),
  albatross: (s) => sheer(assemble(ALBATROSS, s)),
  voyager: (s) => assemble(VOYAGER, s),
  ss1: (s) => assemble(SS1, s),
  shuttle: (s) => assemble(SHUTTLE, s),
  taube: (s) => assemble(TAUBE, s),
  deperdussin: (s) => assemble(DEPERDUSSIN, s),
  jenny: (s) => assemble(JENNY, s),
  fury: (s) => assemble(FURY, s),
  staggerwing: (s) => assemble(STAGGERWING, s),
  stearman: (s) => assemble(STEARMAN, s),
  texan: (s) => assemble(TEXAN, s),
  storch: (s) => assemble(STORCH, s),
  meteor: (s) => assemble(METEOR, s),
  pitts: (s) => assemble(PITTS, s),
  hawk: (s) => assemble(HAWK, s),
  f5: (s) => assemble(F5, s),
  f100: (s) => assemble(F100, s),
  f8: (s) => assemble(F8, s),
  a6: (s) => assemble(A6, s),
  v22: (s) => assemble(V22, s),
  c5: (s) => assemble(C5, s),
  p39: (s) => assemble(P39, s),
  sunderland: (s) => assemble(SUNDERLAND, s),
  b757: (s) => assemble(B757, s),
  bf110: (s) => assemble(BF110, s),
  p61: (s) => assemble(P61, s),
  b26: (s) => assemble(B26, s),
  b36: (s) => assemble(B36, s),
  b58: (s) => assemble(B58, s),
  b47: (s) => assemble(B47, s),
  gripen: (s) => assemble(GRIPEN, s),
  mirage2000: (s) => assemble(MIRAGE2000, s),
  su57: (s) => assemble(SU57, s),
  md80: (s) => assemble(MD80, s),
  dh2: (s) => assemble(DH2, s),
  muromets: (s) => assemble(MUROMETS, s),
  po2: (s) => assemble(PO2, s),
  wellington: (s) => assemble(WELLINGTON, s),
  lysander: (s) => assemble(LYSANDER, s),
  la7: (s) => assemble(LA7, s),
  la5: (s) => assemble(LA5, s),
  yak9: (s) => assemble(YAK9, s),
  cr42: (s) => assemble(CR42, s),
  p11: (s) => assemble(P11, s),
  d520: (s) => assemble(D520, s),
  ki43: (s) => assemble(KI43, s),
  pe2: (s) => assemble(PE2, s),
  sm79: (s) => assemble(SM79, s),
  halifax: (s) => assemble(HALIFAX, s),
  tempest: (s) => assemble(TEMPEST, s),
  ar234: (s) => assemble(AR234, s),
  panther: (s) => assemble(PANTHER, s),
  f84: (s) => assemble(F84, s),
  canberra: (s) => assemble(CANBERRA, s),
  f106: (s) => assemble(F106, s),
  mig23: (s) => assemble(MIG23, s),
  buccaneer: (s) => assemble(BUCCANEER, s),
  tu22m: (s) => assemble(TU22M, s),
  viscount: (s) => assemble(VISCOUNT, s),
  caravelle: (s) => assemble(CARAVELLE, s),
  a350: (s) => assemble(A350, s),
  solar: (s) => assemble(SOLAR, s),
  tnca: (s) => assemble(TNCA, s),
  azcarate: (s) => assemble(AZCARATE, s),
  mig3: (s) => assemble(MIG3, s),
  ki61: (s) => assemble(KI61, s),
  tbd: (s) => assemble(TBD, s),
  condor: (s) => assemble(CONDOR, s),
  me323: (s) => assemble(ME323, s),
  he162: (s) => assemble(HE162, s),
  a26: (s) => assemble(A26, s),
  bearcat: (s) => assemble(BEARCAT, s),
  p80: (s) => assemble(P80, s),
  pulqui2: (s) => assemble(PULQUI2, s),
  pucara: (s) => assemble(PUCARA, s),
  jaguar: (s) => assemble(JAGUAR, s),
  superetendard: (s) => assemble(SUPERETENDARD, s),
  hawkeye: (s) => assemble(HAWKEYE, s),
  yf23: (s) => assemble(YF23, s),
  dox: (s) => assemble(DOX, s),
  vc10: (s) => assemble(VC10, s),
  extra300: (s) => assemble(EXTRA300, s),
  pulqui1: (s) => assemble(PULQUI1, s),
  nancu: (s) => assemble(NANCU, s),
  calquin: (s) => assemble(CALQUIN, s),
  pampa: (s) => assemble(PAMPA, s),
  ia38: (s) => assemble(IA38, s),
  bombi: (s) => assemble(BOMBI, s),
  dl22: (s) => assemble(DL22, s),
  huanquero: (s) => assemble(HUANQUERO, s),
  guarani: (s) => assemble(GUARANI, s),
  boyero: (s) => assemble(BOYERO, s),
  microplano: (s) => assemble(MICROPLANO, s),
  parasol: (s) => assemble(PARASOL, s),
  sonora: (s) => assemble(SONORA, s),
  qed: (s) => assemble(QED, s),
  aura: (s) => assemble(AURA, s),
  pegasus: (s) => assemble(PEGASUS, s),
  teziutlan: (s) => assemble(TEZIUTLAN, s),
  tauro: (s) => assemble(TAURO, s),
  tonatiuh: (s) => assemble(TONATIUH, s),
  halcon: (s) => assemble(HALCON, s),
  supercub: (s) => assemble(SUPERCUB, s),
  pawnee: (s) => assemble(PAWNEE, s),
  comanche: (s) => assemble(COMANCHE, s),
  navajo: (s) => assemble(NAVAJO, s),
  seneca: (s) => assemble(SENECA, s),
  malibu: (s) => assemble(MALIBU, s),
  aztec: (s) => assemble(AZTEC, s),
  tomahawk: (s) => assemble(TOMAHAWK, s),
  cheyenne: (s) => assemble(CHEYENNE, s),
  enforcer: (s) => assemble(ENFORCER, s),
  birddog: (s) => assemble(BIRDDOG, s),
  a37: (s) => assemble(A37, s),
  skymaster: (s) => assemble(SKYMASTER, s),
  c150: (s) => assemble(C150, s),
  citation: (s) => assemble(CITATION, s),
  citationx: (s) => assemble(CITATIONX, s),
  c195: (s) => assemble(C195, s),
  c310: (s) => assemble(C310, s),
  c185: (s) => assemble(C185, s),
  agwagon: (s) => assemble(AGWAGON, s),
  lvlls: (s) => assemble(LVLLS, s),
  do17: (s) => assemble(DO17, s),
  defiant: (s) => assemble(DEFIANT, s),
  blenheim: (s) => assemble(BLENHEIM, s),
  folgore: (s) => assemble(FOLGORE, s),
  do335: (s) => assemble(DO335, s),
  g4m: (s) => assemble(G4M, s),
  skyraider: (s) => assemble(SKYRAIDER, s),
  vampire: (s) => assemble(VAMPIRE, s),
  draken: (s) => assemble(DRAKEN, s),
  a7: (s) => assemble(A7, s),
  victor: (s) => assemble(VICTOR, s),
  su25: (s) => assemble(SU25, s),
  tu160: (s) => assemble(TU160, s),
  j20: (s) => assemble(J20, s),
  tristar: (s) => assemble(TRISTAR, s),
  beluga: (s) => assemble(BELUGA, s),
  tu144: (s) => assemble(TU144, s),
  hp400: (s) => assemble(HP400, s),
  dh4: (s) => assemble(DH4, s),
  be2: (s) => assemble(BE2, s),
  pup: (s) => assemble(PUP, s),
  breguet14: (s) => assemble(BREGUET14, s),
  nieuport28: (s) => assemble(NIEUPORT28, s),
  ca3: (s) => assemble(CA3, s),
  junkersj1: (s) => assemble(JUNKERSJ1, s),
  staaken: (s) => assemble(STAAKEN, s),
  d8: (s) => assemble(D8, s),
  felixstowe: (s) => assemble(FELIXSTOWE, s),
  lilienthal: (s) => assemble(LILIENTHAL, s),
  langley: (s) => assemble(LANGLEY, s),
  bis14: (s) => assemble(BIS14, s),
  junebug: (s) => assemble(JUNEBUG, s),
  cody1: (s) => assemble(CODY1, s),
  silverdart: (s) => assemble(SILVERDART, s),
  antoinette: (s) => assemble(ANTOINETTE, s),
  roe1: (s) => assemble(ROE1, s),
  farman3: (s) => assemble(FARMAN3, s),
  fabre: (s) => assemble(FABRE, s),
  coanda: (s) => assemble(COANDA, s),
  curtissd: (s) => assemble(CURTISSD, s),
  vinfiz: (s) => assemble(VINFIZ, s),
  moraneh: (s) => assemble(MORANEH, s),
};

/** The same fighters in an enemy ace's red and black. */
export const ACES: Partial<Record<Airframe, (style: Style) => PlaneModel>> = {
  zero: (s) => assemble(aced(ZERO), s),
  corsair: (s) => assemble(aced(CORSAIR), s),
  f86: (s) => assemble(aced(F86), s),
  mig15: (s) => assemble(aced(MIG15), s),
  bf109: (s) => assemble(aced(BF109), s),
  mig21: (s) => assemble(aced(MIG21), s),
  f4: (s) => assemble(aced(F4), s),
  su27: (s) => assemble(aced(SU27), s),
  f15: (s) => assemble(aced(F15), s),
};

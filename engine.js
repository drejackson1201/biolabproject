// engine.js: HOW an impulse moves (the excitable-tissue simulation)
// Every site follows three rules:
//   1. Excitation: an arriving impulse depolarizes the site unless it is refractory.
//   2. Refractoriness: after depolarizing, the site ignores impulses for its ERP.
//   3. Propagation: a depolarizing site sends impulses along its pathways.
// Pacemakers also fire on their own clocks. Time advances in exact 1 ms steps.
// A line-by-line translation of the original project's engine.cpp.

const AGE_REST = 0xFFFF;           // "depolarized long ago, or never"
const NO_SITE = 255;
const EVENT = { ACTIVATED: 0, SPONTANEOUS: 1, BLOCKED: 2, CONCEALED: 3 };

// ---- random numbers ------------------------------------------------------------
// xorshift32: a tiny generator. ">>> 0" keeps every value an unsigned 32-bit
// integer, exactly like the C++ original.
class Random {
  constructor(seed) { this.state = seed >>> 0; }
  next() {
    let x = this.state;
    x = (x ^ (x << 13)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ (x << 5)) >>> 0;
    this.state = x;
    return x;
  }
  below(n) {                       // a whole number from 0 to n - 1
    return Math.floor(this.next() * n / 4294967296);
  }
}

// Scrambles a seed so related seeds give unrelated sequences.
function mixSeed(x) {
  x = (x + 0x9E3779B9) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  x = Math.imul(x, 0x85EBCA6B) >>> 0;
  x = (x ^ (x >>> 13)) >>> 0;
  x = Math.imul(x, 0xC2B2AE35) >>> 0;
  x = (x ^ (x >>> 16)) >>> 0;
  return x || 0x6D2B79F5;
}

// ---- which pathways touch each site (built once) ---------------------------------
const PATHWAYS_AT = SITES.map(() => []);
PATHWAYS.forEach((p, k) => { PATHWAYS_AT[p.a].push(k); PATHWAYS_AT[p.b].push(k); });

// ---- creating the engine -----------------------------------------------------------
function createEngine(seed) {
  const engine = {
    // electrical state of every site
    sites: SITES.map(() => ({ age: AGE_REST, erp: 0, apd: 0, origin: NO_SITE,
                              activated: false, spontaneous: false, style: ORIGIN.PLAIN, wave: 0 })),
    // impulses travelling along each pathway:
    // [k * 2] = a -> b, [k * 2 + 1] = b -> a
    transit: PATHWAYS.flatMap(() => [{ countdown: 0, origin: NO_SITE, wave: 0 },
                                     { countdown: 0, origin: NO_SITE, wave: 0 }]),
    pacemakers: [],
    rhythm: RHYTHM.NSR,
    fibCountdown: 0,
    fibRandom: null,
    timeMs: 0,
    nextWave: 1,
    seed: (seed >>> 0) || 0x2545F491,
    switches: 0,
    listener: null,                // optional: receives every event (used for checking)
  };
  engine.fibRandom = new Random(mixSeed(engine.seed));
  setRhythm(engine, RHYTHM.NSR);
  return engine;
}

// ---- switching rhythm ---------------------------------------------------------------
function setRhythm(engine, rhythm) {
  const r = RHYTHMS[rhythm];
  engine.rhythm = rhythm;
  engine.switches = (engine.switches + 1) >>> 0;
  // Impulses still in flight belong to the old rhythm.
  for (const t of engine.transit) t.countdown = 0;
  // Each pacemaker gets its own clock and its own random stream.
  engine.pacemakers = r.pacemakers.map((def, p) => ({
    site: def.site,
    style: def.style,
    baseCycle: def.cycleMs,
    jitter: def.jitter,
    random: new Random(mixSeed((engine.seed ^ Math.imul(0x01000193, p + 1) ^ (rhythm << 24) ^ (engine.switches << 8)) >>> 0)),
    phase: 0,
    cycle: def.firstMs || def.cycleMs,      // the first beat comes after firstMs
  }));
  engine.fibRandom = new Random(mixSeed((engine.seed ^ 0xF1B0F1B0 ^ (rhythm << 20) ^ engine.switches) >>> 0));
  engine.fibCountdown = r.fibrillation ? (r.fibrillation.firstMs || 1) : 1;
}

// ---- helpers ------------------------------------------------------------------------------
function isExcitable(engine, s) {
  return engine.sites[s].age >= engine.sites[s].erp;
}

function emit(engine, site, origin, wave, kind, from) {
  if (engine.listener) engine.listener({ timeMs: engine.timeMs, site, origin, wave, kind, from });
}

// Length of a pacemaker's next cycle, with its beat-to-beat variability.
function drawCycle(pm) {
  if (pm.jitter === 0) return pm.baseCycle;
  const span = Math.floor(pm.baseCycle * pm.jitter / 1000);
  const offset = pm.random.below(2 * span + 1) - span;
  return Math.max(1, pm.baseCycle + offset);
}

// Extra AV-node delay: the less the compact node has recovered since its last
// activation, the slower it conducts (decremental conduction). The extra delay
// halves every halfLifeMs of recovery (an integer approximation, as in the original).
function avNodeExtraDelay(engine, r, compactSite) {
  const c = engine.sites[compactSite];
  const extra = r.avNode.extraMs, half = r.avNode.halfLifeMs;
  if (extra === 0 || !c.activated || c.age === AGE_REST) return 0;
  const recovery = c.age - c.erp;
  if (recovery <= 0) return extra;
  const halvings = Math.floor(recovery / half);
  if (halvings >= 16) return 0;
  const frac = recovery % half;
  let v = (extra << 8) >>> halvings;
  v -= Math.floor(v * frac / (2 * half));
  return v >>> 8;
}

// ---- depolarize one site ------------------------------------------------------------------
function activate(engine, s, origin, wave, spontaneous, style, from) {
  const r = RHYTHMS[engine.rhythm];
  const site = engine.sites[s];
  const tp = r.tissue[SITES[s].tissue];

  let erp = tp.erpMin;
  if (tp.erpMax > tp.erpMin) erp += engine.fibRandom.below(tp.erpMax - tp.erpMin + 1);
  site.age = 0;
  site.erp = erp;
  site.apd = tp.apd + (erp - tp.erpMin);
  site.origin = origin;
  site.wave = wave;
  site.activated = true;
  site.spontaneous = spontaneous;
  site.style = spontaneous ? style : ORIGIN.PLAIN;

  // Any depolarization restarts this site's pacemaker clock (phase reset).
  for (const pm of engine.pacemakers) {
    if (pm.site === s) { pm.phase = 0; pm.cycle = drawCycle(pm); }
  }
  emit(engine, s, origin, wave, spontaneous ? EVENT.SPONTANEOUS : EVENT.ACTIVATED, from);

  // Send an impulse along every open pathway touching this site.
  for (const k of PATHWAYS_AT[s]) {
    const p = PATHWAYS[k];
    const forward = p.a === s;                         // a -> b is the normal direction
    const target = forward ? p.b : p.a;
    if (target === from) continue;                     // just came from there: refractory
    const open = forward ? r.anterograde : r.retrograde;
    if (!(open & bit(p.type))) continue;               // pathway blocked in this rhythm

    let delay = p.delayMs;
    if (p.type === PATH.AV_NODE && forward) delay += avNodeExtraDelay(engine, r, target);
    if (tp.fibrillating) {
      const f = r.fibrillation;
      if (engine.fibRandom.below(100) < f.blockPercent) continue;   // functional block
      if (f.slowPercent) delay = Math.floor(delay * f.slowPercent / 100);
      const j = f.jitterPercent;
      delay = Math.floor(delay * (100 - j + engine.fibRandom.below(2 * j + 1)) / 100);
    }
    delay = Math.min(60000, Math.max(1, delay));

    const t = engine.transit[k * 2 + (forward ? 0 : 1)];
    if (t.countdown === 0 || delay < t.countdown) {    // keep the earliest arrival
      t.countdown = delay;
      t.origin = origin;
      t.wave = wave;
    }
  }
}

// ---- an impulse reaches the far end of a pathway --------------------------------------
function deliver(engine, k, backwards) {
  const r = RHYTHMS[engine.rhythm];
  const p = PATHWAYS[k];
  const target = backwards ? p.a : p.b;
  const from = backwards ? p.b : p.a;
  const t = engine.transit[k * 2 + (backwards ? 1 : 0)];
  const site = engine.sites[target];
  if (site.age >= site.erp) {
    activate(engine, target, t.origin, t.wave, false, ORIGIN.PLAIN, from);
    return;
  }
  // Refractory: the impulse dies. In the compact AV node, a late blocked impulse
  // still prolongs refractoriness ("concealed conduction").
  const w = r.avNode.concealWindowPercent;
  if (SITES[target].tissue === TISSUE.AVN_COMPACT && w && site.age * 100 >= site.erp * w) {
    const newErp = Math.min(60000, site.age + r.avNode.concealExtendMs);
    if (newErp > site.erp) site.erp = newErp;
    emit(engine, target, t.origin, t.wave, EVENT.CONCEALED, from);
  } else {
    emit(engine, target, t.origin, t.wave, EVENT.BLOCKED, from);
  }
}

// ---- advance the simulation by exactly 1 ms ------------------------------------------------
function stepEngine(engine) {
  const r = RHYTHMS[engine.rhythm];
  engine.timeMs += 1;
  for (const site of engine.sites) if (site.age < AGE_REST) site.age += 1;
  for (const pm of engine.pacemakers) if (pm.phase < 0xFFFF) pm.phase += 1;

  // 1. Impulses arriving now. Collect them first, so impulses launched during
  //    this millisecond are not advanced twice.
  const arrivals = [];
  for (let i = 0; i < engine.transit.length; i++) {
    const t = engine.transit[i];
    if (t.countdown && --t.countdown === 0) arrivals.push(i);
  }
  for (const i of arrivals) deliver(engine, i >> 1, (i & 1) === 1);

  // 2. Pacemakers that reached the end of their cycle and are excitable fire.
  for (const pm of engine.pacemakers) {
    if (pm.phase >= pm.cycle && isExcitable(engine, pm.site)) {
      activate(engine, pm.site, pm.site, engine.nextWave++, true, pm.style, NO_SITE);
    }
  }

  // 3. Fibrillation: new wavelets keep arising (wave break, focal firing).
  const f = r.fibrillation;
  if (f) {
    if (engine.fibCountdown) engine.fibCountdown -= 1;
    if (engine.fibCountdown === 0) {
      for (let tries = 0; tries < 4; tries++) {
        const s = f.sites[engine.fibRandom.below(f.sites.length)];
        if (isExcitable(engine, s)) {
          activate(engine, s, s, engine.nextWave++, true, ORIGIN.PLAIN, NO_SITE);
          break;
        }
      }
      const next = Math.floor(f.meanIntervalMs * (40 + engine.fibRandom.below(121)) / 100);
      engine.fibCountdown = next || 1;
    }
  }
}

// Progress (0-255) of a pacemaker toward firing, for the display's diastolic glow.
function pacemakerLevel(engine, s) {
  for (const pm of engine.pacemakers) {
    if (pm.site !== s) continue;
    if (pm.cycle === 0) return { level: 0, style: pm.style };
    return { level: Math.min(255, Math.floor(pm.phase * 255 / pm.cycle)), style: pm.style };
  }
  return { level: 0, style: ORIGIN.PLAIN };
}
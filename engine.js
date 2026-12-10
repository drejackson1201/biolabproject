const AGE_REST = 0xFFFF;
const NO_SITE = 255;

const PATHWAYS_AT = SITES.map(() => []);
PATHWAYS.forEach((p, k) => { PATHWAYS_AT[p.a].push(k); PATHWAYS_AT[p.b].push(k); });

function createEngine() {
  return {
    sites: SITES.map(() => ({ age: AGE_REST, erp: 0, apd: 0 })),
    transit: PATHWAYS.flatMap(() => [0, 0]),
    saPhase: 0,
    saCycle: START_DELAY_MS,
  };
}

function isExcitable(engine, s) {
  return engine.sites[s].age >= engine.sites[s].erp;
}

function avNodeExtraDelay(engine, compactSite) {
  const c = engine.sites[compactSite];
  const extra = AV_NODE_DELAY.extraMs, half = AV_NODE_DELAY.halfLifeMs;
  if (c.age === AGE_REST) return 0;
  const recovery = c.age - c.erp;
  if (recovery <= 0) return extra;
  const halvings = Math.floor(recovery / half);
  if (halvings >= 16) return 0;
  const frac = recovery % half;
  let v = (extra << 8) >>> halvings;
  v -= Math.floor(v * frac / (2 * half));
  return v >>> 8;
}

function activate(engine, s, from) {
  const site = engine.sites[s];
  const timing = TISSUE_TIMING[SITES[s].tissue];
  site.age = 0;
  site.erp = timing.erp;
  site.apd = timing.apd;
  if (s === SITE.SA) {
    engine.saPhase = 0;
    engine.saCycle = SA_CYCLE_MS;
  }

  for (const k of PATHWAYS_AT[s]) {
    const p = PATHWAYS[k];
    const forward = p.a === s;
    const target = forward ? p.b : p.a;
    if (target === from) continue;
    if (!forward && !TWO_WAY_PATHS.includes(p.type)) continue;

    let delay = p.delayMs;
    if (p.type === PATH.AV_NODE && forward) delay += avNodeExtraDelay(engine, target);

    const i = k * 2 + (forward ? 0 : 1);
    if (engine.transit[i] === 0 || delay < engine.transit[i]) engine.transit[i] = delay;
  }
}

function deliver(engine, k, backwards) {
  const p = PATHWAYS[k];
  const target = backwards ? p.a : p.b;
  const from = backwards ? p.b : p.a;
  if (isExcitable(engine, target)) activate(engine, target, from);
}

function stepEngine(engine) {
  for (const site of engine.sites) if (site.age < AGE_REST) site.age += 1;
  engine.saPhase += 1;

  const arrivals = [];
  for (let i = 0; i < engine.transit.length; i++) {
    if (engine.transit[i] && --engine.transit[i] === 0) arrivals.push(i);
  }
  for (const i of arrivals) deliver(engine, i >> 1, (i & 1) === 1);

  if (engine.saPhase >= engine.saCycle && isExcitable(engine, SITE.SA)) {
    activate(engine, SITE.SA, NO_SITE);
  }
}

const SVG_NS = "http://www.w3.org/2000/svg";

const COLOR = {
  WAVEFRONT:   [255, 255, 255],
  ATRIAL:      [255, 150, 0],
  CONDUCTION:  [0, 190, 255],
  AV_NODE:     [40, 110, 255],
  VENTRICULAR: [255, 0, 40],
  SINUS:       [50, 255, 40],
  ECTOPIC:     [210, 0, 255],
};

const RESTING = {
  ATRIAL:      [51, 31, 0],
  CONDUCTION:  [0, 43, 51],
  AV_NODE:     [0, 31, 59],
  VENTRICULAR: [51, 0, 31],
  SA_NODE:     [0, 59, 0],
  ESCAPE:      [43, 0, 51],
};

const FLASH_MS = 30;
const ORIGIN_FLASH_MS = 70;
const FADE_TAIL_MS = 120;
const PACEMAKER_RAMP = 110;

function tissueColor(structure) {
  switch (structure) {
    case STRUCTURE.SA_NODE: case STRUCTURE.RIGHT_ATRIUM: case STRUCTURE.LEFT_ATRIUM:
      return COLOR.ATRIAL;
    case STRUCTURE.AV_NODE:
      return COLOR.AV_NODE;
    case STRUCTURE.INTERATRIAL: case STRUCTURE.HIS_BUNDLE: case STRUCTURE.RIGHT_BUNDLE:
    case STRUCTURE.LEFT_BUNDLE: case STRUCTURE.PURKINJE:
      return COLOR.CONDUCTION;
    default:
      return COLOR.VENTRICULAR;
  }
}

function restingTint(structure) {
  switch (structure) {
    case STRUCTURE.SA_NODE: return RESTING.SA_NODE;
    case STRUCTURE.RIGHT_ATRIUM: case STRUCTURE.LEFT_ATRIUM: return RESTING.ATRIAL;
    case STRUCTURE.AV_NODE: return RESTING.AV_NODE;
    case STRUCTURE.ESCAPE_FOCUS: return RESTING.ESCAPE;
    case STRUCTURE.VENT_MUSCLE: return RESTING.VENTRICULAR;
    default: return RESTING.CONDUCTION;
  }
}

function originColor(style) {
  return style === ORIGIN.SINUS ? COLOR.SINUS : COLOR.ECTOPIC;
}

function envelope(age, apd) {
  if (age < FLASH_MS) return 255;
  if (apd < FLASH_MS + 20) apd = FLASH_MS + 20;
  let plateauEnd = Math.floor(apd * 60 / 100);
  if (plateauEnd <= FLASH_MS) plateauEnd = FLASH_MS + 1;
  if (age < plateauEnd) return 255 - Math.floor((age - FLASH_MS) * 40 / (plateauEnd - FLASH_MS));
  if (age < apd) return 215 - Math.floor((age - plateauEnd) * 175 / (apd - plateauEnd));
  if (age < apd + FADE_TAIL_MS) return 40 - Math.floor((age - apd) * 40 / FADE_TAIL_MS);
  return 0;
}

function blend(a, b, weightA) {
  return a.map((v, i) => Math.floor((v * weightA + b[i] * (255 - weightA) + 127) / 255));
}

function siteColor(engine, s) {
  const site = engine.sites[s];
  const structure = SITES[s].structure;
  let color = tissueColor(structure);
  let intensity = 0;

  const active = site.activated && site.age < site.apd + FADE_TAIL_MS;
  if (active) {
    if (site.spontaneous && site.style !== ORIGIN.PLAIN) {
      color = originColor(site.style);
      intensity = site.age < ORIGIN_FLASH_MS ? 255 : envelope(site.age, site.apd);
    } else if (site.age < FLASH_MS) {
      const white = 255 - Math.floor(site.age * 255 / FLASH_MS);
      color = blend(COLOR.WAVEFRONT, color, white);
      intensity = 255;
    } else {
      intensity = envelope(site.age, site.apd);
    }
  }

  const pm = pacemakerLevel(engine, s);
  if (pm.level && pm.style !== ORIGIN.PLAIN && (!active || site.age >= site.apd)) {
    const ramp = Math.floor(Math.floor(pm.level * pm.level / 255) * PACEMAKER_RAMP / 255);
    if (ramp > intensity) { intensity = ramp; color = originColor(pm.style); }
  }

  const rest = restingTint(structure);
  return color.map((c, i) => Math.max(Math.floor(c * intensity / 255), rest[i]));
}

const DRAWN_PATHWAYS = [PATH.INTERATRIAL, PATH.AV_INPUT, PATH.AV_NODE, PATH.AV_HIS,
                        PATH.HIS, PATH.HIS_BRANCH, PATH.BUNDLE, PATH.PURKINJE];
const AV_PATHWAYS = [PATH.AV_INPUT, PATH.AV_NODE, PATH.AV_HIS];

function svgElement(tag, attributes, parent) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const name in attributes) el.setAttribute(name, attributes[name]);
  parent.appendChild(el);
  return el;
}

function createDisplay(svg) {
  const defs = svg.querySelector("defs");
  const pathLayer = svg.querySelector("#pathways");
  const glowLayer = svg.querySelector("#glows");
  const ledLayer = svg.querySelector("#leds");

  for (const p of PATHWAYS) {
    if (!DRAWN_PATHWAYS.includes(p.type)) continue;
    const a = SITES[p.a], b = SITES[p.b];
    svgElement("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y,
                         class: AV_PATHWAYS.includes(p.type) ? "pathway av" : "pathway" }, pathLayer);
  }

  const leds = SITES.map((s, i) => {
    const gradient = svgElement("radialGradient", { id: "glow" + i }, defs);
    const stops = [[0, 0.75], [0.4, 0.28], [1, 0]].map(([offset, opacity]) =>
      svgElement("stop", { offset: offset, "stop-opacity": opacity }, gradient));
    const glow = svgElement("circle", { cx: s.x, cy: s.y, r: 18, fill: "url(#glow" + i + ")", opacity: 0 }, glowLayer);
    const lens = svgElement("circle", { cx: s.x, cy: s.y, r: 15, class: "lens", fill: "rgb(40, 26, 30)" }, ledLayer);
    svgElement("circle", { cx: s.x - 5, cy: s.y - 5, r: 4, class: "shine" }, ledLayer);
    return { stops: stops, glow: glow, lens: lens, last: "" };
  });

  function draw(engine) {
    for (let i = 0; i < leds.length; i++) {
      const [r, g, b] = siteColor(engine, i);
      const key = r + "," + g + "," + b;
      const led = leds[i];
      if (key === led.last) continue;
      led.last = key;
      const max = Math.max(r, g, b);
      const k = max / 255;
      const mix = (c, dark) => Math.round(dark + (c - dark) * Math.min(1, k * 1.6 + 0.12));
      led.lens.setAttribute("fill", `rgb(${mix(r, 40)},${mix(g, 26)},${mix(b, 30)})`);
      if (k < 0.08) { led.glow.setAttribute("opacity", 0); continue; }
      const hue = `rgb(${Math.round(r / max * 255)},${Math.round(g / max * 255)},${Math.round(b / max * 255)})`;
      for (const stop of led.stops) stop.setAttribute("stop-color", hue);
      led.glow.setAttribute("r", 18 + 50 * k);
      led.glow.setAttribute("opacity", k);
    }
  }

  return { leds: leds, draw: draw };
}

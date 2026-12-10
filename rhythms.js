const RHYTHM = { NSR: 0, AF: 1 };

const ORIGIN = { SINUS: 0, ECTOPIC: 1, PLAIN: 2 };

function bpmToMs(bpm) {
  return Math.floor((60000 + Math.floor(bpm / 2)) / bpm);
}

function bit(type) { return 1 << type; }
const ALL_PATHS = (1 << 13) - 1;

const RETRO_DEFAULT = bit(PATH.SA_EXIT) | bit(PATH.ATRIAL) | bit(PATH.INTERATRIAL) |
                      bit(PATH.PURKINJE) | bit(PATH.VENTRICULAR);

function tissue(erpMin, erpMax, apd, fibrillating) {
  return { erpMin: erpMin, erpMax: erpMax, apd: apd, fibrillating: fibrillating };
}
const T_SINUS  = tissue(200, 200, 150, false);
const T_ATRIAL = tissue(200, 200, 160, false);
const T_AVN_E  = tissue(250, 250, 150, false);
const T_AVN_C  = tissue(350, 350, 180, false);
const T_HIS    = tissue(330, 330, 300, false);
const T_PURK   = tissue(330, 330, 300, false);
const T_VENT   = tissue(250, 250, 270, false);

function pacemaker(siteCode, style, cycleMs, jitterPermille, firstMs) {
  return { site: SITE[siteCode], style: style, cycleMs: cycleMs, jitter: jitterPermille, firstMs: firstMs };
}

const LATENT_ESCAPE = pacemaker("ESCAPE", ORIGIN.ECTOPIC, bpmToMs(30), 10, bpmToMs(30));

const AV_NODE_NORMAL = { extraMs: 140, halfLifeMs: 60, concealWindowPercent: 60, concealExtendMs: 60 };

const START_DELAY_MS = 300;

const RHYTHMS = [];

RHYTHMS[RHYTHM.NSR] = {
  name: "Normal sinus rhythm",
  anterograde: ALL_PATHS,
  retrograde: RETRO_DEFAULT,
  tissue: [T_SINUS, T_ATRIAL, T_AVN_E, T_AVN_C, T_HIS, T_PURK, T_VENT],
  pacemakers: [
    pacemaker("SA", ORIGIN.SINUS, bpmToMs(75), 0, START_DELAY_MS),
    LATENT_ESCAPE,
  ],
  fibrillation: null,
  avNode: AV_NODE_NORMAL,
};
const AF_TRIGGER_SITES = [
  "LA_POST", "LA_POST", "LA_POST", "LA_LAT", "LA_LAT", "LA_INF",
  "LA_ROOF", "LA_APP", "LA_ROOF_ANT", "RA_LAT", "RA_LOW", "RA_POST",
  "RA_MID", "RA_HIGH", "RA_ANT", "RA_SEPT",
].map((code) => SITE[code]);

RHYTHMS[RHYTHM.AF] = {
  name: "Atrial fibrillation",
  anterograde: ALL_PATHS,
  retrograde: RETRO_DEFAULT,
  tissue: [
    tissue(90, 140, 100, true),
    tissue(90, 140, 100, true),
    tissue(180, 240, 140, false),
    tissue(300, 380, 170, false),
    tissue(260, 260, 250, false),
    tissue(260, 260, 250, false),
    tissue(220, 220, 240, false),
  ],
  pacemakers: [
    pacemaker("SA", ORIGIN.SINUS, bpmToMs(75), 0, START_DELAY_MS),
    LATENT_ESCAPE,
  ],
  fibrillation: { meanIntervalMs: 55, firstMs: 150, blockPercent: 22, jitterPercent: 35,
                  slowPercent: 150, sites: AF_TRIGGER_SITES },
  avNode: { extraMs: 160, halfLifeMs: 70, concealWindowPercent: 50, concealExtendMs: 80 },
};

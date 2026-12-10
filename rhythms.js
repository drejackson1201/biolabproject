// rhythms.js: WHAT MAKES EACH RHYTHM DIFFERENT
// A rhythm is not an animation. It only sets the tissue's properties; the
// simulation (engine.js) then produces the pattern. Values from the original.

const RHYTHM = { NSR: 0, AF: 1, CHB: 2, VT: 3, VF: 4 };   // same numbers as data-rhythm

// How the display marks the site where an impulse STARTS
const ORIGIN = { SINUS: 0, ECTOPIC: 1, PLAIN: 2 };         // green, magenta, no special color

// Heart rate (beats per minute) -> cycle length (ms), rounded like the original
function bpmToMs(bpm) {
  return Math.floor((60000 + Math.floor(bpm / 2)) / bpm);
}

// Pathway types are combined into one number, one bit per type (a "bit mask")
function bit(type) { return 1 << type; }
const ALL_PATHS = (1 << 13) - 1;   // all 13 pathway types switched on

// Pathway types that can also conduct backwards (retrograde): muscle and the Purkinje mesh
const RETRO_DEFAULT = bit(PATH.SA_EXIT) | bit(PATH.ATRIAL) | bit(PATH.INTERATRIAL) |
                      bit(PATH.PURKINJE) | bit(PATH.VENTRICULAR);

// Electrical properties of one tissue type
function tissue(erpMin, erpMax, apd, fibrillating) {
  return { erpMin: erpMin, erpMax: erpMax, apd: apd, fibrillating: fibrillating };
}
//                     ERPmin ERPmax APD  fibrillating
const T_SINUS  = tissue(200, 200, 150, false);
const T_ATRIAL = tissue(200, 200, 160, false);
const T_AVN_E  = tissue(250, 250, 150, false);   // AV node entry
const T_AVN_C  = tissue(350, 350, 180, false);   // compact AV node
const T_HIS    = tissue(330, 330, 300, false);
const T_PURK   = tissue(330, 330, 300, false);
const T_VENT   = tissue(250, 250, 270, false);

// A pacemaker fires on its own clock.
// jitter = beat-to-beat variability in per mille (10 = +/-1 %);
// firstMs = delay before its first beat after the rhythm starts.
function pacemaker(siteCode, style, cycleMs, jitterPermille, firstMs) {
  return { site: SITE[siteCode], style: style, cycleMs: cycleMs, jitter: jitterPermille, firstMs: firstMs };
}

// The ventricular escape focus exists in every rhythm but normally never fires.
const LATENT_ESCAPE = pacemaker("ESCAPE", ORIGIN.ECTOPIC, bpmToMs(30), 10, bpmToMs(30));

// AV-node behavior (explained and used in step 11)
const AV_NODE_NORMAL = { extraMs: 140, halfLifeMs: 60, concealWindowPercent: 60, concealExtendMs: 60 };

const START_DELAY_MS = 300;   // first impulse of a newly selected rhythm

// The rhythms, stored by number. Tissue order must match TISSUE in anatomy.js:
// [SINUS, ATRIAL, AVN_ENTRY, AVN_COMPACT, HIS_BUNDLE, PURKINJE, VENTRICULAR]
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
// Where new fibrillation wavelets may start (repeating a site makes it more likely).
const AF_TRIGGER_SITES = [
  "LA_POST", "LA_POST", "LA_POST", "LA_LAT", "LA_LAT", "LA_INF",     // pulmonary-vein region
  "LA_ROOF", "LA_APP", "LA_ROOF_ANT", "RA_LAT", "RA_LOW", "RA_POST",
  "RA_MID", "RA_HIGH", "RA_ANT", "RA_SEPT",
].map((code) => SITE[code]);

const VF_TRIGGER_SITES = [
  "IVS_1", "IVS_2", "IVS_3", "LV_APEX", "LV_APLAT", "ESCAPE",
  "LV_LAT_LOW", "LV_LAT_MID", "LV_LAT_HIGH", "LV_BASE_LAT", "LV_BASE_SEPT",
  "RV_OUT", "RV_BASE", "RV_FREE_HIGH", "RV_FREE_MID", "RV_FREE_LOW",
  "RV_INF", "RV_APEX", "PK_L1", "PK_L2", "PK_L3", "PK_R1", "PK_R2", "PK_R3",
].map((code) => SITE[code]);

// ---- Atrial fibrillation --------------------------------------------------------
RHYTHMS[RHYTHM.AF] = {
  name: "Atrial fibrillation",
  anterograde: ALL_PATHS,
  retrograde: RETRO_DEFAULT,
  tissue: [
    tissue(90, 140, 100, true),    // SA node tissue is swept along by the wavelets
    tissue(90, 140, 100, true),    // remodeled atria: short, uneven refractoriness
    tissue(180, 240, 140, false),
    tissue(300, 380, 170, false),
    tissue(260, 260, 250, false),  // fast, irregular rates shorten His-Purkinje
    tissue(260, 260, 250, false),  //   and ventricular refractoriness
    tissue(220, 220, 240, false),
  ],
  pacemakers: [
    pacemaker("SA", ORIGIN.SINUS, bpmToMs(75), 0, START_DELAY_MS),
    LATENT_ESCAPE,
  ],
  // a new wavelet every ~55 ms; 22 % of fibrillatory impulses fail on a
  // pathway; delays vary +/-35 %; conduction 1.5x slower than normal
  fibrillation: { meanIntervalMs: 55, firstMs: 150, blockPercent: 22, jitterPercent: 35,
                  slowPercent: 150, sites: AF_TRIGGER_SITES },
  avNode: { extraMs: 160, halfLifeMs: 70, concealWindowPercent: 50, concealExtendMs: 80 },
};

// ---- Third-degree (complete) AV block ---------------------------------------------
RHYTHMS[RHYTHM.CHB] = {
  name: "Complete heart block",
  anterograde: ALL_PATHS & ~bit(PATH.HIS_BRANCH),   // blocked below the His bundle
  retrograde: RETRO_DEFAULT,
  tissue: [T_SINUS, T_ATRIAL, T_AVN_E, T_AVN_C, T_HIS, T_PURK,
           tissue(300, 300, 330, false)],          // slow rate: longer ventricular APD
  pacemakers: [
    pacemaker("SA", ORIGIN.SINUS, bpmToMs(80), 15, START_DELAY_MS),       // atrial clock
    pacemaker("ESCAPE", ORIGIN.ECTOPIC, bpmToMs(30), 10, 1500),            // ventricular clock
  ],
  fibrillation: null,
  avNode: AV_NODE_NORMAL,
};

// ---- Ventricular tachycardia ---------------------------------------------------------
RHYTHMS[RHYTHM.VT] = {
  name: "Ventricular tachycardia",
  anterograde: ALL_PATHS & ~bit(PATH.AV_HIS),       // AV dissociation
  retrograde: RETRO_DEFAULT,
  tissue: [T_SINUS, T_ATRIAL, T_AVN_E, T_AVN_C, T_HIS, T_PURK,
           tissue(200, 200, 210, false)],          // fast rate: shorter ventricular APD
  pacemakers: [
    pacemaker("SA", ORIGIN.SINUS, bpmToMs(75), 10, START_DELAY_MS + 150),
    pacemaker("LV_LAT_MID", ORIGIN.ECTOPIC, bpmToMs(180), 0, START_DELAY_MS),   // VT focus
    LATENT_ESCAPE,
  ],
  fibrillation: null,
  avNode: AV_NODE_NORMAL,
};

// ---- Ventricular fibrillation ---------------------------------------------------------
RHYTHMS[RHYTHM.VF] = {
  name: "Ventricular fibrillation",
  anterograde: ALL_PATHS & ~(bit(PATH.AV_HIS) | bit(PATH.PURKINJE) | bit(PATH.BUNDLE)),
  retrograde: bit(PATH.SA_EXIT) | bit(PATH.ATRIAL) | bit(PATH.INTERATRIAL) |
              bit(PATH.PURKINJE_MUSCLE) | bit(PATH.VENTRICULAR),
  tissue: [T_SINUS, T_ATRIAL, T_AVN_E, T_AVN_C, T_HIS,
           tissue(110, 170, 120, true),            // distal Purkinje joins the fibrillation
           tissue(90, 150, 110, true)],            // short, uneven ventricular refractoriness
  pacemakers: [
    pacemaker("SA", ORIGIN.SINUS, bpmToMs(75), 10, START_DELAY_MS),
    LATENT_ESCAPE,
  ],
  // a new wavelet every ~35 ms; 25 % block; delays vary +/-40 %; 1.5x slower
  fibrillation: { meanIntervalMs: 35, firstMs: 100, blockPercent: 25, jitterPercent: 40,
                  slowPercent: 150, sites: VF_TRIGGER_SITES },
  avNode: AV_NODE_NORMAL,
};

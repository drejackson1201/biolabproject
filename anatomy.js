
const STRUCTURE = {
  SA_NODE: 0, RIGHT_ATRIUM: 1, INTERATRIAL: 2, LEFT_ATRIUM: 3, AV_NODE: 4,
  HIS_BUNDLE: 5, RIGHT_BUNDLE: 6, LEFT_BUNDLE: 7, PURKINJE: 8,
  VENT_MUSCLE: 9, ESCAPE_FOCUS: 10,
};

const TISSUE = {
  SINUS: 0, ATRIAL: 1, AVN_ENTRY: 2, AVN_COMPACT: 3, HIS_BUNDLE: 4, PURKINJE: 5, VENTRICULAR: 6,
};

const SITES = [
  { code: "SA",           name: "Sinoatrial (SA) node",                          structure: STRUCTURE.SA_NODE,          tissue: TISSUE.SINUS,        x: 300, y: 205 },  // 0
  { code: "RA_HIGH",      name: "High lateral right atrium (crista terminalis)", structure: STRUCTURE.RIGHT_ATRIUM,     tissue: TISSUE.ATRIAL,       x: 240, y: 250 },  // 1
  { code: "RA_LAT",       name: "Lateral right atrial wall",                     structure: STRUCTURE.RIGHT_ATRIUM,     tissue: TISSUE.ATRIAL,       x: 195, y: 330 },  // 2
  { code: "RA_LOW",       name: "Low lateral right atrium",                      structure: STRUCTURE.RIGHT_ATRIUM,     tissue: TISSUE.ATRIAL,       x: 215, y: 420 },  // 3
  { code: "RA_POST",      name: "Posterior-inferior right atrium (near IVC)",    structure: STRUCTURE.RIGHT_ATRIUM,     tissue: TISSUE.ATRIAL,       x: 300, y: 455 },  // 4
  { code: "RA_MID",       name: "Mid right atrium",                              structure: STRUCTURE.RIGHT_ATRIUM,     tissue: TISSUE.ATRIAL,       x: 315, y: 335 },  // 5
  { code: "RA_ANT",       name: "Anterior right atrium / appendage",             structure: STRUCTURE.RIGHT_ATRIUM,     tissue: TISSUE.ATRIAL,       x: 380, y: 240 },  // 6
  { code: "BB_R",         name: "Bachmann's bundle (right portion)",             structure: STRUCTURE.INTERATRIAL,      tissue: TISSUE.ATRIAL,       x: 440, y: 220 },  // 7
  { code: "BB_L",         name: "Bachmann's bundle (left portion)",              structure: STRUCTURE.INTERATRIAL,      tissue: TISSUE.ATRIAL,       x: 520, y: 210 },  // 8
  { code: "LA_ROOF_ANT",  name: "Anterior left atrial roof",                     structure: STRUCTURE.LEFT_ATRIUM,      tissue: TISSUE.ATRIAL,       x: 590, y: 240 },  // 9
  { code: "LA_ROOF",      name: "Left atrial roof",                              structure: STRUCTURE.LEFT_ATRIUM,      tissue: TISSUE.ATRIAL,       x: 680, y: 225 },  // 10
  { code: "LA_APP",       name: "Left atrial appendage",                         structure: STRUCTURE.LEFT_ATRIUM,      tissue: TISSUE.ATRIAL,       x: 775, y: 255 },  // 11
  { code: "LA_LAT",       name: "Lateral left atrium (left pulmonary veins)",    structure: STRUCTURE.LEFT_ATRIUM,      tissue: TISSUE.ATRIAL,       x: 790, y: 345 },  // 12
  { code: "LA_POST",      name: "Posterior left atrial wall (pulmonary veins)",  structure: STRUCTURE.LEFT_ATRIUM,      tissue: TISSUE.ATRIAL,       x: 670, y: 340 },  // 13
  { code: "LA_INF",       name: "Inferior left atrium (mitral annulus)",         structure: STRUCTURE.LEFT_ATRIUM,      tissue: TISSUE.ATRIAL,       x: 585, y: 425 },  // 14
  { code: "RA_SEPT",      name: "Low septal right atrium (triangle of Koch)",    structure: STRUCTURE.RIGHT_ATRIUM,     tissue: TISSUE.ATRIAL,       x: 372, y: 405 },  // 15
  { code: "AVN_1",        name: "AV node, transitional (entry) zone",            structure: STRUCTURE.AV_NODE,          tissue: TISSUE.AVN_ENTRY,    x: 410, y: 455 },  // 16
  { code: "AVN_2",        name: "AV node, compact node",                         structure: STRUCTURE.AV_NODE,          tissue: TISSUE.AVN_COMPACT,  x: 466, y: 468 },  // 17
  { code: "HIS_1",        name: "Bundle of His, penetrating portion",            structure: STRUCTURE.HIS_BUNDLE,       tissue: TISSUE.HIS_BUNDLE,   x: 488, y: 525 },  // 18
  { code: "HIS_2",        name: "Bundle of His, branching portion",              structure: STRUCTURE.HIS_BUNDLE,       tissue: TISSUE.HIS_BUNDLE,   x: 500, y: 585 },  // 19
  { code: "LBB_1",        name: "Left bundle branch, proximal",                  structure: STRUCTURE.LEFT_BUNDLE,      tissue: TISSUE.HIS_BUNDLE,   x: 548, y: 630 },  // 20
  { code: "LBB_2",        name: "Left bundle branch, mid (fascicle origin)",     structure: STRUCTURE.LEFT_BUNDLE,      tissue: TISSUE.HIS_BUNDLE,   x: 562, y: 700 },  // 21
  { code: "LBB_3",        name: "Left bundle branch, distal",                    structure: STRUCTURE.LEFT_BUNDLE,      tissue: TISSUE.HIS_BUNDLE,   x: 580, y: 770 },  // 22
  { code: "PK_L1",        name: "LV apical Purkinje fibers",                     structure: STRUCTURE.PURKINJE,         tissue: TISSUE.PURKINJE,     x: 612, y: 840 },  // 23
  { code: "LV_APEX",      name: "Left ventricular apex",                         structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 605, y: 905 },  // 24
  { code: "LV_APLAT",     name: "LV apical-lateral wall",                        structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 690, y: 878 },  // 25
  { code: "ESCAPE",       name: "Ventricular escape focus (distal LV)",          structure: STRUCTURE.ESCAPE_FOCUS,     tissue: TISSUE.VENTRICULAR,  x: 748, y: 838 },  // 26
  { code: "PK_L2",        name: "LV inferolateral Purkinje fibers",              structure: STRUCTURE.PURKINJE,         tissue: TISSUE.PURKINJE,     x: 700, y: 790 },  // 27
  { code: "LV_LAT_LOW",   name: "LV lateral wall, low",                          structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 798, y: 765 },  // 28
  { code: "PK_L3",        name: "LV anterolateral Purkinje fibers",              structure: STRUCTURE.PURKINJE,         tissue: TISSUE.PURKINJE,     x: 745, y: 650 },  // 29
  { code: "LV_LAT_MID",   name: "LV lateral wall, mid (VT focus)",               structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 820, y: 660 },  // 30
  { code: "LV_LAT_HIGH",  name: "LV lateral wall, high",                         structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 812, y: 560 },  // 31
  { code: "LV_BASE_LAT",  name: "LV base, posterolateral",                       structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 760, y: 500 },  // 32
  { code: "LV_BASE_SEPT", name: "LV base, septal",                               structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 568, y: 512 },  // 33
  { code: "IVS_1",        name: "Interventricular septum, upper",                structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 503, y: 672 },  // 34
  { code: "IVS_2",        name: "Interventricular septum, mid",                  structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 510, y: 740 },  // 35
  { code: "IVS_3",        name: "Interventricular septum, low",                  structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 528, y: 812 },  // 36
  { code: "RBB_3",        name: "Right bundle branch, distal",                   structure: STRUCTURE.RIGHT_BUNDLE,     tissue: TISSUE.HIS_BUNDLE,   x: 458, y: 775 },  // 37
  { code: "RBB_2",        name: "Right bundle branch, mid",                      structure: STRUCTURE.RIGHT_BUNDLE,     tissue: TISSUE.HIS_BUNDLE,   x: 452, y: 705 },  // 38
  { code: "RBB_1",        name: "Right bundle branch, proximal",                 structure: STRUCTURE.RIGHT_BUNDLE,     tissue: TISSUE.HIS_BUNDLE,   x: 452, y: 628 },  // 39
  { code: "RV_OUT",       name: "RV outflow / basal right septum",               structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 425, y: 545 },  // 40
  { code: "RV_BASE",      name: "RV base (tricuspid annulus)",                   structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 262, y: 515 },  // 41
  { code: "RV_FREE_HIGH", name: "RV free wall, high",                            structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 198, y: 575 },  // 42
  { code: "RV_FREE_MID",  name: "RV free wall, mid",                             structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 205, y: 672 },  // 43
  { code: "PK_R3",        name: "RV free-wall Purkinje fibers",                  structure: STRUCTURE.PURKINJE,         tissue: TISSUE.PURKINJE,     x: 258, y: 636 },  // 44
  { code: "RV_FREE_LOW",  name: "RV free wall, low",                             structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 230, y: 770 },  // 45
  { code: "PK_R2",        name: "Moderator band / RV Purkinje fibers",           structure: STRUCTURE.PURKINJE,         tissue: TISSUE.PURKINJE,     x: 340, y: 765 },  // 46
  { code: "RV_INF",       name: "RV inferior wall",                              structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 335, y: 845 },  // 47
  { code: "PK_R1",        name: "RV apical Purkinje fibers",                     structure: STRUCTURE.PURKINJE,         tissue: TISSUE.PURKINJE,     x: 445, y: 840 },  // 48
  { code: "RV_APEX",      name: "Right ventricular apex",                        structure: STRUCTURE.VENT_MUSCLE,      tissue: TISSUE.VENTRICULAR,  x: 468, y: 902 },  // 49
];

// Look up a site's index by its code, e.g. SITE.AVN_2
const SITE = {};
SITES.forEach((s, index) => { SITE[s.code] = index; });


// Pathway types (each rhythm opens or blocks whole types)
const PATH = {
  SA_EXIT: 0, ATRIAL: 1, INTERATRIAL: 2, AV_INPUT: 3, AV_NODE: 4, AV_HIS: 5, HIS: 6,
  HIS_BRANCH: 7, BUNDLE: 8, BUNDLE_MUSCLE: 9, PURKINJE: 10, PURKINJE_MUSCLE: 11, VENTRICULAR: 12,
};

// One conduction pathway: a is the normal upstream end, b the downstream end.
function pathway(fromCode, toCode, type, delayMs) {
  return { a: SITE[fromCode], b: SITE[toCode], type: type, delayMs: delayMs };
}

// The 79 pathways, in the original order. Delays are chosen so normal sinus
// rhythm matches textbook timing (P ~80 ms, PR ~160 ms, QRS ~80 ms).
const PATHWAYS = [
  // SA node exit into the atrium
  pathway("SA",           "RA_HIGH",      PATH.SA_EXIT,          10),
  pathway("SA",           "RA_ANT",       PATH.SA_EXIT,          14),
  // atrial muscle, cell to cell
  pathway("RA_HIGH",      "RA_LAT",       PATH.ATRIAL,           15),
  pathway("RA_HIGH",      "RA_MID",       PATH.ATRIAL,           15),
  pathway("RA_HIGH",      "RA_ANT",       PATH.ATRIAL,           18),
  pathway("RA_ANT",       "RA_MID",       PATH.ATRIAL,           15),
  pathway("RA_LAT",       "RA_MID",       PATH.ATRIAL,           16),
  pathway("RA_LAT",       "RA_LOW",       PATH.ATRIAL,           18),
  pathway("RA_MID",       "RA_LOW",       PATH.ATRIAL,           20),
  pathway("RA_MID",       "RA_SEPT",      PATH.ATRIAL,           12),
  pathway("RA_MID",       "RA_POST",      PATH.ATRIAL,           22),
  pathway("RA_LOW",       "RA_POST",      PATH.ATRIAL,           15),
  pathway("RA_POST",      "RA_SEPT",      PATH.ATRIAL,           15),
  // interatrial routes (Bachmann's bundle, coronary sinus)
  pathway("RA_ANT",       "BB_R",         PATH.INTERATRIAL,      8),
  pathway("BB_R",         "BB_L",         PATH.INTERATRIAL,      8),
  pathway("BB_L",         "LA_ROOF_ANT",  PATH.INTERATRIAL,      8),
  pathway("RA_SEPT",      "LA_INF",       PATH.INTERATRIAL,      25),
  // atrial muscle, cell to cell
  pathway("LA_ROOF_ANT",  "LA_ROOF",      PATH.ATRIAL,           14),
  pathway("LA_ROOF",      "LA_APP",       PATH.ATRIAL,           15),
  pathway("LA_ROOF_ANT",  "LA_POST",      PATH.ATRIAL,           18),
  pathway("LA_ROOF",      "LA_POST",      PATH.ATRIAL,           16),
  pathway("LA_APP",       "LA_LAT",       PATH.ATRIAL,           20),
  pathway("LA_POST",      "LA_LAT",       PATH.ATRIAL,           26),
  pathway("LA_POST",      "LA_INF",       PATH.ATRIAL,           20),
  pathway("LA_LAT",       "LA_INF",       PATH.ATRIAL,           28),
  // atria into the AV node
  pathway("RA_SEPT",      "AVN_1",        PATH.AV_INPUT,         8),
  pathway("LA_INF",       "AVN_1",        PATH.AV_INPUT,         20),
  // through the AV node (slow; extra delay added in engine.js)
  pathway("AVN_1",        "AVN_2",        PATH.AV_NODE,          55),
  // AV node into the His bundle
  pathway("AVN_2",        "HIS_1",        PATH.AV_HIS,           20),
  // within the His bundle
  pathway("HIS_1",        "HIS_2",        PATH.HIS,              6),
  // His bundle into the bundle branches
  pathway("HIS_2",        "LBB_1",        PATH.HIS_BRANCH,       6),
  pathway("HIS_2",        "RBB_1",        PATH.HIS_BRANCH,       8),
  // along the bundle branches into the Purkinje network
  pathway("LBB_1",        "LBB_2",        PATH.BUNDLE,           6),
  pathway("LBB_2",        "LBB_3",        PATH.BUNDLE,           6),
  pathway("LBB_2",        "PK_L3",        PATH.BUNDLE,           12),
  pathway("LBB_3",        "PK_L1",        PATH.BUNDLE,           8),
  pathway("LBB_3",        "PK_L2",        PATH.BUNDLE,           10),
  pathway("RBB_1",        "RBB_2",        PATH.BUNDLE,           7),
  pathway("RBB_2",        "RBB_3",        PATH.BUNDLE,           7),
  pathway("RBB_3",        "PK_R1",        PATH.BUNDLE,           8),
  // bundle branches into the septal muscle
  pathway("LBB_1",        "IVS_1",        PATH.BUNDLE_MUSCLE,    30),
  pathway("LBB_2",        "IVS_2",        PATH.BUNDLE_MUSCLE,    22),
  pathway("LBB_3",        "IVS_3",        PATH.BUNDLE_MUSCLE,    20),
  pathway("RBB_2",        "IVS_2",        PATH.BUNDLE_MUSCLE,    25),
  // Purkinje network
  pathway("PK_L1",        "PK_L2",        PATH.PURKINJE,         8),
  pathway("PK_L2",        "PK_L3",        PATH.PURKINJE,         12),
  pathway("PK_R1",        "PK_R2",        PATH.PURKINJE,         8),
  pathway("PK_R2",        "PK_R3",        PATH.PURKINJE,         8),
  // Purkinje fibers into ventricular muscle
  pathway("PK_L1",        "LV_APEX",      PATH.PURKINJE_MUSCLE,  15),
  pathway("PK_L1",        "IVS_3",        PATH.PURKINJE_MUSCLE,  18),
  pathway("PK_L2",        "LV_APLAT",     PATH.PURKINJE_MUSCLE,  12),
  pathway("PK_L2",        "LV_LAT_LOW",   PATH.PURKINJE_MUSCLE,  15),
  pathway("PK_L2",        "ESCAPE",       PATH.PURKINJE_MUSCLE,  12),
  pathway("PK_L3",        "LV_LAT_MID",   PATH.PURKINJE_MUSCLE,  20),
  pathway("PK_R1",        "RV_APEX",      PATH.PURKINJE_MUSCLE,  14),
  pathway("PK_R2",        "RV_INF",       PATH.PURKINJE_MUSCLE,  16),
  pathway("PK_R2",        "RV_FREE_LOW",  PATH.PURKINJE_MUSCLE,  14),
  pathway("PK_R3",        "RV_FREE_MID",  PATH.PURKINJE_MUSCLE,  15),
  // ventricular muscle, cell to cell (slow)
  pathway("IVS_1",        "IVS_2",        PATH.VENTRICULAR,      25),
  pathway("IVS_2",        "IVS_3",        PATH.VENTRICULAR,      25),
  pathway("IVS_3",        "LV_APEX",      PATH.VENTRICULAR,      25),
  pathway("IVS_3",        "RV_APEX",      PATH.VENTRICULAR,      25),
  pathway("LV_APEX",      "RV_APEX",      PATH.VENTRICULAR,      30),
  pathway("LV_APEX",      "LV_APLAT",     PATH.VENTRICULAR,      20),
  pathway("LV_APLAT",     "ESCAPE",       PATH.VENTRICULAR,      15),
  pathway("ESCAPE",       "LV_LAT_LOW",   PATH.VENTRICULAR,      15),
  pathway("LV_APLAT",     "LV_LAT_LOW",   PATH.VENTRICULAR,      22),
  pathway("LV_LAT_LOW",   "LV_LAT_MID",   PATH.VENTRICULAR,      25),
  pathway("LV_LAT_MID",   "LV_LAT_HIGH",  PATH.VENTRICULAR,      30),
  pathway("LV_LAT_HIGH",  "LV_BASE_LAT",  PATH.VENTRICULAR,      40),
  pathway("LV_BASE_LAT",  "LV_BASE_SEPT", PATH.VENTRICULAR,      35),
  pathway("LV_BASE_SEPT", "IVS_1",        PATH.VENTRICULAR,      45),
  pathway("IVS_1",        "RV_OUT",       PATH.VENTRICULAR,      35),
  pathway("RV_OUT",       "RV_BASE",      PATH.VENTRICULAR,      30),
  pathway("RV_BASE",      "RV_FREE_HIGH", PATH.VENTRICULAR,      25),
  pathway("RV_FREE_HIGH", "RV_FREE_MID",  PATH.VENTRICULAR,      25),
  pathway("RV_FREE_MID",  "RV_FREE_LOW",  PATH.VENTRICULAR,      25),
  pathway("RV_FREE_LOW",  "RV_INF",       PATH.VENTRICULAR,      22),
  pathway("RV_INF",       "RV_APEX",      PATH.VENTRICULAR,      18),
];
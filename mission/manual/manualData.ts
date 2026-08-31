export interface ManualSection {
  id: string;
  code: string;
  category: "core" | "rules" | "advanced" | "field_rule";
  title: string;
  subtitle: string;
  badge: string;
  requiresMission?: "M1C1" | "M2C1" | "M3C1" | "M4C1";
  isLockedDefault?: boolean;
  content: {
    summary: string;
    highlights?: string[];
    paragraphs: string[];
    technicalData?: {
      label: string;
      value: string;
      status?: "nominal" | "warning" | "alert" | "info";
    }[];
    diagramType?: "device" | "gps" | "radiation" | "comms" | "missions" | "id" | "friends" | "rewards" | "field_rule";
    callout?: {
      type: "important" | "warning" | "tip";
      title: string;
      text: string;
    };
  };
}

export interface SurvivorRule {
  number: string;
  title: string;
  quote: string;
  elaboration: string;
  badge: string;
}

export const SURVIVOR_RULES: SurvivorRule[] = [
  {
    number: "RULE 01",
    title: "TRUST YOUR DEVICE",
    quote: "Your Survivor Device is your primary connection to the outside world.",
    elaboration: "Never tamper with internal sensor telemetry. In deep fallout zones, your senses will mislead you long before your dosimeter fails.",
    badge: "CORE DIRECTIVE",
  },
  {
    number: "RULE 02",
    title: "RADIATION CHANGES",
    quote: "Radiation levels can change as you move.",
    elaboration: "Wind currents, surface runoff, and structural shielding create dynamic contamination gradients. A street corner verified clean yesterday may pool heavy isotopes today.",
    badge: "HAZARD AWARENESS",
  },
  {
    number: "RULE 03",
    title: "DON'T IGNORE A WARNING",
    quote: "When your device reports danger, pay attention.",
    elaboration: "Auditory alarm beeps and visual trend warnings are calibrated to give you evacuation margins. Delaying departure by sixty seconds can double your absorbed dose.",
    badge: "CRITICAL SAFETY",
  },
  {
    number: "RULE 04",
    title: "SIGNALS CAN FAIL",
    quote: "Environmental interference may weaken communication.",
    elaboration: "Atmospheric ionization from nuclear aftermath and subterranean terrain will degrade quantum link quality. If comms drop, navigate to elevated open ground.",
    badge: "TELEMETRY PROTOCOL",
  },
  {
    number: "RULE 05",
    title: "VERIFY BEFORE YOU TRUST",
    quote: "Not everything that looks safe is safe.",
    elaboration: "Clear standing water may contain dissolved radioactive iodine. Sealed concrete shelters may harbor heavy radon seepage. Test telemetry before settling.",
    badge: "FIELD SURVEY",
  },
  {
    number: "RULE 06",
    title: "EXPLORE CAREFULLY",
    quote: "Your device provides information. You make the decision.",
    elaboration: "No automated algorithm can substitute for human judgment in the field. When sensors suggest a route, assess physical obstacles and line of sight before committing.",
    badge: "AUTONOMOUS JUDGMENT",
  },
  {
    number: "RULE 07",
    title: "SURVIVORS MATTER",
    quote: "Every signal may belong to someone who needs help.",
    elaboration: "An unlisted pulse on emergency carrier frequency 147.65 MHz could be an isolated citizen with spent batteries. Lone survivors rarely survive a second winter.",
    badge: "HUMAN SOLIDARITY",
  },
  {
    number: "RULE 08",
    title: "KNOW WHO YOU TRUST",
    quote: "Meeting another survivor does not automatically make them an ally.",
    elaboration: "Examine credentials, verify citizen records, and establish mutual communication before sharing stockpile coordinates or tactical safe zones.",
    badge: "SECURITY PROTOCOL",
  },
  {
    number: "RULE 09",
    title: "SHARE INFORMATION",
    quote: "Information can save more lives than supplies.",
    elaboration: "Broadcasting verified water coordinates, safe ground waypoints, and hazard hotspots via Rendezvous Beacons protects the entire regional network.",
    badge: "NETWORK VALUE",
  },
  {
    number: "RULE 10",
    title: "YOU ARE NOT ALONE",
    quote: "Your survival can affect the survival of others.",
    elaboration: "Every calibrated device strengthens the satellite mesh. Every ally you link expands sector coverage. Endure, adapt, and keep your frequency open.",
    badge: "COLLECTIVE ENDURANCE",
  },
];

export const MANUAL_SECTIONS: ManualSection[] = [
  {
    id: "device",
    code: "MANUAL 01",
    category: "core",
    title: "YOUR DEVICE",
    subtitle: "TACTICAL COMMUNICATION & NAVIGATION DEVICE (TCND-7) OVERVIEW",
    badge: "PRIMARY TOOL",
    content: {
      summary: "Your Survivor Device (Model TCND-7) is your government-issued lifeline across contaminated sectors.",
      paragraphs: [
        "The Tactical Communication & Navigation Device (TCND-7) was engineered by the Emergency Survival Authority to function in harsh post-detonation environments.",
        "Equipped with hardened solid-state sensors, a dual-frequency satellite transceiver, and an environmental dosimeter suite, the device operates autonomously even when regional cellular infrastructure has collapsed.",
        "Your device integrates six primary operational modules accessible via the top tactile navigation bar: Radar Map, Citizen Registry, Encrypted Comms, Citizen Dossier, Tactical Directives, and this Field Manual.",
      ],
      highlights: [
        "Real-Time Satellite Telemetry & Street Minimap",
        "Dual Geiger Environmental Radiation Dosimeter",
        "256-Bit Quantum Encrypted Peer-to-Peer Comms",
        "Multiplayer Rendezvous Beacon Deployer",
        "National Survivor Registry Search & Ally Contacts",
      ],
      diagramType: "device",
      technicalData: [
        { label: "DEVICE DESIGNATION", value: "TCND-7 WARESPEC", status: "nominal" },
        { label: "POWER MATRIX", value: "SOLID-STATE VOLTAIC CELL (98%)", status: "nominal" },
        { label: "FIRMWARE ARCHIVE", value: "ESA-OS v1.0.4 ACTIVE", status: "nominal" },
        { label: "RADIO TRANSCEIVER", value: "142.85 - 168.40 MHz DUAL-BAND", status: "nominal" },
      ],
      callout: {
        type: "important",
        title: "OPERATING DIRECTIVE",
        text: "Keep your TCND-7 powered and calibrate satellite telemetry periodically by moving across open street coordinates.",
      },
    },
  },
  {
    id: "gps",
    code: "MANUAL 02",
    category: "core",
    title: "GPS & NAVIGATION",
    subtitle: "SATELLITE POSITIONING, ACCURACY & RENDEZVOUS BEACONS",
    badge: "GEOSPATIAL ENGINE",
    content: {
      summary: "Real-time satellite street radar with heading compass, proximity tracking, and Rendezvous Beacons.",
      paragraphs: [
        "The MAP module connects directly to orbital low-earth satellites to triangulate your real-world physical latitude and longitude coordinates.",
        "As you walk in the physical world, your device's zero-lag motion smoothing engine tracks your speed, heading bearing (0–360°), and cumulative distance traveled.",
        "Environmental interference from high-altitude nuclear EMPs or heavy particulate ionization can temporarily decrease GPS precision. When accuracy degrades (above ±25m), relocating to an open thoroughfare will restore optimal downlink synchronization.",
        "You can tap any street coordinate on the map radar to deploy a Rendezvous Beacon. When allies or nearby survivors detect your signal within 35 meters, proximity alerts trigger mutual ally linking and calculate step-by-step walking routes.",
      ],
      diagramType: "gps",
      technicalData: [
        { label: "SATELLITE DOWNLINK", value: "ORBITAL CONSTELLATION LOCK", status: "nominal" },
        { label: "NOMINAL PRECISION", value: "± 3 METERS (IDEAL FIX)", status: "nominal" },
        { label: "PROXIMITY RADIUS", value: "35 METERS (RENDEZVOUS LINK)", status: "info" },
        { label: "BEARING RESOLUTION", value: "360° COMPASS AZIMUTH", status: "nominal" },
      ],
      callout: {
        type: "tip",
        title: "BEACON NAVIGATION",
        text: "Tap on any allied beacon on your map to engage real-time walking route calculation with dynamic distance and ETA updates.",
      },
    },
  },
  {
    id: "radiation",
    code: "MANUAL 03",
    category: "core",
    title: "RADIATION",
    subtitle: "GEIGER SENSORS, EXPOSURE SCALES & TREND VECTORS",
    badge: "ENVIRONMENTAL SENSOR",
    content: {
      summary: "Understanding your device's Geiger readings, hazard thresholds, and dynamic trend vectors.",
      paragraphs: [
        "Following a nuclear event, radioactive isotopes (iodine-131, cesium-137, strontium-90) settle unpredictably across urban terrain.",
        "Your TCND-7 is equipped with an integrated Geiger-Müller sensor that continuously samples ambient dose rates measured in microsieverts per hour (µSv/h).",
        "Radiation is categorized into four operational safety bands: LOW (< 0.50 µSv/h), MODERATE (0.50 - 1.20 µSv/h), ELEVATED (1.20 - 2.50 µSv/h), and HIGH (> 2.50 µSv/h).",
        "Crucially, the device computes a real-time Trend Vector: ↑ INCREASING (danger closing in), → STABLE (steady baseline), or ↓ DECREASING (moving toward clean safe ground).",
      ],
      diagramType: "radiation",
      technicalData: [
        { label: "BASELINE SAFE ZONE", value: "< 0.50 µSv/h (SAFE FOR SHELTER)", status: "nominal" },
        { label: "ELEVATED THRESHOLD", value: "> 1.50 µSv/h (EVACUATION REQUIRED)", status: "warning" },
        { label: "CRITICAL HAZARD", value: "> 2.50 µSv/h (LETHAL SHORT-TERM)", status: "alert" },
        { label: "TREND SAMPLING", value: "2.5 SECOND CONTINUOUS ROLLING AVG", status: "info" },
      ],
      callout: {
        type: "warning",
        title: "HAZARD DRIFT",
        text: "Rain and wind cause fallout particles to concentrate in low gutters and exposed soil. Always seek elevated, shielded masonry structures.",
      },
    },
  },
  {
    id: "comms",
    code: "MANUAL 04",
    category: "core",
    title: "COMMUNICATION",
    subtitle: "256-BIT ENCRYPTED RELAYS & EMERGENCY BROADCASTS",
    badge: "QUANTUM RELAY",
    content: {
      summary: "Two-way encrypted peer-to-peer messaging, Commander audio feeds, and tactical presets.",
      paragraphs: [
        "The FRIENDS & COMMS terminal establishes direct 256-bit encrypted quantum links across emergency survival bands (142.85 MHz).",
        "Through this terminal, you will receive Commander Vance's tactical broadcasts, emergency sector bulletins, and direct transmissions from verified allies.",
        "Your comms module monitors link integrity through four distinct operational states: STABLE (clean 2-way handshake), WEAK (packet loss occurring), UNSTABLE (heavy ionization noise), and LOST / OFFLINE (signal cutout requiring repositioning).",
        "Quick tactical preset phrases and the newly integrated 10-glyph Tactical Emoji Transmitter enable rapid, unambiguous coordination during high-stress field scenarios.",
      ],
      diagramType: "comms",
      technicalData: [
        { label: "CARRIER FREQUENCY", value: "142.85 MHz EMERGENCY BAND", status: "nominal" },
        { label: "ENCRYPTION CIPHER", value: "AES-256 QUANTUM PROTOCOL", status: "nominal" },
        { label: "LINK LATENCY", value: "< 120 MS REALTIME RELAY", status: "nominal" },
        { label: "EMOJI TRANSMITTER", value: "10 SPECIALIZED GLYPHS EQUIPPED", status: "nominal" },
      ],
      callout: {
        type: "important",
        title: "SIGNAL DROPOUT",
        text: "Atmospheric fallout interference can cause temporary radio carrier cutouts. Do not panic; move toward open ground to reacquire signal.",
      },
    },
  },
  {
    id: "missions",
    code: "MANUAL 05",
    category: "core",
    title: "MISSIONS",
    subtitle: "DIRECTIVE ASSIGNMENTS, FIELD VERIFICATION & CAMPAIGN FLOW",
    badge: "SECTOR DIRECTIVES",
    content: {
      summary: "Execute step-by-step survival operations to stabilize critical infrastructure and unlock capabilities.",
      paragraphs: [
        "Missions are official field directives broadcast by Sector Command to ensure the survival and coordination of the remaining population.",
        "Each directive contains five defined parameters: Primary Objective, Target Coordinates, Procedural Instructions, Live Progress Metric, and Field Completion Reward.",
        "Directives in Chapter 1 must be executed sequentially: Mission 01 (Satellite Telemetry Calibration) unlocks Mission 02 (Safe Ground Evacuation), which in turn unlocks Mission 03 (Potable Water Survey) and Mission 04 (Stranded Survivor Contact).",
        "Completed missions can be replayed at any time using the 🔄 REPLAY DIRECTIVE feature to refresh tactical training or test alternative movement paths.",
      ],
      diagramType: "missions",
      technicalData: [
        { label: "CAMPAIGN CHAPTER", value: "CHAPTER 1: THE FIRST SIGNAL", status: "nominal" },
        { label: "TOTAL DIRECTIVES", value: "04 SEQUENTIAL ASSIGNMENTS", status: "nominal" },
        { label: "PROGRESS PERSISTENCE", value: "SUPABASE CLOUD SYNCED", status: "nominal" },
        { label: "REPLAY PROTOCOL", value: "FULL DIRECTIVE RESET ENABLED", status: "info" },
      ],
      callout: {
        type: "important",
        title: "READ DIRECTIVES CAREFULLY",
        text: "Not every decision is automated. Examine sensor readouts and environmental clues to make your own survival choices.",
      },
    },
  },
  {
    id: "survivor_id",
    code: "MANUAL 06",
    category: "core",
    title: "SURVIVOR ID",
    subtitle: "PERMANENT 6-DIGIT CITIZEN IDENTIFICATION CODES",
    badge: "CITIZEN REGISTRY",
    content: {
      summary: "Every registered citizen receives a unique permanent identifier with prefix 'SV-'.",
      paragraphs: [
        "Upon registration with the National Register of Survivors, the central mainframe generates a permanent 6-digit identification number prefixed with 'SV-' (e.g. SV-482913).",
        "Your Survivor ID serves as your public callsign across the tactical frequency. It allows other players to search for you in the Survivor Scanner, send companion requests, and identify your Rendezvous Beacons.",
        "Unlike your personal account password, your Survivor ID is designed to be shared openly with other survivors to establish trusted radio channels.",
      ],
      diagramType: "id",
      technicalData: [
        { label: "ID STRUCTURE", value: "SV-[6-DIGIT NUMERIC CODE]", status: "nominal" },
        { label: "DATABASE RECORD", value: "NATIONAL SURVIVOR REGISTER", status: "nominal" },
        { label: "SECURITY STATUS", value: "LEVEL 1 CITIZEN CLEARANCE", status: "nominal" },
        { label: "PASSWORD SEPARATION", value: "CONFIDENTIAL CREDENTIAL", status: "alert" },
      ],
      callout: {
        type: "important",
        title: "SECURITY WARNING",
        text: "Your Survivor ID is public, but your password is confidential. Never share your password with anyone in the field.",
      },
    },
  },
  {
    id: "friends",
    code: "MANUAL 07",
    category: "core",
    title: "FRIENDS",
    subtitle: "SURVIVOR ALLIANCES, COMPANIONS & LIVE LOCATION SHARING",
    badge: "COMPANION NETWORK",
    content: {
      summary: "Connect with verified allies to exchange intelligence and track live positions on radar.",
      paragraphs: [
        "The FRIENDS system allows you to build an allied survival network. You can add friends by entering their Survivor ID in the scanner, accepting incoming companion requests, or linking up physically at Rendezvous Beacons.",
        "When Live Location Sharing is activated, your companions' real-time positions and movement headings appear as cyan icons directly on your tactical minimap.",
        "Mutual allies can coordinate movements, share tactical advice, and respond to distress signals across the sector grid.",
      ],
      diagramType: "friends",
      technicalData: [
        { label: "CONNECTION TYPE", value: "MUTUAL ALLIED CONSENT", status: "nominal" },
        { label: "LIVE MAP RADAR", value: "OPTIONAL REAL-TIME POSITION SHARING", status: "nominal" },
        { label: "ENCRYPTED CHAT", value: "QUANTUM 2-WAY DIRECT COMMS", status: "nominal" },
        { label: "ALLIANCE ROSTER", value: "PERSISTENT CITIZEN NETWORK", status: "nominal" },
      ],
      callout: {
        type: "tip",
        title: "TRUST IS EARNED",
        text: "Meeting a survivor in the wasteland does not automatically make them an ally. You choose who you add to your trusted network.",
      },
    },
  },
  {
    id: "rewards",
    code: "MANUAL 08",
    category: "core",
    title: "REWARDS",
    subtitle: "SURVIVAL POINTS (SP), ACHIEVEMENTS & SENSOR UNLOCKS",
    badge: "PROGRESSION MATRIX",
    content: {
      summary: "Earn Survival Points (SP) and unlock advanced hardware sensors as you complete operations.",
      paragraphs: [
        "Every successful field directive awards Survival Points (SP) and permanent citizen commendations recorded in your profile dossier.",
        "In addition to points, completing missions unlocks permanent hardware capabilities in your TCND-7 device:",
        "• Mission 01 Unlock: 🎖️ Signal Stabilized (Permanent GPS accuracy & survivor record)",
        "• Mission 02 Unlock: ☢️ Environmental Geiger Scan & Safe Zone Mapping",
        "• Mission 03 Unlock: 💧 Potable Water Radar & Regional Resource Catalog",
        "• Mission 04 Unlock: 📡 Survivor Network Level 1 & Permanent AI Companion Access",
      ],
      diagramType: "rewards",
      technicalData: [
        { label: "CHAPTER 1 MAX SP", value: "+700 SURVIVAL POINTS", status: "nominal" },
        { label: "COMMENDATION BADGES", value: "04 OFFICIAL CAMPAIGN ACHIEVEMENTS", status: "nominal" },
        { label: "HARDWARE SENSORS", value: "05 FIELD PERKS UNLOCKED", status: "nominal" },
        { label: "DOSSIER CLASSIFICATION", value: "VERIFIED ESA SURVIVOR", status: "nominal" },
      ],
      callout: {
        type: "tip",
        title: "CHECK YOUR DOSSIER",
        text: "Open the PROFILE tab anytime to inspect your earned Survival Points, verified achievements, and active sensor perks.",
      },
    },
  },

  // MISSION-UNLOCKED EXPANDABLE SECTIONS
  {
    id: "advanced_telemetry",
    code: "UNLOCKED 01",
    category: "advanced",
    title: "SATELLITE CALIBRATION PROTOCOLS",
    subtitle: "HIGH-IONIZATION TELEMETRY RECALIBRATION",
    badge: "MISSION 01 UNLOCK",
    requiresMission: "M1C1",
    content: {
      summary: "Advanced telemetry routines acquired after completing Directive 01: Calibration.",
      paragraphs: [
        "When atmospheric debris scatters satellite carrier downlinks, physical transit across 100 meters forces the TCND-7 receiver to calculate Doppler delta shifts.",
        "This physical movement recalibrates internal accelerometers with orbital time stamps, locking GPS precision back down to sub-5-meter thresholds.",
      ],
      diagramType: "gps",
      technicalData: [
        { label: "DOPPLER DELTA", value: "VELOCITY-AIDED REACQUISITION", status: "nominal" },
        { label: "IONOSPHERE FILTER", value: "EMP NOISE SUPPRESSION ACTIVE", status: "nominal" },
      ],
      callout: {
        type: "tip",
        title: "PHYSICAL RECALIBRATION",
        text: "Continuous movement provides the freshest positional vectors for the orbital triangulation matrix.",
      },
    },
  },
  {
    id: "radiation_mitigation",
    code: "UNLOCKED 02",
    category: "advanced",
    title: "ENVIRONMENTAL RADIATION MITIGATION",
    subtitle: "RADIOISOTOPE SHIELDING & SAFE GROUND GEOGRAPHY",
    badge: "MISSION 02 UNLOCK",
    requiresMission: "M2C1",
    content: {
      summary: "Terrain shielding protocols unlocked following Directive 02: Safe Ground.",
      paragraphs: [
        "Dense concrete structures, subterranean basements, and elevated upwind ridges offer the highest natural radiation protection factor (PF 10 to PF 100).",
        "Your device's Safe Zone Mapping perk automatically catalogs verified low-dose geographic coordinates to provide reference points for future shelter deployment.",
      ],
      diagramType: "radiation",
      technicalData: [
        { label: "SHIELDING RATIO", value: "MASONRY PF > 20 VERIFIED", status: "nominal" },
        { label: "ISOTOPE HALF-LIFE", value: "I-131 (8 DAYS), CS-137 (30 YRS)", status: "warning" },
      ],
      callout: {
        type: "warning",
        title: "RAINWATER RUNOFF",
        text: "Avoid gutters and drainage conduits where rain concentrates fallout particles.",
      },
    },
  },
  {
    id: "resource_survey",
    code: "UNLOCKED 03",
    category: "advanced",
    title: "RESOURCE SURVEY & WATER PURIFICATION",
    subtitle: "AQUIFER IDENTIFICATION & ISOTOPE REMOVAL",
    badge: "MISSION 03 UNLOCK",
    requiresMission: "M3C1",
    content: {
      summary: "Potable water survey protocols unlocked following Directive 03: Clean Water.",
      paragraphs: [
        "Boiling kills biological pathogens but does NOT remove radioactive isotopes. Only deep sealed aquifers, reverse-osmosis filtration, or specialized distillation yield safe drinking water.",
        "The Potable Water Radar catalog records confirmed safe aquifers and updates regional resource maps across the network.",
      ],
      diagramType: "rewards",
      technicalData: [
        { label: "POTABLE CRITERIA", value: "< 0.10 µSv/h TESTED PURITY", status: "nominal" },
        { label: "FILTRATION PROTOCOL", value: "ACTIVATED CARBON + ION EXCHANGE", status: "nominal" },
      ],
      callout: {
        type: "important",
        title: "HYDRATION SAFETY",
        text: "Always sample environmental readings at unfamiliar water waypoints before filling canteens.",
      },
    },
  },
  {
    id: "survivor_network_lvl1",
    code: "UNLOCKED 04",
    category: "advanced",
    title: "SURVIVOR NETWORK & ROVER COMMS",
    subtitle: "AUTONOMOUS TACTICAL ROVER & MULTI-NODE NETWORKING",
    badge: "MISSION 04 UNLOCK",
    requiresMission: "M4C1",
    content: {
      summary: "Quantum radio network authorization unlocked following Directive 04: The Lost Signal.",
      paragraphs: [
        "Survivor Network Level 1 unlocks unrestricted 2-way comms exchanges, peer friend requests, and direct connection to autonomous scout rovers like ECHO-7 (SV-381204).",
        "Rovers patrol sector borders and relay real-time clues, dosimeter alerts, and sector extraction forecasts.",
      ],
      diagramType: "comms",
      technicalData: [
        { label: "NETWORK TIER", value: "LEVEL 1 FULL AUTHORIZATION", status: "nominal" },
        { label: "ROVER COMPANION", value: "ECHO-7 PERMANENT ADVISOR LINK", status: "nominal" },
      ],
      callout: {
        type: "tip",
        title: "ROVER TELEMETRY",
        text: "Consult ECHO-7 in your Comms tab anytime for tactical clues and sector hazard updates.",
      },
    },
  },

  // LOCKED FUTURE CHAPTER TEASER ENTRY
  {
    id: "future_operations",
    code: "LOCKED",
    category: "advanced",
    title: "ADVANCED WASTELAND RECONNAISSANCE",
    subtitle: "CHAPTER 02 SECTOR GRID ENCRYPTION PENDING",
    badge: "🔒 CHAPTER 02 PROTOCOL",
    isLockedDefault: true,
    content: {
      summary: "Advanced wasteland reconnaissance protocols are classified until Chapter 02 frequency activation.",
      paragraphs: [
        "Regional Overwatch is currently compiling telemetry from outer wasteland sectors.",
        "When Chapter 02: THE NETWORK initiates, this manual entry will automatically unlock with extended field protocols.",
      ],
      technicalData: [
        { label: "CLASSIFICATION", value: "ESA LEVEL 2 CLEARANCE REQUIRED", status: "warning" },
        { label: "FREQUENCY STATUS", value: "168.40 MHz MONITORING ACTIVE", status: "info" },
      ],
      callout: {
        type: "important",
        title: "PENDING DEPLOYMENT",
        text: "Keep your TCND-7 active and stand by for upcoming Chapter 02 sector broadcasts.",
      },
    },
  },
];

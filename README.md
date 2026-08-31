<div align="center">

```
================================================================================
  █████  ███████ ████████ ███████ ██████  ██      ██  ██████  ██   ██ ████████ 
 ██   ██ ██         ██    ██      ██   ██ ██      ██ ██       ██   ██    ██    
 ███████ █████      ██    █████   ██████  ██      ██ ██   ███ ███████    ██    
 ██   ██ ██         ██    ██      ██   ██ ██      ██ ██    ██ ██   ██    ██    
 ██   ██ ██         ██    ███████ ██   ██ ███████ ██  ██████  ██   ██    ██    
================================================================================
   [ EMERGENCY SURVIVAL AUTHORITY // TCND-7 OPERATING SYSTEM v1.0.4 ACTIVE ]
```

<p align="center">
  <b>AN IMMERSIVE POST-NUCLEAR REAL-WORLD GEOLOCATION SURVIVAL PLATFORM</b><br>
  <i>"When the world goes dark, survival becomes a choice. Reconnect the signal."</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/CLASSIFICATION-RESTRICTED_CITIZEN_ARCHIVE-030805?style=for-the-badge&labelColor=20eee4&color=030805" alt="Classification" />
  <img src="https://img.shields.io/badge/FREQUENCY-142.85_MHz_CARRIER-030805?style=for-the-badge&labelColor=14e648&color=030805" alt="Frequency" />
  <img src="https://img.shields.io/badge/DOSIMETER-DUAL_GEIGER_ARMED-030805?style=for-the-badge&labelColor=ffaa00&color=030805" alt="Dosimeter" />
  <img src="https://img.shields.io/badge/CIPHER-256--BIT_QUANTUM_AES-030805?style=for-the-badge&labelColor=ff3b69&color=030805" alt="Cipher" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.3-black?style=flat-square&logo=next.js&logoColor=20eee4" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.0-black?style=flat-square&logo=typescript&logoColor=20eee4" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Leaflet-1.9-black?style=flat-square&logo=leaflet&logoColor=14e648" alt="Leaflet" />
  <img src="https://img.shields.io/badge/Supabase-Realtime_Postgres-black?style=flat-square&logo=supabase&logoColor=3ECF8E" alt="Supabase" />
  <img src="https://img.shields.io/badge/License-MIT-black?style=flat-square&logoColor=20eee4" alt="License" />
</p>

</div>

---

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  EMERGENCY SURVIVAL AUTHORITY (ESA) // TRANSMISSION BROADCAST // ARCHIVE     │
├──────────────────────────────────────────────────────────────────────────────┤
│  DOCUMENT ID : ESA-SFM-2026-ALPHA           SECURITY LEVEL: UNRESTRICTED     │
│  TRANSPONDER : TCND-7 WARESPEC              STATUS        : DEPLOYED         │
│  AUTHORITY   : CMDR. VANCE // SECTOR 04     DATE          : POST-DETONATION  │
└──────────────────────────────────────────────────────────────────────────────┘
```

> *"Citizens of Sector 04. If your device is receiving this carrier frequency, you are alive. The atmospheric detonation has fractured municipal infrastructure, but the orbital constellation remains synchronized. Keep your dosimeter active, heed radiation trend vectors, and calibrate your telemetry immediately."*  
> — **Commander Vance // Sector Overwatch**

---

## 🌍 ABOUT THE GAME & STORY

**AFTERLIGHT** is a mobile-first, GPS-based survival experience set in an authentic post-nuclear world. Following a catastrophic event, communication networks have collapsed, fallout drifts across sectors, and survivors are scattered.

Each citizen receives a government-issued **TCND-7 Survivor Device** that transforms their real smartphone into their primary lifeline. Through this device, players:

- 🧭 **Explore** their physical surroundings using real-world GPS
- ☢️ **Monitor** live radiation dose rates and safe zones
- 📻 **Receive** emergency broadcasts and commander directives
- 🎯 **Execute** sequential survival missions to restore infrastructure
- 💬 **Communicate** across encrypted channels with 36 tactical emojis
- 👥 **Exchange** Survivor IDs and form trusted ally networks
- 📖 **Study** the official Survivor Field Manual to master survival rules
- 🏆 **Earn** Survival Points (SP) and unlock hardware sensor upgrades

**The goal is not simply to survive — it is to reconnect the survivors.**

---

## 🧭 YOUR SURVIVOR DEVICE (TCND-7)

The player needs no external hardware. Their smartphone acts as an in-universe survival terminal:

```
                  ┌────────────────────────────────────────┐
                  │    [ TCND-7 TACTICAL OLED INTERFACE ]  │
                  ├────────────────────────────────────────┤
                  │  [MAP]  [SURVIVORS]  [COMMS]  [MANUAL] │
                  ├────────────────────────────────────────┤
                  │                                        │
                  │             ▲ [HEADING 042°]           │
                  │       ┌───────────┐                    │
                  │       │  ● YOU    │ ── 35m ── [BEACON] │
                  │       └───────────┘                    │
                  │                                        │
                  │  RAD: 0.28 µSv/h  [↓ DECREASING]       │
                  │  GPS: ±3.2m       [● SATELLITE LOCK]   │
                  ├────────────────────────────────────────┤
                  │  RADIO 142.85 MHz // CIPHER: AES-256   │
                  │  [💬 ENCRYPTED COMM]: "Water secured." │
                  └────────────────────────────────────────┘
```

---

## ⚡ CORE GAMEPLAY SYSTEMS

### 🛰️ 1. Geospatial Radar & Satellite Minimap
- **Real-World Triangulation**: Tracks real physical latitude, longitude, movement speed, and $360^\circ$ compass azimuth on custom high-contrast dark radar tiles.
- **Rendezvous Beacons**: Deploy tactical beacons anywhere on the real-world map. When allies move within **35 meters**, automated proximity radar triggers mutual ally handshakes and calculates step-by-step walking routes.

### ☢️ 2. Environmental Geiger Dosimeter Suite
- **Microsievert ($\mu\text{Sv/h}$) Telemetry**: Real-time ambient radiation sampling with authentic audio audio clicks.
- **Dynamic Trend Vectors**: Instant movement feedback helping survivors navigate away from dangerous contamination plumes:

| HAZARD LEVEL | DOSE RATE RANGE | STATUS INDICATOR | TACTICAL PROTOCOL |
| :--- | :--- | :--- | :--- |
| 🟢 **LOW** | `< 0.50 µSv/h` | `[● BASELINE SAFE]` | Optimal for permanent shelter & sleep |
| 🟡 **MODERATE** | `0.50 - 1.20 µSv/h` | `[▲ CAUTION TRANSIT]` | Proceed with caution; limit exposure |
| 🟠 **ELEVATED** | `1.20 - 2.50 µSv/h` | `[⚠️ EVACUATE ZONE]` | Turn toward decreasing ($\downarrow$) gradient |
| 🔴 **HIGH** | `> 2.50 µSv/h` | `[🚨 LETHAL FLUX]` | Critical hazard; immediate shelter required |

### 📡 3. 256-Bit Encrypted Quantum Comms & Emoji Transmitter
- **Emergency Band (142.85 MHz)**: Send and receive encrypted peer-to-peer transmissions across the regional mesh network.
- **36-Glyph Tactical Emoji Transmitter**: Built-in specialized emoji panel categorized into **SURVIVAL** (`☢️`, `☣️`, `🛡️`, `📡`, `📍`, `💧`, `🎒`, `⚠️`, `🆘`, `🔋`, `⚡`, `🗺️`, `🔦`, `💊`, `🏕️`, `🤖`) and **REACTIONS** (`🤝`, `👍`, `👎`, `🫡`, `👋`, `👀`, `💀`, `🔥`, `💥`, `🚨`, `🛑`, `❤️`, `🏃`, `🎯`, `⏳`, `💯`).

### 📖 4. Official Survivor Field Manual (`ESA-SFM-2026`)
- **Interactive In-World Guide**: 8 core systems tutorials, hardware diagnostic schematics, and campaign-unlocked deep wasteland intel.
- **The 10 Survivor Rules**: 10 essential tenets for navigating the fallout.
- **The Supreme Field Mandate**:
  > ### *"THE DEVICE GIVES YOU INFORMATION. YOU MAKE THE DECISION."*
  > `EXPLORE • OBSERVE • VERIFY • COMMUNICATE • HELP • SURVIVE`

---

## 🎯 CHAPTER 1 CAMPAIGN: "THE FIRST SIGNAL"

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ DIRECTIVE 01: CALIBRATION                                                    │
│ Objective : Walk 100 meters in the real world to calibrate Doppler telemetry │
│ Reward    : +100 SP • 🎖️ Signal Stabilized Perk • Citizen Verified           │
├──────────────────────────────────────────────────────────────────────────────┤
│ DIRECTIVE 02: SAFE GROUND                                                    │
│ Objective : Navigate away from elevated radiation to baseline (<0.50 µSv/h)  │
│ Reward    : +150 SP • ☢️ Geiger Environmental Scan • Safe Zone Mapping       │
├──────────────────────────────────────────────────────────────────────────────┤
│ DIRECTIVE 03: CLEAN WATER                                                    │
│ Objective : Scan regional waypoints & verify uncontaminated aquifer supplies │
│ Reward    : +200 SP • 💧 Potable Water Radar • Regional Resource Catalog     │
├──────────────────────────────────────────────────────────────────────────────┤
│ DIRECTIVE 04: THE LOST SIGNAL                                                │
│ Objective : Intercept distress relay & link with tactical rover ECHO-7       │
│ Reward    : +250 SP • 📡 Survivor Network Tier 1 • AI Companion Link         │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## 👥 MULTIPLAYER SURVIVOR NETWORK

- **Permanent Citizen Identifiers**: Every citizen receives a unique 6-digit public callsign (e.g. `SV-482913`) registered in the National Mainframe.
- **Survivor Scanner & Friend Matrix**: Search for regional survivors, transmit companion requests, and unlock live companion location radar.
- **Proximity Handshakes**: Auto-connect with nearby survivors when within beacon range to share tactical waypoints.

---

## 🛠️ ARCHITECTURE & TECH STACK

```
[ CLIENT LAYER (PWA / SMARTPHONE) ]
  ├── Next.js 16 (App Router + Turbopack)
  ├── React 19 + TypeScript (Strict Typings)
  ├── Leaflet & React-Leaflet (Real-Time GPS Street Navigation)
  └── Web Audio API (Dynamic Geiger Audio Synthesis)
          │
          ▼
[ REALTIME BACKEND & DATA LAYER (SUPABASE) ]
  ├── Supabase Auth (Citizen Credentials & Row-Level Security)
  ├── Postgres Realtime (Instant Comms Relay & Live Location Sharing)
  ├── Rendezvous Beacons Matrix (Geospatial Distance Queries)
  └── Game Progress Persistence (Missions, Perks, SP Dossier)
```

---

## 💻 LOCAL DEPLOYMENT & SETUP

### 1. Clone the Tactical Repository
```bash
git clone https://github.com/VivekRay19/afterlight-game.git
cd afterlight-game
```

### 2. Install Project Dependencies
```bash
npm install
```

### 3. Initialize Environment Credentials
Copy the template file to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your Supabase project endpoints in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Boot the Survivor OS Development Server
```bash
npm run dev
```
Navigate to `http://localhost:3000` on your mobile browser or desktop to boot the system.

### 5. Production Compilation
```bash
npm run build
npm run start
```

---

## 🌐 DEPLOY TO VERCEL (ONE-CLICK)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FVivekRay19%2Fafterlight-game&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_ANON_KEY)

1. Connect your GitHub repository to **Vercel**.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **Environment Variables**.
3. Deploy!

---

## 🎬 CITIZEN ARCHIVE CREDITS & ATTRIBUTIONS

- **Engine & System Design**: Built for the AFTERLIGHT Real-World Survival Universe.
- **Prologue & Chapter 1 Cinematic Visualizations**: Educational animation sequences and scientific visualizations used in the intro narrative are created by and credited to the brilliant team at **[Kurzgesagt – In a Nutshell](https://www.youtube.com/@kurzgesagt)**. Support their world-class scientific animations on YouTube.

---

<div align="center">

```
================================================================================
  [ END OF TRANSMISSION // FREQUENCY 142.85 MHz LOCKED // STAND BY FOR CH. 2 ]
================================================================================
```

</div>

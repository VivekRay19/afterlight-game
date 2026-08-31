# ☢️ AFTERLIGHT // SURVIVOR NETWORK

<div align="center">

```
   ___   ______ ______ ____   ____   __     ____  ______ __  __ ______
  / _ | / __//_  __// __/  / __ \ / /    /  _/ / ____// / / //_  __/
 / __ |/ _/   / /  / _/   / /_/ // /__  _/ /  / (_ / / /_/ /  / /   
/_/ |_/_/    /_/  /___/   \____//____/ /___/  \___/  \____/  /_/    
```

**AN IMMERSIVE POST-NUCLEAR REAL-WORLD GEOLOCATION SURVIVAL EXPERIENCE**

[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-green?style=for-the-badge&logo=leaflet)](https://leafletjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-cyan?style=for-the-badge)](LICENSE)

*Document Classification: ESA-SFM-2026 // Emergency Survival Authority Archive*

</div>

---

## 🌌 Overview & Lore

The year is 2026. Following an atmospheric detonation, global power grids collapsed, and regional communication fractured. Surviving citizens receive government-issued **TCND-7 Tactical Communication & Navigation Devices**. 

Your objective is simple: **Calibrate your satellite telemetry, monitor real-time radiation, locate potable resources, establish contact with fellow survivors, and endure into the light.**

---

## 🎮 Core Game Systems

### 🛰️ 1. Real-World GPS Satellite Minimap
- **Live Location Tracking**: Tracks your physical latitude, longitude, motion velocity, and heading bearing ($0^\circ - 360^\circ$) across high-contrast tactical street tiles.
- **Rendezvous Beacons**: Tap any map coordinate to deploy a multiplayer Rendezvous Beacon. When allies come within 35 meters, automatic proximity alerts trigger mutual alliance verification and step-by-step route guidance.

### ☢️ 2. Environmental Geiger Radiation Suite
- **Dynamic Dosimeter**: Continuously measures ambient dose rates in microsieverts per hour ($\mu\text{Sv/h}$).
- **Safety Thresholds & Trend Vectors**: Classifies radiation into **LOW** ($<0.50$), **MODERATE** ($0.50 - 1.20$), **ELEVATED** ($1.20 - 2.50$), and **HIGH** ($>2.50\ \mu\text{Sv/h}$) with active trend vectors ($\uparrow$ Increasing, $\rightarrow$ Stable, $\downarrow$ Decreasing).

### 📡 3. 256-Bit Encrypted Quantum Comms & Emoji Transmitter
- **Two-Way Direct Messaging**: Real-time encrypted transmissions between survivors on emergency carrier frequency $142.85\text{ MHz}$.
- **Tactical Emoji Transmitter**: Custom 36-glyph categorized emoji picker built for rapid field communication (Survival, Status, Hazards, and Reactions).

### 📖 4. Official Survivor Field Manual (`ESA-SFM-2026`)
- **Core Hardware Schematics**: In-depth operating guidelines for the TCND-7 device.
- **The 10 Survivor Rules**: 10 essential wasteland directives.
- **The Supreme Field Rule**: *"The device gives you information. You make the decision."*
- **Expandable Intel**: Dynamic manual entries that unlock as you complete campaign directives.

### 🎯 5. Chapter 1: The First Signal (Campaign Missions)
1. **Directive 01 (Calibration)**: Physically walk 100 meters to calibrate satellite Doppler telemetry.
2. **Directive 02 (Safe Ground)**: Navigate away from high fallout readings toward baseline safe ground ($<0.50\ \mu\text{Sv/h}$).
3. **Directive 03 (Clean Water)**: Scan and verify unpolluted subterranean water sources.
4. **Directive 04 (The Lost Signal)**: Intercept distress pulses and establish a comms link with tactical scout rover **ECHO-7** (`SV-381204`).

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16 (App Router & Turbopack)](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: Tailored Dark Cyber-HUD Glassmorphism with custom scanlines & glowing phosphor accents
- **Mapping & Geolocation**: [Leaflet](https://leafletjs.com/) & [React-Leaflet](https://react-leaflet.js.org/) with OpenStreetMap dark tiles
- **Database & Authentication**: [Supabase](https://supabase.com/) (Realtime Postgres, Auth, Row-Level Security)
- **Audio & Media**: Web Audio API ambient Geiger synthesis and custom cinematic cutscenes

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18.18 or higher)
- [Git](https://git-scm.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/VivekRay19/afterlight-game.git
cd afterlight-game
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Add your Supabase project credentials in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Run the Local Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to launch your Survivor Device.

### 5. Production Build
```bash
npm run build
npm run start
```

---

## 🌐 Deploying to Vercel

1. Push your repository to GitHub.
2. Import the project on [Vercel](https://vercel.com).
3. In Project Settings, add the Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**.

---

## 🎬 Credits & Video Attributions

- **Game Design & Engineering**: Built with the AFTERLIGHT survival engine.
- **Cinematic Visuals & Scientific Visualizations**: Educational animation sequences in the prologue and Chapter 1 intro are credited to the incredible team at **[Kurzgesagt – In a Nutshell](https://www.youtube.com/@kurzgesagt)**. Visit their channel for masterfully animated science and astronomy documentaries.

---

<div align="center">

```
[ TRANSMISSION TERMINATED // FREQ 142.85 MHz // STAND BY FOR CHAPTER 2 ]
```

</div>

# The Grand Bharat Highway — Kashmir to Kanyakumari (NH44)

An interactive, story-driven editorial travel web application mapping India's longest highway (**National Highway 44**, 3,810 km from Srinagar to Kanyakumari) across 14 geographic checkpoints using Next.js 14, React 18, TypeScript, Tailwind CSS, Framer Motion, Three.js, and D3-Geo.

---

## System Architecture Diagram

```mermaid
flowchart TB
    %% Styling
    classDef client fill:#0F172A,stroke:#F29F3D,stroke-width:2px,color:#F8FAFC
    classDef state fill:#1E293B,stroke:#38BDF8,stroke-width:1.5px,color:#F8FAFC
    classDef ui fill:#12313A,stroke:#D6A15D,stroke-width:1.5px,color:#FFFBF5
    classDef data fill:#292524,stroke:#A8A29E,stroke-width:1.5px,color:#F5F5F4
    classDef pipeline fill:#1C1917,stroke:#78716C,stroke-dasharray:4 4,color:#E7E5E4

    User(["User Browser / Viewport\n(Desktop, Tablet, Mobile)"]):::client

    subgraph AppShell["Next.js 14 App Router (src/app/)"]
        Layout["layout.tsx & globals.css\n(Typography, Theme, Metadata)"]:::client
        HomePage["page.tsx (HomePage Orchestrator)\n(activeStopId, Scroll-Spy & URL Hash Sync)"]:::client
        SubRoutes["Auxiliary Routes\n(map-test, styleguide, robots, sitemap)"]:::client
    end

    subgraph HooksState["Client State, Hooks & Browser Storage (src/hooks/)"]
        PassportHook["usePassportProgress\n(14-Stop Stamps -> localStorage)"]:::state
        VehicleHook["useVehicleChoice\n(Sedan / Bike / 4x4 Persistence)"]:::state
        AudioHook["useHighwayAudio\n(Web Audio Synth Engine)"]:::state
        MotionHook["useSafeReducedMotion\n(prefers-reduced-motion Guard)"]:::state
    end

    subgraph UIComponents["Interactive Presentation Layer (src/components/)"]
        Intro["Prologue & Reveal (intro/)\nIntroSequence, IntroCurtain, introConfig"]:::ui
        NavHUD["Navigation & HUD (navigation/)\nNavbar, HighwayCruiseHud"]:::ui
        Hero["Hero & 3D Scene (hero/)\nHeroSection, DynamicHorizon, HeroCanvas (Three.js)"]:::ui
        MapSys["GIS Route Explorer (map/)\nMapSection, RouteMap (d3-geo Mercator + Multi-LOD SVG)"]:::ui
        Chapters["14 Checkpoint Chapters (chapters/)\nChaptersList, StateChapterCard"]:::ui
        Finale["Finale & Passport (finale/)\nKanyakumariFinale, JourneyPassport, PassportCheckpointStamp"]:::ui
    end

    subgraph LocalAssets["100% Local Data & Media Layer (content/, src/data/, public/)"]
        StatesTS["content/states.ts\n(14 Checkpoints, Milestones, Copy)"]:::data
        GisMeta["src/data/nh44GisData.ts & journeyProgress.ts\n(Snapped Coords, LOD Configs)"]:::data
        GeoJSON["public/data/\nindia.json + nh44-route-lod0/1/2.geojson"]:::data
        Videos["public/videos/\nnh44-hero-journey-v1.mp4\nnh44-aerial-corridor.mp4 & nh44-dawn-drive.mp4"]:::data
        Images["public/images/nh44/\nOptimized .webp Checkpoint & Hero Stills"]:::data
    end

    subgraph OfflinePipeline["Offline GIS & QA Pipeline (scripts/, data/)"]
        OSM["OpenStreetMap Relation 11568320\n(scripts/gis/ -> LOD 0/1/2 Extraction)"]:::pipeline
        QA["Chrome CDP QA Suite\n(scripts/qa/ -> data/*.json)"]:::pipeline
    end

    User --> Layout --> HomePage
    HomePage --- SubRoutes

    HomePage <--> PassportHook
    HomePage <--> VehicleHook
    HomePage <--> AudioHook
    HomePage --> MotionHook

    HomePage --> Intro
    HomePage --> NavHUD
    HomePage --> Hero
    HomePage --> MapSys
    HomePage --> Chapters
    HomePage --> Finale

    Intro -- "Dismiss / Replay\n& Audio Handoff" --> AudioHook
    Intro -- "Golden Curtain Reveal" --> Hero
    Hero -- "14-City Slideshow &\nCard Sync" --> StatesTS
    Hero -- "Video Playback" --> Videos
    Hero -- "Background Stills" --> Images

    MapSys -- "Reads Projected\nBoundaries & Route" --> GeoJSON
    MapSys -- "Snapped Checkpoints" --> GisMeta
    Chapters -- "Renders 14 Stops" --> StatesTS
    Chapters -- "Checkpoint Media" --> Images
    Finale -- "Stamps & Seals" --> PassportHook

    OSM -. "Generates Static\nGeoJSON Files" .-> GeoJSON
    QA -. "Verifies UI, Media\n& GIS Invariants" .-> HomePage
```

---

## How to Download the Architecture Diagram

1. **Direct PNG (Pre-rendered):** Open [nh44-system-architecture.png](docs/screenshots/nh44-system-architecture.png) in this repository and save it.
2. **From GitHub UI:** When viewing `README.md` on GitHub, hover over the top-right corner of the rendered Mermaid diagram to copy the source, or paste the Mermaid block into [mermaid.live](https://mermaid.live/) and click **Actions → PNG / SVG** to download in high resolution.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript
- **Styling & Motion:** Tailwind CSS, Framer Motion, Lucide React
- **3D & Geospatial:** Three.js (`@react-three/fiber`, `@react-three/drei`), `d3-geo`, `d3-shape`
- **Data:** 100% locally hosted GeoJSON (OSM Relation 11568320), WebP imagery, and MP4 video assets (zero external runtime APIs)

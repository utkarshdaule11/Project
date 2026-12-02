"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useSafeReducedMotion } from "@/hooks/useSafeReducedMotion";
import {
  MapPin,
  Compass,
  Dices,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Navigation,
  Play,
  Pause,
  Film,
  ArrowDown,
  Camera,
} from "lucide-react";
import { BiomeId, CheckpointId, NavigationOrigin } from "@/types/state";
import { states } from "@content/states";
import { VehicleType, VEHICLE_OPTIONS } from "@/hooks/useVehicleChoice";
import { VehicleGraphic } from "@/components/ui/VehicleGraphic";
import { DynamicHorizon } from "./DynamicHorizon";

interface HeroSectionProps {
  onSelectStop?: (id: CheckpointId, origin?: NavigationOrigin) => void;
  vehicle?: VehicleType;
  onSelectVehicle?: (v: VehicleType) => void;
  onPlayChime?: () => void;
}

export type HeroPlaybackStage = "video" | "photos" | "video1" | "video2";

export interface HeroVideoItem {
  id: "video" | "video1" | "video2";
  src: string;
  poster: string;
  alt: string;
  caption: string;
  mile: string;
  vibe: string;
}

export const HERO_VIDEOS: HeroVideoItem[] = [
  {
    id: "video",
    src: "/videos/nh44-aerial-corridor.mp4",
    poster: "/images/nh44/03-ludhiana-mustard.webp",
    alt: "Sweeping aerial view gliding over the lush green NH44 four-lane divided highway corridor across fertile plains",
    caption: "NH44 Corridor — Aerial Subcontinental Spine",
    mile: "NH44 Corridor",
    vibe: "Open Four-Lane Highway Spine",
  },
];

export interface CityPhotoSlide {
  stopId: CheckpointId;
  order: number;
  city: string;
  state: string;
  mile: string;
  src: string;
  alt: string;
  caption: string;
  vibe: string;
}

export const FOURTEEN_CITY_SLIDES: CityPhotoSlide[] = [
  {
    stopId: "srinagar",
    order: 1,
    city: "Srinagar",
    state: "Jammu & Kashmir",
    mile: "KM 0",
    src: "/images/nh44/01-srinagar-dal-lake.webp",
    alt: "Sunrise over calm waters of Dal Lake with shikara boats in Srinagar, Kashmir",
    caption: "Srinagar · Dal Lake & Pir Panjal",
    vibe: "Shikaras & Saffron Kahwa",
  },
  {
    stopId: "jalandhar",
    order: 2,
    city: "Jalandhar",
    state: "Punjab",
    mile: "KM 410",
    src: "/images/nh44/02-jalandhar-devi-talab.webp",
    alt: "Carved sanctuary doors at historic Devi Talab Mandir, Jalandhar",
    caption: "Jalandhar · Devi Talab Mandir",
    vibe: "Doaba Heritage & Crafts",
  },
  {
    stopId: "ludhiana",
    order: 3,
    city: "Ludhiana",
    state: "Punjab",
    mile: "KM 480",
    src: "/images/nh44/03-ludhiana-mustard.webp",
    alt: "Golden mustard fields framing the Grand Trunk NH44 approach to Ludhiana",
    caption: "Ludhiana · Punjab Plains",
    vibe: "Mustard Fields & Dhabas",
  },
  {
    stopId: "ambala",
    order: 4,
    city: "Ambala",
    state: "Haryana",
    mile: "KM 640",
    src: "/images/nh44/04-ambala-sunrise.webp",
    alt: "Morning sunrise along the historic Haryana highway corridor into Ambala",
    caption: "Ambala · Haryana Dawn Corridor",
    vibe: "Historic Grand Trunk Gateway",
  },
  {
    stopId: "delhi",
    order: 5,
    city: "Delhi",
    state: "Delhi NCR",
    mile: "KM 780",
    src: "/images/nh44/05-delhi-humayuns-tomb.webp",
    alt: "Red sandstone facade of Humayun's Tomb in New Delhi",
    caption: "Delhi · Humayun's Tomb",
    vibe: "Sandstone & Old Delhi Chai",
  },
  {
    stopId: "gwalior",
    order: 6,
    city: "Gwalior",
    state: "Madhya Pradesh",
    mile: "KM 1,100",
    src: "/images/nh44/06-gwalior-fort.webp",
    alt: "Man Mandir Palace glazed tile frieze and sandstone bastions, Gwalior Fort",
    caption: "Gwalior · Hilltop Citadel",
    vibe: "Sandstone Bastions & Man Mandir",
  },
  {
    stopId: "jhansi",
    order: 7,
    city: "Jhansi",
    state: "Uttar Pradesh",
    mile: "KM 1,200",
    src: "/images/nh44/07-jhansi-fort.webp",
    alt: "Granite fortifications inside Rani Lakshmibai's Jhansi Fort",
    caption: "Jhansi · Bundelkhand Bastion",
    vibe: "Granite Ramparts & Rani of Jhansi",
  },
  {
    stopId: "nagpur",
    order: 8,
    city: "Nagpur",
    state: "Maharashtra",
    mile: "KM 1,630",
    src: "/images/nh44/08-nagpur-zero-mile.webp",
    alt: "Zero Mile Stone marking the geographic center of undivided India, Nagpur",
    caption: "Nagpur · Zero Mile of India",
    vibe: "Geographic Center & Orange Orchards",
  },
  {
    stopId: "hyderabad",
    order: 9,
    city: "Hyderabad",
    state: "Telangana",
    mile: "KM 2,130",
    src: "/images/nh44/09-hyderabad-charminar.webp",
    alt: "Charminar rising in historic Hyderabad",
    caption: "Hyderabad · Deccan Jewel",
    vibe: "Charminar & Hyderabadi Biryani",
  },
  {
    stopId: "bangalore",
    order: 10,
    city: "Bengaluru",
    state: "Karnataka",
    mile: "KM 2,700",
    src: "/images/nh44/10-bangalore-palace.webp",
    alt: "Bangalore Palace Tudor-style architecture and grounds",
    caption: "Bengaluru · Mysore Plateau",
    vibe: "Garden Boulevards & Tech Corridors",
  },
  {
    stopId: "salem",
    order: 11,
    city: "Salem",
    state: "Tamil Nadu",
    mile: "KM 2,900",
    src: "/images/nh44/11-salem-shevaroy.webp",
    alt: "Misty Eastern Ghats vistas near the Thoppur ghat corridor, Salem",
    caption: "Salem · Eastern Ghats Pass",
    vibe: "Thoppur Ghats & Shevaroy Hills",
  },
  {
    stopId: "namakkal",
    order: 12,
    city: "Namakkal",
    state: "Tamil Nadu",
    mile: "KM 2,980",
    src: "/images/nh44/12-namakkal-fort.webp",
    alt: "The 16th-century Namakkal Rock Fort perched atop a single granite monolith",
    caption: "Namakkal · Monolith Citadel",
    vibe: "Granite Rock Fort & Kaveri Basin",
  },
  {
    stopId: "madurai",
    order: 13,
    city: "Madurai",
    state: "Tamil Nadu",
    mile: "KM 3,340",
    src: "/images/nh44/13-madurai-meenakshi.webp",
    alt: "Meenakshi Amman Temple East Gopuram tower, Madurai",
    caption: "Madurai · Temple Towers",
    vibe: "Gopuram Skylines & Jasmine Markets",
  },
  {
    stopId: "kanyakumari",
    order: 14,
    city: "Kanyakumari",
    state: "Tamil Nadu",
    mile: "KM 3,810",
    src: "/images/nh44/14-kanyakumari-rock-memorial.webp",
    alt: "Vivekananda Rock Memorial at Kanyakumari",
    caption: "Kanyakumari · Cape Comorin",
    vibe: "Three Oceans Converge",
  },
];

// Independent Polaroid showcase cycling destination snapshots
const POLAROID_POSTCARDS: {
  stopId: CheckpointId;
  src: string;
  alt: string;
  title: string;
  mile: string;
  vibe: string;
}[] = [
  {
    stopId: "srinagar",
    src: "/images/nh44/01-srinagar-dal-lake.webp",
    alt: "Sunrise over Dal Lake with shikaras in Srinagar",
    title: "Srinagar · Dal Lake",
    mile: "KM 0",
    vibe: "Shikaras & Saffron Kahwa",
  },
  {
    stopId: "ludhiana",
    src: "/images/nh44/03-ludhiana-mustard.webp",
    alt: "Golden mustard fields along the Punjab plains",
    title: "Ludhiana · Punjab Plains",
    mile: "KM 480",
    vibe: "Mustard Fields & Dhabas",
  },
  {
    stopId: "delhi",
    src: "/images/nh44/05-delhi-humayuns-tomb.webp",
    alt: "Red sandstone facade of Humayun's Tomb in New Delhi",
    title: "Delhi · Imperial Pivot",
    mile: "KM 780",
    vibe: "Sandstone & Old Delhi Chai",
  },
  {
    stopId: "hyderabad",
    src: "/images/nh44/09-hyderabad-charminar.webp",
    alt: "Charminar rising in historic Hyderabad",
    title: "Hyderabad · Deccan Jewel",
    mile: "KM 2,130",
    vibe: "Charminar & Hyderabadi Biryani",
  },
  {
    stopId: "kanyakumari",
    src: "/images/nh44/14-kanyakumari-rock-memorial.webp",
    alt: "Vivekananda Rock Memorial at Kanyakumari",
    title: "Kanyakumari · Cape Comorin",
    mile: "KM 3,810",
    vibe: "Three Oceans Converge",
  },
];

const MARQUEE_TICKER_ITEMS = [
  { km: "KM 0", text: "SRINAGAR · SHIKARA DAWN" },
  { km: "KM 360", text: "LUDHIANA · GOLDEN MUSTARD & DHABAS" },
  { km: "KM 780", text: "DELHI · IMPERIAL CAPITAL" },
  { km: "KM 1,100", text: "GWALIOR · HILLTOP CITADEL" },
  { km: "KM 1,630", text: "NAGPUR · ZERO MILE OF INDIA" },
  { km: "KM 2,130", text: "HYDERABAD · CHARMINAR & BIRYANI" },
  { km: "KM 2,700", text: "BENGALURU · GARDEN BOULEVARDS" },
  { km: "KM 3,340", text: "MADURAI · TEMPLE TOWERS" },
  { km: "KM 3,810", text: "KANYAKUMARI · THREE OCEANS" },
];

/**
 * HeroSection — Sequential HD Video Opening (Video 1 -> Video 2) + 14-City Photo Slideshow
 */
export function HeroSection({
  onSelectStop,
  vehicle = "suv",
  onSelectVehicle,
  onPlayChime,
}: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroViewportRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const prefersReducedMotion = useSafeReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<HeroPlaybackStage>("video");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [polaroidIdx, setPolaroidIdx] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [saveDataMode, setSaveDataMode] = useState(false);
  const [isInView, setIsInView] = useState(true);

  const [selectedZone, setSelectedZone] = useState<BiomeId>("himalayan-alpine");
  const [selectedStop, setSelectedStop] = useState<CheckpointId>("srinagar");
  const [rollingStop, setRollingStop] = useState<boolean>(false);

  // Mark client mounted & respect Save-Data network preference
  useEffect(() => {
    setMounted(true);
    try {
      const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
      if (conn?.saveData) setSaveDataMode(true);
    } catch {
      // Ignore unsupported connection API
    }
  }, []);

  // Auto-pause media when hero leaves viewport for silky 60fps scrolling
  useEffect(() => {
    const el = heroViewportRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Listen to tab visibility change to pause video/slideshow in hidden tabs
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        videoRef.current?.pause();
      } else if (!isPaused && isInView) {
        if (stage === "video" || stage === "video1" || stage === "video2") {
          void videoRef.current?.play().catch(() => {});
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [isPaused, isInView, stage]);

  // Video playback management
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (!isInView || isPaused) {
      vid.pause();
    } else {
      void vid.play().catch(() => {
        // Autoplay fallback handled smoothly by poster image underneath
      });
    }
  }, [isInView, isPaused, stage, mounted]);

  const stageRef = useRef<HeroPlaybackStage>(stage);
  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  // Video end handlers for sequential progression with stale-closure immunity
  const handleVideoEnded = useCallback(() => {
    // Aerial corridor video completes -> advance seamlessly to 14-city photo slideshow starting at Srinagar (Stop 1)
    setStage("photos");
    setPhotoIndex(0);
  }, []);

  const handleVideoError = useCallback(() => {
    setStage("photos");
    setPhotoIndex(0);
  }, []);

  // Attach native DOM event listeners to guarantee bulletproof ended/error handling
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const onEnd = () => handleVideoEnded();
    const onErr = () => handleVideoError();
    vid.addEventListener("ended", onEnd);
    vid.addEventListener("error", onErr);
    return () => {
      vid.removeEventListener("ended", onEnd);
      vid.removeEventListener("error", onErr);
    };
  }, [handleVideoEnded, handleVideoError, stage, mounted]);

  // Expose hero playback state to window for testing and external telemetry
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as unknown as { __HERO_STAGE__?: string; __HERO_PHOTO_IDX__?: number }).__HERO_STAGE__ = stage;
      (window as unknown as { __HERO_STAGE__?: string; __HERO_PHOTO_IDX__?: number }).__HERO_PHOTO_IDX__ = photoIndex;
    }
  }, [stage, photoIndex]);

  // Support programmatic photo selection for tests and interactive navigation
  useEffect(() => {
    const onSelect = (e: Event) => {
      const custom = e as CustomEvent<{ index?: number; stopId?: string }>;
      if (typeof custom.detail?.index === "number") {
        setStage("photos");
        setPhotoIndex(custom.detail.index);
        if (typeof (custom.detail as { paused?: boolean }).paused === "boolean") {
          setIsPaused((custom.detail as { paused?: boolean }).paused!);
        } else {
          setIsPaused(false);
        }
      } else if (custom.detail?.stopId) {
        const found = FOURTEEN_CITY_SLIDES.findIndex((s) => s.stopId === custom.detail.stopId);
        if (found !== -1) {
          setStage("photos");
          setPhotoIndex(found);
          setIsPaused(false);
        }
      }
    };
    window.addEventListener("nh44-hero-select-photo", onSelect);
    return () => window.removeEventListener("nh44-hero-select-photo", onSelect);
  }, []);

  // Support global advance event for testing and automation
  useEffect(() => {
    const onAdvance = (e: Event) => {
      const custom = e as CustomEvent;
      if (custom.detail?.stage) {
        setStage(custom.detail.stage);
      } else {
        handleVideoEnded();
      }
    };
    window.addEventListener("nh44-hero-advance", onAdvance);
    return () => window.removeEventListener("nh44-hero-advance", onAdvance);
  }, [handleVideoEnded]);

  // Sequential 14-City Photo Slideshow auto-advance timer (6s duration)
  useEffect(() => {
    if (stage !== "photos" || isPaused || !isInView) return;

    const timer = setInterval(() => {
      setPhotoIndex((prev) => {
        if (prev >= FOURTEEN_CITY_SLIDES.length - 1) {
          // Loop sequence smoothly back to item 1: Aerial Corridor video
          setStage("video");
          setVideoReady(false);
          return 0;
        }
        return prev + 1;
      });
    }, 6000);

    return () => clearInterval(timer);
  }, [stage, isPaused, isInView]);

  // Preload next slide image in the background
  useEffect(() => {
    if (stage !== "photos" || typeof window === "undefined") return;
    const nextIdx = (photoIndex + 1) % FOURTEEN_CITY_SLIDES.length;
    const nextSrc = FOURTEEN_CITY_SLIDES[nextIdx].src;
    const img = new window.Image();
    img.src = nextSrc;
  }, [stage, photoIndex]);

  // Cycle Polaroid destination postcards smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setPolaroidIdx((prev) => (prev + 1) % POLAROID_POSTCARDS.length);
    }, 4600);
    return () => clearInterval(timer);
  }, []);

  const currentVideo = HERO_VIDEOS[0];
  const currentPhoto = FOURTEEN_CITY_SLIDES[photoIndex];
  const currentPolaroid = POLAROID_POSTCARDS[polaroidIdx];
  const currentRideObj = VEHICLE_OPTIONS.find((v) => v.id === vehicle) || VEHICLE_OPTIONS[2];
  const allowVideo = mounted && !saveDataMode && (stage === "video" || stage === "video1" || stage === "video2");

  const zoneCards: {
    id: BiomeId;
    firstStopId: CheckpointId;
    code: string;
    name: string;
    hook: string;
    span: string;
    kmSpan: string;
    tilt: string;
    stampColor: string;
    img: string;
  }[] = [
    {
      id: "himalayan-alpine",
      firstStopId: "srinagar",
      code: "01",
      name: "Mountain Descent",
      hook: "Snow tunnels, pine gorges & saffron bowls",
      span: "Srinagar — Jalandhar",
      kmSpan: "0–245 KM",
      tilt: "lg:-rotate-1",
      stampColor: "bg-[#1C6E5A] text-[#FACC15]",
      img: "/images/nh44/00-hero-kashmir-peaks.webp",
    },
    {
      id: "indo-gangetic",
      firstStopId: "ludhiana",
      code: "02",
      name: "Indo-Gangetic Plains",
      hook: "Mustard horizons, tandoori dhabas & Delhi",
      span: "Ludhiana — Delhi",
      kmSpan: "360–780 KM",
      tilt: "lg:rotate-1",
      stampColor: "bg-[#F29F3D] text-[#102A33]",
      img: "/images/nh44/03-ludhiana-mustard.webp",
    },
    {
      id: "central-india",
      firstStopId: "gwalior",
      code: "03",
      name: "Central & Zero Mile",
      hook: "Sandstone forts, tiger flyways & Zero Mile",
      span: "Gwalior — Nagpur",
      kmSpan: "1,100–1,630 KM",
      tilt: "lg:-rotate-1",
      stampColor: "bg-[#D95338] text-white",
      img: "/images/nh44/06-gwalior-fort.webp",
    },
    {
      id: "deccan-tablelands",
      firstStopId: "hyderabad",
      code: "04",
      name: "Deccan Tablelands",
      hook: "Granite tors, royal biryani & misty ghat passes",
      span: "Hyderabad — Salem",
      kmSpan: "2,130–2,900 KM",
      tilt: "lg:rotate-1",
      stampColor: "bg-[#102A33] text-[#F29F3D]",
      img: "/images/nh44/09-hyderabad-charminar.webp",
    },
    {
      id: "southern-basins",
      firstStopId: "namakkal",
      code: "05",
      name: "Kaveri to Three Seas",
      hook: "Gopuram skylines, filter coffee & ocean surf",
      span: "Namakkal — Kanyakumari",
      kmSpan: "2,980–3,810 KM",
      tilt: "lg:-rotate-1",
      stampColor: "bg-[#0E7490] text-[#FEF3C7]",
      img: "/images/nh44/14-kanyakumari-rock-memorial.webp",
    },
  ];

  const handleSelectZone = (zoneId: BiomeId, firstStopId: CheckpointId) => {
    onPlayChime?.();
    if (onSelectStop) onSelectStop(firstStopId, "nav");
    const el =
      document.getElementById(`zone-${zoneId}`) ||
      document.getElementById(`chapter-${firstStopId}`);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  const handleDockExplore = () => {
    onPlayChime?.();
    if (onSelectStop) onSelectStop(selectedStop, "nav");
    const target =
      document.getElementById(`chapter-${selectedStop}`) ||
      document.getElementById(`zone-${selectedZone}`);
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  const handleSurprisePitStop = () => {
    onPlayChime?.();
    setRollingStop(true);
    const random = states[Math.floor(Math.random() * states.length)];
    const targetId = random.id as CheckpointId;
    setSelectedStop(targetId);
    setSelectedZone(random.biome.id);
    setTimeout(() => {
      setRollingStop(false);
      if (onSelectStop) onSelectStop(targetId, "nav");
      const el = document.getElementById(`chapter-${targetId}`);
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    }, 360);
  };

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative w-full overflow-x-clip bg-[#FBF7EE] text-[#102A33]"
      aria-label="Himalayan Dawn and Highway Launchpad"
    >
      {/* PART 1: CINEMATIC FULL-BLEED HD VIDEO OPENING & 14-CITY REEL */}
      <div
        ref={heroViewportRef}
        className="relative min-h-[88vh] sm:min-h-[92vh] w-full flex items-center bg-[#0B2027] pt-24 pb-24 sm:pb-28 overflow-hidden"
      >
        {/* Dynamic Backdrop Media Layer */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          {saveDataMode ? (
            /* Low-Bandwidth / Save-Data Accessible Fallback */
            <DynamicHorizon />
          ) : stage === "photos" ? (
            /* 14-City Crossfading Photographic Slideshow with Ken Burns Movement */
            <div data-testid="hero-photo-bg" className="absolute inset-0 overflow-hidden bg-[#0B2027]">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={currentPhoto.src}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 1.0 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1.045 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    opacity: { duration: 0.9, ease: "easeInOut" },
                    scale: { duration: 6, ease: "linear" },
                  }}
                  className="absolute inset-0"
                >
                  <Image
                    src={currentPhoto.src}
                    alt={currentPhoto.alt}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover object-[50%_35%]"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            /* Streaming HD Video Layer (Video 1 -> Video 2) */
            <div className="absolute inset-0 overflow-hidden bg-[#0B2027]">
              {/* Instant LCP Poster Image Layer */}
              <Image
                src={currentVideo.poster}
                alt={currentVideo.alt}
                fill
                priority
                sizes="100vw"
                className="object-cover object-[50%_35%]"
              />

              {allowVideo && (
                <video
                  ref={videoRef}
                  key={currentVideo.src}
                  src={currentVideo.src}
                  poster={currentVideo.poster}
                  autoPlay
                  muted
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                  onCanPlay={() => setVideoReady(true)}
                  onEnded={handleVideoEnded}
                  onError={handleVideoError}
                  className={`absolute inset-0 h-full w-full object-cover object-[50%_35%] transition-opacity duration-1000 ease-out ${
                    videoReady ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}
            </div>
          )}

          {/* Subtle Ambient Vignette (Keeps Center Vanishing Point Road & Mountains Radiant) */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#091C23]/80 via-transparent to-[#091C23]/20 pointer-events-none" />
        </div>

        {/* Hero Foreground Grid */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Narrative Box with Localized Text Scrim */}
            <div className="lg:col-span-7 xl:col-span-6 space-y-5 p-5 sm:p-7 rounded-3xl bg-gradient-to-r from-[#081B21]/90 via-[#0B222A]/65 to-[#081B21]/20 backdrop-blur-[2px] max-w-2xl">
              {/* Highway Shield + Live HD Film Badge */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="inline-flex flex-wrap items-center gap-2.5"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C6E5A] border-2 border-[#FACC15] px-3 py-1 font-mono text-xs font-extrabold tracking-widest text-[#FACC15] shadow-md">
                  NH 44
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#102A33]/80 border border-[#F29F3D]/40 backdrop-blur-md px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-[#FACC15]">
                  <Film className="h-3 w-3 text-[#F29F3D]" />
                  <span>India&apos;s Great North–South Road Trip</span>
                </span>
              </motion.div>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="font-serif text-5xl sm:text-6xl lg:text-[76px] font-black tracking-tight text-[#FBF7EE] leading-[1.0] drop-shadow-2xl"
              >
                Kashmir to{" "}
                <span className="block italic font-bold text-[#F29F3D] mt-1">
                  Kanyakumari.
                </span>
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="font-sans text-base sm:text-lg text-[#F6EFE0] max-w-xl leading-relaxed drop-shadow"
              >
                Roll down the windows for 3,810 kilometres across 12 states, 14 iconic pit-stops, chai dhabas, mountain tunnels, and three converging oceans.
              </motion.p>

              {/* High-Energy Action Buttons */}
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.4 }}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <a
                  href="#chapters"
                  onClick={(e) => {
                    e.preventDefault();
                    onPlayChime?.();
                    document.getElementById("chapters")?.scrollIntoView({
                      behavior: prefersReducedMotion ? "auto" : "smooth",
                    });
                  }}
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F29F3D] to-[#E5842A] hover:from-[#FACC15] hover:to-[#F29F3D] px-7 py-3.5 font-sans text-sm sm:text-base font-extrabold text-[#102A33] shadow-xl transition-all hover:scale-[1.03] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FBF7EE]"
                >
                  <span>Start Driving South</span>
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>

                <button
                  type="button"
                  onClick={handleSurprisePitStop}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#D95338] hover:bg-[#C24229] px-5 py-3.5 font-sans text-sm font-bold text-white shadow-xl transition-all hover:scale-[1.03] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                >
                  <Dices className={`h-4 w-4 ${rollingStop ? "animate-spin" : "group-hover:rotate-12 transition-transform"}`} />
                  <span>Surprise Pit-Stop</span>
                </button>

                <button
                  type="button"
                  data-action="replay-journey"
                  onClick={() => {
                    setStage("video");
                    setVideoReady(false);
                    setIsPaused(false);
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new Event("nh44-replay-intro"));
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#FBF7EE]/35 bg-[#102A33]/70 hover:bg-[#102A33] px-4 py-3.5 font-sans text-sm font-semibold text-[#FBF7EE] backdrop-blur-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F29F3D]"
                >
                  <RotateCcw className="h-4 w-4 text-[#F29F3D]" />
                  <span>Replay Journey</span>
                </button>
              </motion.div>

              {/* Playback Sequence Controller & Journey Progress Indicator */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {/* Single Elegant Play / Pause Toggle Button */}
                <button
                  type="button"
                  data-action="toggle-play"
                  onClick={() => setIsPaused((p) => !p)}
                  aria-label={isPaused ? "Resume playback" : "Pause playback"}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FACC15]/60 bg-[#102A33]/85 text-[#FACC15] hover:bg-[#FACC15] hover:text-[#102A33] transition-all hover:scale-105 active:scale-95 shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                >
                  {isPaused ? <Play className="h-4 w-4 fill-current ml-0.5" /> : <Pause className="h-4 w-4 fill-current" />}
                </button>

                {/* Discreet Cinematic Location Caption */}
                <div
                  data-testid="hero-status-badge"
                  className="inline-flex items-center gap-2 rounded-full border border-[#F29F3D]/35 bg-[#102A33]/90 px-4 py-1.5 backdrop-blur-md shadow-sm"
                >
                  {stage === "video" || stage === "video1" || stage === "video2" ? (
                    <>
                      <span className="h-2 w-2 rounded-full bg-[#F29F3D] animate-pulse" />
                      <span className="font-sans text-xs font-bold text-[#F29F3D]">NH44 Corridor</span>
                      <span className="text-white/40 text-xs">—</span>
                      <span className="font-sans text-xs font-medium text-[#F6EFE0]">Aerial Highway Spine</span>
                    </>
                  ) : (
                    <>
                      <span className="h-2 w-2 rounded-full bg-[#FACC15]" />
                      <span className="font-sans text-xs font-bold text-[#FACC15]">Stop {FOURTEEN_CITY_SLIDES[photoIndex].order}/14</span>
                      <span className="text-white/40 text-xs">·</span>
                      <span className="font-sans text-xs font-medium text-[#F6EFE0]">
                        {FOURTEEN_CITY_SLIDES[photoIndex].city} ({FOURTEEN_CITY_SLIDES[photoIndex].mile})
                      </span>
                    </>
                  )}
                </div>

                {/* Subtle Animated Journey Progress Indicator */}
                <div className="flex items-center gap-1.5 bg-[#102A33]/70 px-3 py-2 rounded-full border border-white/10 backdrop-blur-sm" title="Journey Phase Progress">
                  <div
                    title="Phase 1: NH44 Aerial Highway Corridor"
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      stage === "video" || stage === "video1" || stage === "video2" ? "w-8 bg-[#F29F3D] shadow-sm shadow-[#F29F3D]/50" : "w-3 bg-white/20"
                    }`}
                  />
                  <div
                    title="Phase 2: 14-Checkpoint Journey Photography"
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      stage === "photos" ? "w-10 bg-[#FACC15] shadow-sm shadow-[#FACC15]/50" : "w-3 bg-white/20"
                    }`}
                  />
                </div>

                {/* When in photo slideshow mode, show 14 city mini-dots */}
                {stage === "photos" && (
                  <div className="hidden sm:flex items-center gap-1 bg-[#102A33]/80 px-2.5 py-1.5 rounded-full border border-white/10 backdrop-blur-sm">
                    {FOURTEEN_CITY_SLIDES.map((slide, idx) => (
                      <button
                        key={slide.stopId}
                        type="button"
                        data-city-dot={slide.stopId}
                        onClick={() => { setStage("photos"); setPhotoIndex(idx); setIsPaused(false); }}
                        title={`${slide.order < 10 ? '0' + slide.order : slide.order}. ${slide.city} (${slide.mile})`}
                        aria-label={`Go to slide ${slide.city}`}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          idx === photoIndex ? "w-5 bg-[#F29F3D]" : "w-1.5 bg-[#FBF7EE]/30 hover:bg-[#FBF7EE]/70"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Interactive Destination Polaroid Showcase (Flanked on Far Right, Preserving Open Road Center) */}
            <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 flex-col items-end gap-4">
              <motion.button
                type="button"
                onClick={() => {
                  onPlayChime?.();
                  if (onSelectStop) onSelectStop(currentPolaroid.stopId, "nav");
                  document.getElementById(`chapter-${currentPolaroid.stopId}`)?.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                  });
                }}
                initial={prefersReducedMotion ? false : { opacity: 0, rotate: 2, y: 18 }}
                animate={{ opacity: 1, rotate: 2, y: 0 }}
                whileHover={prefersReducedMotion ? undefined : { rotate: 0, scale: 1.025 }}
                transition={{ duration: 0.75, delay: 0.45 }}
                className="w-full max-w-[320px] text-left rounded-3xl bg-[#FBF7EE] p-3.5 shadow-[0_28px_60px_-15px_rgba(0,0,0,0.7)] border-2 border-[#F29F3D]/65 text-[#102A33] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#102A33]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPolaroid.src}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45 }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={currentPolaroid.src}
                        alt={currentPolaroid.alt}
                        fill
                        sizes="320px"
                        className="object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute top-2.5 left-2.5 rounded-full bg-[#FACC15] px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-[#102A33] shadow">
                    {currentPolaroid.mile} · {currentPolaroid.title}
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 rounded-full bg-[#102A33]/90 backdrop-blur-md px-2.5 py-0.5 font-sans text-[11px] font-bold text-[#FBF7EE] border border-[#F29F3D]/40">
                    {currentPolaroid.vibe}
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <span className="block font-mono text-[9px] font-bold uppercase tracking-wider text-[#D95338]">
                      Active Expedition Rig
                    </span>
                    <span className="block font-serif text-sm font-bold text-[#102A33] truncate">
                      {currentRideObj.label}
                    </span>
                  </div>
                  <VehicleGraphic
                    type={vehicle}
                    driving={!prefersReducedMotion}
                    className="w-14 h-8 shrink-0"
                  />
                </div>
              </motion.button>

              {/* Subtle Scroll Beacon */}
              <a
                href="#corridor-explorer"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById("corridor-explorer")?.scrollIntoView({
                    behavior: prefersReducedMotion ? "auto" : "smooth",
                  });
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#102A33]/80 backdrop-blur-md border border-white/20 px-4 py-1.5 font-mono text-[11px] font-bold text-[#FACC15] hover:bg-[#102A33] transition-colors mr-2"
              >
                <span>Scroll to Cruise South</span>
                <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* PART 2: INTERACTIVE ROAD-TRIP COPILOT LAUNCHER BAR */}
      <div className="relative z-30 -mt-11 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="rounded-3xl border-2 border-[#E3DAC9] bg-white p-3.5 sm:p-4 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Quick Ride Switcher Pills */}
          <div className="md:col-span-4 flex flex-col gap-1">
            <span className="px-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8C6226]">
              Your Ride
            </span>
            <div className="grid grid-cols-3 gap-1.5 bg-[#F6EFE0] p-1 rounded-2xl border border-[#E3DAC9]">
              {VEHICLE_OPTIONS.map((opt) => {
                const active = vehicle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onPlayChime?.();
                      onSelectVehicle?.(opt.id);
                    }}
                    title={opt.label}
                    className={`flex items-center justify-center gap-1 rounded-xl py-2 px-1.5 text-xs font-bold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F29F3D] ${
                      active
                        ? "bg-[#102A33] text-[#FACC15] shadow-sm"
                        : "text-[#445A62] hover:text-[#102A33] hover:bg-white/70"
                    }`}
                  >
                    <VehicleGraphic type={opt.id} className="w-7 h-4 shrink-0" />
                    <span className="truncate">{opt.id === "sedan" ? "Sedan" : opt.id === "cruiser" ? "Bike" : "4×4"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Region Select */}
          <label className="md:col-span-3 flex items-center gap-2.5 rounded-2xl bg-[#FBF7EE] border border-[#E3DAC9] px-3.5 py-2.5 cursor-pointer hover:border-[#F29F3D] transition-colors">
            <Compass className="h-4 w-4 text-[#D95338] shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#5D7279]">
                Biome Zone
              </span>
              <select
                aria-label="Filter by highway region"
                value={selectedZone}
                onChange={(e) => {
                  const zoneId = e.target.value as BiomeId;
                  setSelectedZone(zoneId);
                  const first = states.find((s) => s.biome.id === zoneId);
                  if (first) setSelectedStop(first.id as CheckpointId);
                }}
                className="w-full bg-transparent text-sm font-bold text-[#102A33] focus:outline-none cursor-pointer"
              >
                {zoneCards.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
          </label>

          {/* Stop Select */}
          <label className="md:col-span-3 flex items-center gap-2.5 rounded-2xl bg-[#FBF7EE] border border-[#E3DAC9] px-3.5 py-2.5 cursor-pointer hover:border-[#F29F3D] transition-colors">
            <MapPin className="h-4 w-4 text-[#1C6E5A] shrink-0" />
            <div className="min-w-0 flex-1">
              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#5D7279]">
                Pit-Stop (01–14)
              </span>
              <select
                aria-label="Jump to city checkpoint"
                value={selectedStop}
                onChange={(e) => setSelectedStop(e.target.value as CheckpointId)}
                className="w-full bg-transparent text-sm font-bold text-[#102A33] focus:outline-none cursor-pointer"
              >
                {states.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.order < 10 ? `0${s.order}` : s.order} · {s.stop}
                  </option>
                ))}
              </select>
            </div>
          </label>

          {/* Go Action */}
          <button
            type="button"
            onClick={handleDockExplore}
            className="md:col-span-2 w-full inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#1C6E5A] hover:bg-[#155646] px-4 py-3.5 font-sans text-sm font-extrabold text-white shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F29F3D]"
          >
            <Navigation className="h-4 w-4 text-[#FACC15]" />
            <span>Hit Stop</span>
          </button>
        </div>
      </div>

      {/* PART 3: HIGH-ENERGY ASPHALT HIGHWAY MARQUEE RIBBON */}
      <div className="mt-10 bg-[#102A33] border-y-4 border-[#FACC15] py-3.5 overflow-hidden select-none">
        <div className="animate-highway-marquee flex items-center gap-8">
          {[...MARQUEE_TICKER_ITEMS, ...MARQUEE_TICKER_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-3 shrink-0">
              <span className="rounded bg-[#FACC15] px-2 py-0.5 font-mono text-xs font-black text-[#102A33]">
                {item.km}
              </span>
              <span className="font-sans text-xs sm:text-sm font-extrabold tracking-widest text-[#FBF7EE] uppercase">
                {item.text}
              </span>
              <Sparkles className="h-3.5 w-3.5 text-[#F29F3D] ml-3" />
            </div>
          ))}
        </div>
      </div>

      {/* PART 4: TILTED VINTAGE TRAVEL POSTCARD DECK */}
      <div className="bg-[#FBF7EE] py-14 sm:py-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#D95338]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Five Scenic Biomes · One Endless Road</span>
              </span>
              <h2 className="mt-1 font-serif text-3xl sm:text-4xl font-black text-[#102A33]">
                Postcards Along the Spine
              </h2>
            </div>
            <a
              href="#chapters"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("chapters")?.scrollIntoView({
                  behavior: prefersReducedMotion ? "auto" : "smooth",
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#102A33] bg-white px-5 py-2.5 font-sans text-sm font-bold text-[#102A33] hover:bg-[#102A33] hover:text-[#FACC15] transition-colors shadow-sm"
            >
              <span>Browse All 14 Chapters</span>
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {zoneCards.map((zone) => (
              <motion.button
                key={zone.id}
                type="button"
                onClick={() => handleSelectZone(zone.id, zone.firstStopId)}
                whileHover={prefersReducedMotion ? undefined : { y: -6, rotate: 0, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
                className={`group text-left rounded-3xl border-2 border-[#E3DAC9] bg-white p-2.5 shadow-md hover:shadow-2xl hover:border-[#F29F3D] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F29F3D] ${zone.tilt}`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#F6EFE0]">
                  <Image
                    src={zone.img}
                    alt={`${zone.name} scenic preview`}
                    fill
                    sizes="(max-width: 1024px) 50vw, 280px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#102A33]/70 via-transparent to-transparent" />
                  <span
                    className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-extrabold shadow ${zone.stampColor}`}
                  >
                    ZONE {zone.code}
                  </span>
                  <span className="absolute bottom-2 right-2.5 rounded-md bg-[#FBF7EE]/95 px-2 py-0.5 font-mono text-[10px] font-bold text-[#102A33]">
                    {zone.kmSpan}
                  </span>
                </div>
                <div className="px-2 pt-3 pb-2">
                  <div className="font-serif text-lg font-extrabold text-[#102A33] group-hover:text-[#D95338] transition-colors truncate">
                    {zone.name}
                  </div>
                  <div className="font-sans text-xs font-medium text-[#445A62] mt-1 line-clamp-2 leading-snug">
                    {zone.hook}
                  </div>
                  <div className="mt-2 pt-2 border-t border-dashed border-[#E3DAC9] flex items-center justify-between font-mono text-[10px] font-bold text-[#8C6226]">
                    <span>{zone.span}</span>
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

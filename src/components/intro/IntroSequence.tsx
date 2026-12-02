"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, VolumeX, FastForward, Play, Sparkles } from "lucide-react";
import { INTRO_TIMING, INTRO_COPY } from "./introConfig";
import { IntroCurtain } from "./IntroCurtain";
import { VehicleType } from "@/hooks/useVehicleChoice";

interface IntroSequenceProps {
  vehicle?: VehicleType;
  onSelectVehicle?: (v: VehicleType) => void;
  onEnterWithAudio?: () => void;
}

export function IntroSequence({
  // Preserved for page.tsx prop compatibility; vehicle selection is housed on the homepage HUD
  vehicle: _vehicle,
  onSelectVehicle: _onSelectVehicle,
  onEnterWithAudio: _onEnterWithAudio,
}: IntroSequenceProps) {
  const [shouldShow, setShouldShow] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [videoReady, setVideoReady] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [playbackProgress, setPlaybackProgress] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(10.0);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [titleVisible, setTitleVisible] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);

  /**
   * Dismiss the intro curtain and cleanly hand over to homepage.
   * Note: Web Audio synthesizer is NOT auto-started here to honor explicit user control.
   */
  const handleDismiss = useCallback(() => {
    // 1. Immediately pause and mute the intro video
    if (videoRef.current) {
      try {
        videoRef.current.pause();
        videoRef.current.muted = true;
      } catch {
        // Ignore media cleanup errors
      }
    }

    // 2. Begin smooth curtain exit animation
    setIsExiting(true);

    // 3. Persist session completion
    try {
      sessionStorage.setItem(INTRO_TIMING.sessionKey, "true");
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  /**
   * Replay listener callback: Resets video and re-opens full-screen intro curtain.
   * Persistent in React fiber tree even after component rendered null.
   */
  const triggerReplay = useCallback(() => {
    setIsExiting(false);
    setPlaybackProgress(0);
    setCurrentTime(0);
    setAutoplayBlocked(false);
    setTitleVisible(true);
    setShouldShow(true);

    if (videoRef.current) {
      try {
        videoRef.current.currentTime = 0;
        videoRef.current.muted = true;
        setIsMuted(true);
        void videoRef.current.play().catch(() => {
          setAutoplayBlocked(true);
        });
      } catch {
        // Fallback
      }
    }
  }, []);

  // Listen for replay requests dispatched by HeroSection or HUD
  useEffect(() => {
    const onReplay = () => triggerReplay();
    window.addEventListener("nh44-replay-intro", onReplay);
    return () => window.removeEventListener("nh44-replay-intro", onReplay);
  }, [triggerReplay]);

  // Initial session check, deep link verification & keyboard handler
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("skipIntro") === "1") return;

      const hash = window.location.hash;
      if (hash && hash.startsWith("#chapter-")) return;

      const seen = sessionStorage.getItem(INTRO_TIMING.sessionKey);
      if (seen) return;
    } catch {
      // Fallback to showing intro on storage error
    }

    setShouldShow(true);

    // Reduced motion check
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mqMotion.matches);

    // Staggered title overlay entry
    const titleTimer = setTimeout(() => {
      setTitleVisible(true);
    }, mqMotion.matches ? 100 : INTRO_TIMING.titleFadeStart * 1000);

    // Keyboard navigation: Escape key dismisses intro globally
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleDismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      clearTimeout(titleTimer);
    };
  }, [handleDismiss]);

  // Video autoplay attempt on mount / show
  useEffect(() => {
    if (!shouldShow || isExiting || reducedMotion) return;

    const v = videoRef.current;
    if (v) {
      v.muted = true;
      setIsMuted(true);
      const playPromise = v.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setAutoplayBlocked(false);
          })
          .catch((err) => {
            console.warn("NH44 Cinematic Intro autoplay prevented:", err);
            setAutoplayBlocked(true);
          });
      }
    }
  }, [shouldShow, isExiting, reducedMotion]);

  // Fallback curtain dismissal after slide completes
  useEffect(() => {
    if (!isExiting) return;
    const timer = setTimeout(() => {
      setShouldShow(false);
    }, (INTRO_TIMING.curtainSlideDuration + 0.1) * 1000);
    return () => clearTimeout(timer);
  }, [isExiting]);

  // Handle native video time update for smooth, accurate progress tracking
  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration || isNaN(v.duration)) return;
    const progress = (v.currentTime / v.duration) * 100;
    setPlaybackProgress(progress);
    setCurrentTime(v.currentTime);
  };

  // Toggle user audio on the HTML5 video element only (never simultaneous with Web Audio)
  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Determine current journey phase based on video timestamp
  const getPhaseDescription = (t: number) => {
    if (t < 3.4) {
      return {
        stage: "Phase 1 / 3",
        region: "Kashmir",
        title: "Dal Lake & Pir Panjal Winter Ridges",
        dotColor: "bg-[#FACC15]",
      };
    }
    if (t < 6.8) {
      return {
        stage: "Phase 2 / 3",
        region: "NH44 Subcontinental Spine",
        title: "National Highway Divided Corridor",
        dotColor: "bg-[#F29F3D]",
      };
    }
    return {
      stage: "Phase 3 / 3",
      region: "Kanyakumari",
      title: "Cape Comorin Coastal Shoreline & Ocean Surf",
      dotColor: "bg-[#38BDF8]",
    };
  };

  const currentPhase = getPhaseDescription(currentTime);

  // Return null when intro is dismissed (fiber retains hooks & event listeners)
  if (!shouldShow) return null;

  return (
    <AnimatePresence>
      <IntroCurtain
        isExiting={isExiting}
        onFinished={() => {
          setShouldShow(false);
        }}
      >
        <div
          data-testid="nh44-cinematic-intro"
          className="relative h-full w-full overflow-hidden bg-[#091C23] select-none"
        >
          {/* 1. LCP Poster Image Layer (00-hero-kashmir-dawn.webp) */}
          <div className="absolute inset-0 pointer-events-none">
            <Image
              src="/images/nh44/00-hero-kashmir-dawn.webp"
              alt="Himalayan Dawn Over Kashmir — Dal Lake and Snow-Capped Ridges"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_40%] md:object-[50%_40%]"
            />
          </div>

          {/* 2. Full-Screen Cinematic Video (1280x720 24FPS native) */}
          {!reducedMotion && (
            <video
              ref={videoRef}
              src="/videos/nh44-hero-journey-v1.mp4"
              poster="/images/nh44/00-hero-kashmir-dawn.webp"
              autoPlay
              muted={isMuted}
              playsInline
              preload="auto"
              aria-hidden="true"
              onCanPlay={() => setVideoReady(true)}
              onLoadedMetadata={(e) => {
                const target = e.currentTarget;
                if (target.duration) setDuration(target.duration);
              }}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleDismiss}
              onWaiting={() => setIsBuffering(true)}
              onPlaying={() => setIsBuffering(false)}
              className={`absolute inset-0 h-full w-full object-cover object-[50%_40%] md:object-[50%_40%] transition-opacity duration-1000 ease-out ${
                videoReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* 3. Subtle Atmospheric Vignette & Letterbox Depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081B21]/90 via-[#091C23]/25 to-[#081B21]/60"
          />

          {/* 4. Top Floating Status & Action Bar */}
          <header className="absolute top-0 inset-x-0 z-40 flex items-center justify-between p-4 sm:p-6 md:p-8">
            {/* Top Left: Expedition Phase Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#102A33]/85 px-3.5 py-1.5 backdrop-blur-md shadow-lg">
              <span className={`h-2 w-2 rounded-full ${currentPhase.dotColor} animate-pulse`} />
              <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#FACC15]">
                {currentPhase.region}
              </span>
              <span className="hidden sm:inline text-white/30 text-xs">·</span>
              <span className="hidden sm:inline font-sans text-xs font-medium text-[#FBF7EE]/90">
                {currentPhase.title}
              </span>
            </div>

            {/* Top Right: User Audio & Skip Controls */}
            <div className="flex items-center gap-2.5">
              {/* Optional User Sound Toggle */}
              {!reducedMotion && (
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={isMuted ? "Unmute cinematic soundtrack" : "Mute cinematic soundtrack"}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#102A33]/85 hover:bg-[#102A33] px-3.5 py-2 font-mono text-xs font-bold text-[#FBF7EE] backdrop-blur-md transition-all hover:scale-105 active:scale-95 shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-4 w-4 text-white/70" />
                      <span className="hidden sm:inline">Muted</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-[#FACC15] animate-pulse" />
                      <span className="text-[#FACC15]">Sound On</span>
                    </>
                  )}
                </button>
              )}

              {/* Accessible Skip Intro Button */}
              <button
                ref={skipBtnRef}
                type="button"
                data-testid="skip-intro-btn"
                onClick={handleDismiss}
                aria-label="Skip introductory road sequence and enter highway"
                className="group inline-flex items-center gap-2 rounded-full border border-[#F29F3D]/60 bg-gradient-to-r from-[#F29F3D] to-[#E5842A] hover:from-[#FACC15] hover:to-[#F29F3D] px-4 sm:px-5 py-2 font-sans text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#102A33] shadow-xl transition-all hover:scale-[1.03] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{INTRO_COPY.skipLabel}</span>
                <FastForward className="h-4 w-4 text-[#102A33] transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </header>

          {/* 5. Center Floating Editorial Narrative (Expedia Route 66 Inspired) */}
          <main className="relative z-30 flex h-full w-full flex-col items-center justify-center px-4 sm:px-6 text-center">
            {titleVisible && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-4xl space-y-3 sm:space-y-4 px-2"
              >
                {/* Shield + Category Pill */}
                <div className="inline-flex items-center gap-2 rounded-full border border-[#FACC15]/40 bg-[#102A33]/75 backdrop-blur-md px-4 py-1.5 shadow-lg">
                  <span className="font-mono text-xs font-black tracking-widest text-[#FACC15]">
                    NH 44
                  </span>
                  <span className="text-white/40">·</span>
                  <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-widest text-[#FBF7EE]">
                    The Grand Bharat Highway
                  </span>
                </div>

                {/* Main Cinematic Headline */}
                <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight text-[#FBF7EE] drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] leading-[1.05]">
                  Kashmir to <span className="italic font-bold text-[#F29F3D]">Kanyakumari</span>
                </h1>

                {/* Expedition Metrics */}
                <p className="font-mono text-xs sm:text-sm md:text-base font-bold tracking-widest text-[#FACC15] uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                  3,810 KM · 14 CHECKPOINTS · 12 STATES · 3 OCEANS
                </p>

                {/* Subtitle Line */}
                <p className="font-sans text-xs sm:text-sm md:text-base text-[#F6EFE0]/90 max-w-xl mx-auto leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                  Roll down the windows across India&apos;s greatest north–south road trip, from Himalayan snows to Land&apos;s End.
                </p>

                {/* Autoplay Blocked Action Fallback */}
                {autoplayBlocked && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="pt-4 flex flex-wrap items-center justify-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        const v = videoRef.current;
                        if (v) {
                          v.play().then(() => setAutoplayBlocked(false)).catch(() => {});
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FACC15] to-[#F29F3D] px-6 py-3 font-sans text-sm font-extrabold text-[#102A33] shadow-2xl hover:scale-105 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>Begin Cinematic Film</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 hover:bg-white/20 px-5 py-3 font-sans text-sm font-bold text-white backdrop-blur-md shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Enter Highway Directly</span>
                    </button>
                  </motion.div>
                )}

                {/* Reduced Motion Static Entry Action */}
                {reducedMotion && (
                  <div className="pt-4 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FACC15] to-[#F29F3D] px-7 py-3.5 font-sans text-base font-extrabold text-[#102A33] shadow-2xl hover:scale-105 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Sparkles className="h-5 w-5 text-[#102A33]" />
                      <span>Enter The Grand Bharat Highway</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </main>

          {/* 6. Subtle Buffering Indicator (If Video Stalls Without Premature Ejection) */}
          {isBuffering && !reducedMotion && (
            <div className="pointer-events-none absolute inset-x-0 bottom-16 flex items-center justify-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#102A33]/85 border border-[#F29F3D]/40 px-3.5 py-1.5 backdrop-blur-md shadow-md text-xs font-mono text-[#FACC15]">
                <span className="h-2 w-2 rounded-full bg-[#FACC15] animate-ping" />
                <span>Buffering cinematic stream...</span>
              </div>
            </div>
          )}

          {/* 7. Bottom Hairline Playback Progress Indicator */}
          {!reducedMotion && (
            <footer className="absolute bottom-0 inset-x-0 z-40">
              {/* Progress Labels */}
              <div className="flex items-center justify-between px-4 sm:px-6 py-1.5 text-[11px] font-mono font-bold text-white/60 drop-shadow">
                <span>{currentPhase.stage} · {currentPhase.region}</span>
                <span>
                  {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
                </span>
              </div>

              {/* Exact Hairline Progress Bar */}
              <div
                role="progressbar"
                aria-valuenow={Math.round(playbackProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Cinematic intro playback progress"
                className="h-1.5 w-full bg-white/20 backdrop-blur-sm overflow-hidden"
              >
                <div
                  className="h-full bg-gradient-to-r from-[#FACC15] via-[#F29F3D] to-[#38BDF8] transition-all duration-100 ease-linear shadow-[0_0_12px_rgba(250,204,21,0.7)]"
                  style={{ width: `${playbackProgress}%` }}
                />
              </div>
            </footer>
          )}
        </div>
      </IntroCurtain>
    </AnimatePresence>
  );
}

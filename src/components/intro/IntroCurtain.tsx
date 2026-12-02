"use client";

import React from "react";
import { motion } from "framer-motion";
import { INTRO_TIMING } from "./introConfig";

interface IntroCurtainProps {
  isExiting: boolean;
  onFinished: () => void;
  children: React.ReactNode;
}

/**
 * Cinematic Intro-to-Homepage Reveal Curtain (z-[70])
 * Replaces PowerPoint-style sliding split panels with a multi-layered
 * cinematic cross-dissolve, atmospheric golden light sweep, and restrained camera drift.
 */
export function IntroCurtain({ isExiting, onFinished, children }: IntroCurtainProps) {
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="National Highway 44 Expedition Introduction"
      initial={{ opacity: 1, scale: 1 }}
      animate={
        isExiting
          ? {
              opacity: 0,
              scale: 1.025,
              transition: {
                duration: INTRO_TIMING.curtainSlideDuration,
                ease: INTRO_TIMING.curtainEase,
              },
            }
          : { opacity: 1, scale: 1 }
      }
      onAnimationComplete={() => {
        if (isExiting) onFinished();
      }}
      className={`fixed inset-0 z-[70] overflow-hidden bg-[#091C23] ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* 1. Underlying Cinematic Intro Content (Video, Title, Controls) */}
      <motion.div
        animate={
          isExiting
            ? { opacity: 0.15, filter: "brightness(0.9)" }
            : { opacity: 1, filter: "brightness(1)" }
        }
        transition={{ duration: 0.75, ease: "easeOut" }}
        className="relative z-10 w-full h-full"
      >
        {children}
      </motion.div>

      {/* 2. Restrained Golden Light Sweep (Simulates Sunrise Glow along the Highway Horizon) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, x: "-35%" }}
        animate={
          isExiting
            ? {
                opacity: [0, 0.45, 0.2, 0],
                x: ["-35%", "20%", "65%"],
                transition: {
                  duration: INTRO_TIMING.curtainSlideDuration,
                  ease: [0.4, 0, 0.2, 1],
                },
              }
            : { opacity: 0 }
        }
        className="pointer-events-none absolute inset-y-0 w-3/4 bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.28)_0%,rgba(242,159,61,0.14)_45%,rgba(9,28,35,0)_75%)] blur-2xl z-20"
      />

      {/* 3. Soft Atmospheric Horizon Dissolve Veil */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={
          isExiting
            ? {
                opacity: [0, 0.4, 0],
                transition: {
                  duration: INTRO_TIMING.curtainSlideDuration * 0.85,
                  ease: "easeInOut",
                },
              }
            : { opacity: 0 }
        }
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#081B21]/80 via-[#102A33]/30 to-transparent z-30"
      />
    </motion.div>
  );
}

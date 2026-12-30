"use client";

import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { MOODS } from "@/lib/data";
import { useMood } from "@/lib/mood";
import { HaloStage } from "./HaloStage";

function subscribeClock(onChange: () => void) {
  const tick = window.setInterval(onChange, 15000);
  const onVisible = () => {
    if (document.visibilityState === "visible") onChange();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.clearInterval(tick);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

function clockNow() {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
  } catch {
    return "21:00";
  }
}

function serverClock() {
  return "21:00";
}

function JakartaClock() {
  const time = useSyncExternalStore(subscribeClock, clockNow, serverClock);
  return (
    <>
      <span suppressHydrationWarning>{time}</span>
      <i className="serif">WIB</i>
    </>
  );
}

const LINES = ["Never", "Stop", "Flying"] as const;

export function Hero() {
  const { mood } = useMood();
  const copy = MOODS[mood];

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-ambient" aria-hidden="true" />
      <div className="hero-stage">
        <HaloStage />
      </div>

      <div className="shell hero-inner">
        <div className="hero-copy">
          <motion.p
            className="hero-note"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="hero-note-star" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                <path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0Z" />
              </svg>
            </span>
            <span className="serif">{copy.heroNote}</span>
          </motion.p>

          <h1 id="hero-title" className="hero-title" aria-label="Never stop flying">
            {LINES.map((line, index) => (
              <span className="hero-line" key={line}>
                <motion.span
                  className="hero-line-inner"
                  initial={{ y: "114%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.05, delay: 0.18 + index * 0.09, ease: [0.16, 1, 0.3, 1] }}
                >
                  {line}
                  {index === 2 ? <span className="hero-dot">.</span> : null}
                </motion.span>
              </span>
            ))}
          </h1>

          <div className="hero-below">
            <div className="hero-lede-wrap">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={mood}
                  className="hero-lede"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  {copy.heroLede}
                </motion.p>
              </AnimatePresence>
            </div>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.62, ease: [0.16, 1, 0.3, 1] }}
            >
              <a className="btn btn--gold btn--lg" href="#concierge">
                Reserve a table
                <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </a>
              <a className="btn btn--line btn--lg" href="#brands">
                Explore the brands
              </a>
            </motion.div>
          </div>
        </div>

        <motion.aside
          className="hero-rail"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="hero-rail-block">
            <span className="hero-rail-label">{mood === "day" ? "Today" : "Tonight"}</span>
            <span className="hero-rail-value serif">24 brands · 2 lives · one address</span>
          </div>
          <div className="hero-rail-block hero-rail-clock">
            <span className="hero-rail-label">Jakarta</span>
            <span className="hero-clock">
              <JakartaClock />
            </span>
          </div>
          <a className="hero-scroll" href="#manifesto" aria-label="Scroll to the manifesto">
            <span className="serif">scroll</span>
            <span className="hero-scroll-ring" aria-hidden="true">
              <ArrowDown size={14} strokeWidth={2.2} />
            </span>
          </a>
        </motion.aside>
      </div>
    </section>
  );
}

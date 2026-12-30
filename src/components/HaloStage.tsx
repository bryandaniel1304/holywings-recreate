"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useMood } from "@/lib/mood";
import { SceneBoundary } from "./SceneBoundary";

const HaloScene = dynamic(() => import("./HaloScene"), { ssr: false, loading: () => <HaloFallback /> });

export function HaloFallback() {
  return (
    <div className="halo-fallback" aria-hidden="true">
      <span className="halo-fallback-ring" />
      <span className="halo-fallback-ticks" />
    </div>
  );
}

export function HaloStage() {
  const { mood } = useMood();
  const reduced = useReducedMotion() ?? false;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const timer = window.setTimeout(() => setReady(true), 60);
    if (typeof IntersectionObserver === "undefined") return () => window.clearTimeout(timer);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "10% 0px" },
    );
    observer.observe(node);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className={`halo-stage${ready ? " is-ready" : ""}`} data-mood-scene={mood} aria-hidden="true">
      <SceneBoundary fallback={<HaloFallback />}>
        {ready ? <HaloScene mood={mood} paused={!inView} reduced={reduced} /> : <HaloFallback />}
      </SceneBoundary>
    </div>
  );
}

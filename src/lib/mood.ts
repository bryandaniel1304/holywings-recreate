"use client";

import { useSyncExternalStore } from "react";

export type Mood = "night" | "day";

const STORAGE_KEY = "hw-mood";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): Mood {
  return document.documentElement.dataset.mood === "day" ? "day" : "night";
}

function getServerSnapshot(): Mood {
  return "night";
}

export function setMood(next: Mood) {
  document.documentElement.dataset.mood = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage may be blocked — the mood still applies for this visit */
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = next === "day" ? "#ede4d1" : "#080706";
  for (const listener of listeners) listener();
}

/** The mood lives on <html data-mood>; an inline script in layout.tsx sets it before paint. */
export function useMood() {
  const mood = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    mood,
    setMood,
    toggle: () => setMood(mood === "day" ? "night" : "day"),
  };
}

export const MOOD_BOOT_SCRIPT = `try{var m=localStorage.getItem("${STORAGE_KEY}");if(m==="day"||m==="night")document.documentElement.dataset.mood=m;}catch(e){}`;

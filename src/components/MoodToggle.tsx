"use client";

import { Moon, Sun } from "lucide-react";
import { useMood } from "@/lib/mood";
import { cn } from "@/lib/cn";

export function MoodToggle({ size = "sm", className }: { size?: "sm" | "lg"; className?: string }) {
  const { mood, setMood } = useMood();
  return (
    <div className={cn("mood-toggle", size === "lg" && "mood-toggle--lg", className)} role="group" aria-label="Daylife or nightlife">
      <span className={cn("mood-thumb", mood === "day" && "is-day")} aria-hidden="true" />
      <button
        type="button"
        className={cn("mood-btn", mood === "day" && "is-active")}
        aria-pressed={mood === "day"}
        aria-label="Switch to daylife"
        data-testid="mood-day"
        onClick={() => setMood("day")}
      >
        <Sun size={size === "lg" ? 16 : 14} strokeWidth={2.2} aria-hidden="true" />
        {size === "lg" ? <span>Daylife</span> : null}
      </button>
      <button
        type="button"
        className={cn("mood-btn", mood === "night" && "is-active")}
        aria-pressed={mood === "night"}
        aria-label="Switch to nightlife"
        data-testid="mood-night"
        onClick={() => setMood("night")}
      >
        <Moon size={size === "lg" ? 16 : 14} strokeWidth={2.2} aria-hidden="true" />
        {size === "lg" ? <span>Nightlife</span> : null}
      </button>
    </div>
  );
}

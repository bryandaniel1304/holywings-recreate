"use client";

import { Reveal } from "./ui";
import { useMood } from "@/lib/mood";
import { cn } from "@/lib/cn";

const FACTS = [
  { label: "Daylife", value: "Beach clubs, long lunches, the sports club." },
  { label: "Nightlife", value: "Livebars, nightclubs and the main stage." },
  { label: "Where", value: "Jakarta · Bali · Surabaya · Bandung · Makassar · Medan & beyond." },
  { label: "This issue", value: "24 brands, 5 nights on the calendar, 6 artists, 2 stories." },
];

export function Manifesto() {
  const { mood, setMood } = useMood();

  return (
    <section className="manifesto section" id="manifesto" aria-labelledby="manifesto-title">
      <div className="shell">
        <Reveal>
          <div className="chapter">
            <span className="chapter-note">
              <i className="serif">Chapter 01</i>
              <span className="chapter-dash" aria-hidden="true" />
              The Address
            </span>
            <span className="chapter-side serif">Est. Jakarta — daylife &amp; nightlife</span>
          </div>
        </Reveal>

        <div className="manifesto-grid">
          <Reveal className="manifesto-statement">
            <p className="manifesto-kicker serif">Not your average</p>
            <h2 id="manifesto-title" className="manifesto-title">
              Lifestyle
              <br />
              Company<span className="gold">.</span>
            </h2>
          </Reveal>

          <div className="manifesto-side">
            <Reveal delay={0.08}>
              <p className="manifesto-lead">
                Experience the best in daylife &amp; nightlife with Holywings — Indonesia&apos;s biggest and
                fastest-growing entertainment company. Spectacular stages, excellent service and endless trends
                under one roof, from the first swim to the last encore.
              </p>
            </Reveal>
            <Reveal delay={0.16}>
              <dl className="manifesto-facts">
                {FACTS.map((fact) => (
                  <div className="manifesto-fact" key={fact.label}>
                    <dt className="serif">{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>

        <Reveal delay={0.1}>
          <div className="ruler" role="group" aria-label="Pick a side of the day">
            <button
              type="button"
              className={cn("ruler-half", mood === "day" && "is-active")}
              aria-pressed={mood === "day"}
              data-testid="ruler-day"
              onClick={() => setMood("day")}
            >
              <span className="ruler-time">11:00 — 17:30</span>
              <span className="ruler-copy">
                <span className="ruler-name">Daylife</span>
                <i className="serif">first swim, long lunch, golden hour</i>
              </span>
              <span className="ruler-dot" aria-hidden="true" />
            </button>
            <button
              type="button"
              className={cn("ruler-half", mood === "night" && "is-active")}
              aria-pressed={mood === "night"}
              data-testid="ruler-night"
              onClick={() => setMood("night")}
            >
              <span className="ruler-time">21:00 — 01:00</span>
              <span className="ruler-copy">
                <span className="ruler-name">Nightlife</span>
                <i className="serif">first pour, live sets, last encore</i>
              </span>
              <span className="ruler-dot" aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

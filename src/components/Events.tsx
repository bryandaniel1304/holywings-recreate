"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { EVENTS, NEW_TAB, OFFICIAL, eventDate } from "@/lib/data";
import { cn } from "@/lib/cn";
import { Reveal } from "./ui";

export function Events() {
  const [active, setActive] = useState(0);
  const current = EVENTS[active] ?? EVENTS[0];
  const date = eventDate(current.date);

  return (
    <section className="events section" id="events" aria-labelledby="events-title">
      <div className="shell">
        <Reveal>
          <div className="chapter">
            <span className="chapter-note">
              <i className="serif">Chapter 03</i>
              <span className="chapter-dash" aria-hidden="true" />
              What&apos;s On
            </span>
            <span className="chapter-side serif">Five rooms, one long night</span>
          </div>
        </Reveal>

        <div className="events-head">
          <Reveal>
            <h2 id="events-title" className="events-title">
              What&apos;s on<span className="gold">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="events-aside">
            <p className="serif">
              One Tuesday in December, five rooms across Java. Pick a stage, bring the table, stay for the encore.
            </p>
            <a className="text-link" href={`${OFFICIAL}/events`} {...NEW_TAB}>
              All events on holywings.com
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        <div className="ev-layout">
          <Reveal>
            <div className="ev-list--desk" data-testid="events-desktop-list">
              {EVENTS.map((event, index) => {
                const d = eventDate(event.date);
                const isActive = index === active;
                return (
                  <a
                    key={event.id}
                    href={event.href}
                    className={cn("ev-row", isActive && "is-active")}
                    data-testid={`event-row-${index}`}
                    aria-label={`${event.title} at ${event.outlet} — view event on holywings.com`}
                    onMouseMove={() => setActive(index)}
                    onFocus={() => setActive(index)}
                    {...NEW_TAB}
                  >
                    <span className="ev-row-date">
                      <span className="ev-day serif" aria-hidden="true">
                        {d.day}
                      </span>
                      <span className="ev-meta">
                        {d.weekday.slice(0, 3)} · {d.month.slice(0, 3)} {d.day}
                      </span>
                    </span>
                    <span className="ev-row-body">
                      <span className="ev-row-title">{event.title}</span>
                      <span className="ev-row-venue">{event.outlet}</span>
                    </span>
                    <span className="ev-row-arrow" aria-hidden="true">
                      <ArrowUpRight size={18} strokeWidth={2} />
                    </span>
                  </a>
                );
              })}
            </div>

            <div className="ev-cards">
              {EVENTS.map((event, index) => {
                const d = eventDate(event.date);
                return (
                  <a
                    key={event.id}
                    href={event.href}
                    className="ev-card"
                    data-testid={`event-card-${index}`}
                    aria-label={`${event.title} at ${event.outlet} — view event on holywings.com`}
                    {...NEW_TAB}
                  >
                    <span className="ev-card-media">
                      <img src={event.image} alt={`${event.title} at ${event.outlet} — event poster`} loading="lazy" />
                      <span className="ev-card-arrow" aria-hidden="true">
                        <ArrowUpRight size={18} strokeWidth={2} />
                      </span>
                    </span>
                    <span className="ev-card-body">
                      <span className="ev-card-date">
                        <i className="serif">{d.day}</i>
                        <span>
                          {d.weekday.slice(0, 3)} · {d.month.slice(0, 3)} {d.day}
                        </span>
                      </span>
                      <span className="ev-card-title">{event.title}</span>
                      <span className="ev-card-venue">{event.outlet}</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </Reveal>

          <Reveal className="ev-poster-wrap" delay={0.1}>
            <div className="ev-poster" data-testid="event-poster">
              <AnimatePresence mode="wait" initial={false}>
                <motion.a
                  key={current.slug}
                  href={current.href}
                  className="ev-poster-inner"
                  data-testid="event-poster-active"
                  aria-label={`${current.title} at ${current.outlet} — view event on holywings.com`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  {...NEW_TAB}
                >
                  <span className="ev-poster-art">
                    <img src={current.image} alt={`${current.title} at ${current.outlet} — event poster`} />
                  </span>
                  <span className="ev-poster-copy">
                    <span className="ev-poster-date serif">
                      {date.weekday}, {date.day} {date.month} {current.date.slice(0, 4)}
                    </span>
                    <span className="ev-poster-title">{current.title}</span>
                    <span className="ev-poster-venue">{current.outlet}</span>
                    <span className="ev-poster-cta">
                      View event
                      <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                  </span>
                </motion.a>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

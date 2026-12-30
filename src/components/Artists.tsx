"use client";

import { ArrowUpRight } from "lucide-react";
import { ARTISTS, NEW_TAB, OFFICIAL } from "@/lib/data";
import { cn } from "@/lib/cn";
import { Reveal } from "./ui";

const DROPPED = new Set([1, 3]);

export function Artists() {
  return (
    <section className="artists section section-b" id="artists" aria-labelledby="artists-title">
      <div className="shell">
        <Reveal>
          <div className="chapter">
            <span className="chapter-note">
              <i className="serif">Chapter 04</i>
              <span className="chapter-dash" aria-hidden="true" />
              The Residents
            </span>
            <span className="chapter-side serif">The names behind the noise</span>
          </div>
        </Reveal>

        <div className="artists-head">
          <Reveal>
            <h2 id="artists-title" className="artists-title">
              Residents<span className="gold">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="artists-aside">
            <p className="serif">
              Selectors, singers and bands holding the rooms until the lights come up. Six names on the wall this
              issue.
            </p>
            <a className="text-link" href={`${OFFICIAL}/artists`} {...NEW_TAB}>
              All artists on holywings.com
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        <div className="artist-wall">
          {ARTISTS.map((artist, index) => (
            <Reveal
              key={artist.slug}
              delay={(index % 4) * 0.06}
              className={cn("artist-slot", index >= 4 && "artist-slot--wide", DROPPED.has(index) && "artist-slot--drop")}
            >
              <a
                className="artist-card"
                href={artist.href}
                data-testid={`artist-card-${artist.slug}`}
                aria-label={`${artist.name} — ${artist.type}. View artist on holywings.com`}
                {...NEW_TAB}
              >
                <img src={artist.image} alt={`${artist.name} — ${artist.type}`} loading="lazy" draggable={false} />
                <span className="artist-shade" aria-hidden="true" />
                <span className="artist-rank serif" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="artist-copy">
                  <span className="artist-name">{artist.name}</span>
                  <span className="artist-type serif">{artist.type}</span>
                </span>
                <span className="artist-cta" aria-hidden="true">
                  Meet the artist
                  <ArrowUpRight size={14} strokeWidth={2.2} />
                </span>
              </a>
            </Reveal>
          ))}

          <Reveal delay={0.12} className="artist-slot artist-slot--wide artist-slot--note">
            <div className="artist-note">
              <span className="artist-note-star" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0Z" />
                </svg>
              </span>
              <p className="artist-note-quote serif">
                A room is only as good as the names on the wall — and the people who stay for the last song.
              </p>
              <a className="artist-note-link" href={`${OFFICIAL}/artists`} {...NEW_TAB}>
                See every artist
                <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

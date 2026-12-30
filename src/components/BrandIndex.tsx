"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { BRANDS, BRAND_TABS, NEW_TAB, OFFICIAL, type Brand, type BrandCategory } from "@/lib/data";
import { cn } from "@/lib/cn";
import { useReducedMotionSafe } from "@/lib/useReducedMotionSafe";
import { Reveal } from "./ui";

function BrandStageCard({ brand, index, showVideo }: { brand: Brand; index: number; showVideo: boolean }) {
  const number = String(index + 1).padStart(2, "0");
  return (
    <motion.div
      className="bi-card-wrap"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.01 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="bi-card" data-testid="brand-card" data-brand={brand.slug}>
        <img className="bi-thumb" src={brand.thumb} alt="" draggable={false} />
        {brand.video && showVideo ? (
          <video
            key={brand.slug}
            className="bi-video"
            src={brand.video}
            poster={brand.thumb}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            tabIndex={-1}
            aria-hidden="true"
          />
        ) : null}
        <span className="bi-shade" aria-hidden="true" />
        <span className="bi-rank serif" aria-hidden="true">
          {number}
        </span>
        <img className="bi-logo" src={brand.logo} alt={`${brand.name} logo`} draggable={false} />
        <a
          className="bi-card-link"
          href={`${OFFICIAL}/brands/${brand.slug}`}
          aria-label={`See ${brand.name} on the official Holywings site`}
          data-testid="brand-card-link"
          {...NEW_TAB}
        />
      </div>
    </motion.div>
  );
}

export function BrandIndex() {
  const [tab, setTab] = useState<BrandCategory>("ALL");
  const [activeSlug, setActiveSlug] = useState(BRANDS[0].slug);
  const reduced = useReducedMotionSafe();
  const indexRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () => (tab === "ALL" ? BRANDS : BRANDS.filter((brand) => brand.category === tab)),
    [tab],
  );

  const currentIndex = Math.max(
    0,
    filtered.findIndex((brand) => brand.slug === activeSlug),
  );
  const current = filtered[currentIndex] ?? null;

  useEffect(() => {
    const list = indexRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-testid="brand-row-${activeSlug}"]`);
    if (!list || !row) return;
    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    if (rowRect.top < listRect.top) {
      list.scrollTo({ top: list.scrollTop + (rowRect.top - listRect.top) - 4, behavior: reduced ? "auto" : "smooth" });
    } else if (rowRect.bottom > listRect.bottom) {
      list.scrollTo({ top: list.scrollTop + (rowRect.bottom - listRect.bottom) + 4, behavior: reduced ? "auto" : "smooth" });
    }
  }, [activeSlug, tab, reduced]);

  const selectTab = (key: BrandCategory) => {
    setTab(key);
    if (indexRef.current) indexRef.current.scrollTop = 0;
    const next = key === "ALL" ? BRANDS : BRANDS.filter((brand) => brand.category === key);
    if (next.length > 0) setActiveSlug(next[0].slug);
  };

  const step = (delta: number) => {
    if (filtered.length === 0) return;
    const next = (currentIndex + delta + filtered.length) % filtered.length;
    setActiveSlug(filtered[next].slug);
  };

  const number = current ? String(currentIndex + 1).padStart(2, "0") : "00";
  const total = String(filtered.length).padStart(2, "0");

  return (
    <section className="brands section section-b" id="brands" aria-labelledby="brands-title">
      <div className="shell">
        <Reveal>
          <div className="chapter">
            <span className="chapter-note">
              <i className="serif">Chapter 02</i>
              <span className="chapter-dash" aria-hidden="true" />
              The Lineup
            </span>
            <span className="chapter-side serif">Pick a room — we&apos;ll set the table</span>
          </div>
        </Reveal>

        <div className="brands-head">
          <Reveal>
            <h2 id="brands-title" className="brands-title">
              24 brands<span className="gold">.</span>
              <br />
              <span className="serif">One address.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="brands-intro">
            <p>
              From the first swim at Atlas to the last encore on the W Superclub floor — every room has its own
              ritual. Browse the lineup, then reserve the one that suits your night.
            </p>
            <a className="text-link" href={`${OFFICIAL}/brands`} {...NEW_TAB}>
              All brands on holywings.com
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.05}>
          <div className="bi-tabs" role="group" aria-label="Filter brands by category">
            {BRAND_TABS.map((entry) => (
              <button
                key={entry.key}
                type="button"
                className={cn("bi-tab", tab === entry.key && "is-active")}
                aria-pressed={tab === entry.key}
                data-testid={`brand-tab-${entry.key}`}
                onClick={() => selectTab(entry.key)}
              >
                {entry.label}
                <sup className="serif">{entry.count}</sup>
              </button>
            ))}
          </div>
        </Reveal>

        {current ? (
          <div className="bi-layout">
            <Reveal className="bi-index-wrap" delay={0.05}>
              <div className="bi-index" ref={indexRef} aria-label={`${tab === "ALL" ? "All brands" : tab.toLowerCase()} brands`}>
                {filtered.map((brand) => {
                  const active = brand.slug === current.slug;
                  return (
                    <button
                      key={brand.slug}
                      type="button"
                      className={cn("bi-row", active && "is-active")}
                      aria-pressed={active}
                      data-testid={`brand-row-${brand.slug}`}
                      onMouseMove={() => setActiveSlug(brand.slug)}
                      onFocus={() => setActiveSlug(brand.slug)}
                      onClick={() => setActiveSlug(brand.slug)}
                    >
                      <span className="bi-row-no serif" aria-hidden="true">
                        {String(filtered.indexOf(brand) + 1).padStart(2, "0")}
                      </span>
                      <span className="bi-row-name">{brand.name}</span>
                      <span className="bi-row-cat">{brand.categoryLabel}</span>
                    </button>
                  );
                })}
              </div>
              <p className="bi-index-note serif">
                {filtered.length} {filtered.length === 1 ? "room" : "rooms"} in this selection — hover to preview, click
                through for the full story.
              </p>
            </Reveal>

            <div className="bi-stage">
              <div className="bi-stage-grid">
                <div className="bi-card-shell">
                  <AnimatePresence mode="wait" initial={false}>
                    <BrandStageCard key={current.slug} brand={current} index={currentIndex} showVideo={!reduced} />
                  </AnimatePresence>
                </div>

                <div className="bi-info" aria-live="polite">
                  <div className="bi-info-top">
                    <span className="bi-count serif" data-testid="brand-count">
                      {number} <i>/</i> {total}
                    </span>
                    <div className="bi-arrows">
                      <button
                        type="button"
                        className="icon-btn bi-arrow"
                        aria-label="Previous brand"
                        data-testid="brand-prev"
                        onClick={() => step(-1)}
                      >
                        <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn bi-arrow"
                        aria-label="Next brand"
                        data-testid="brand-next"
                        onClick={() => step(1)}
                      >
                        <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="bi-info-main">
                    <span className="bi-cat">{current.categoryLabel}</span>
                    <h3 className="bi-name" data-testid="brand-name">
                      {current.name}
                    </h3>
                    <p className="bi-text">{current.text}</p>
                    {current.label ? <p className="bi-cities">{current.label}</p> : null}
                  </div>

                  <div className="bi-actions">
                    <a
                      className="btn btn--gold"
                      href={`${OFFICIAL}/brands/${current.slug}/reserve`}
                      data-testid="brand-reserve"
                      {...NEW_TAB}
                    >
                      Reserve table
                      <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
                    </a>
                    <a
                      className="btn btn--line"
                      href={`${OFFICIAL}/brands/${current.slug}`}
                      data-testid="brand-details"
                      {...NEW_TAB}
                    >
                      See details
                    </a>
                  </div>
                </div>
              </div>

              <div className="bi-mobile-strip" aria-label="Choose a brand">
                {filtered.map((brand) => (
                  <button
                    key={brand.slug}
                    type="button"
                    className={cn("bi-chip", brand.slug === current.slug && "is-active")}
                    aria-pressed={brand.slug === current.slug}
                    onClick={() => setActiveSlug(brand.slug)}
                  >
                    {brand.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <Reveal>
            <div className="bi-empty" data-testid="brand-empty">
              <span className="bi-empty-rank serif" aria-hidden="true">
                00 <i>/</i> 00
              </span>
              <p className="bi-empty-title serif">Nothing in Others — yet.</p>
              <p className="bi-empty-copy">
                This corner of the lineup is still being poured. The rest of the house is very much open.
              </p>
              <button type="button" className="btn btn--gold" onClick={() => selectTab("ALL")}>
                Show all 24 brands
              </button>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

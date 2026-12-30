"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { NEW_TAB, OFFICIAL } from "@/lib/data";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/scroll";
import { cn } from "@/lib/cn";
import { MoodToggle } from "./MoodToggle";

const NAV = [
  { href: "#brands", label: "The Lineup", index: "01" },
  { href: "#events", label: "What's On", index: "02" },
  { href: "#artists", label: "Artists", index: "03" },
  { href: "#app", label: "The App", index: "04" },
  { href: "#concierge", label: "Concierge", index: "05" },
  { href: "#news", label: "Dispatch", index: "06" },
];

const SECONDARY = [
  { href: `${OFFICIAL}/brands`, label: "All brands" },
  { href: `${OFFICIAL}/events`, label: "All events" },
  { href: `${OFFICIAL}/news`, label: "Newsroom" },
  { href: `${OFFICIAL}/about`, label: "About us" },
  { href: `${OFFICIAL}/career`, label: "Career" },
  { href: `${OFFICIAL}/contact-us`, label: "Contact" },
];

function Crest({ className }: { className?: string }) {
  return (
    <img
      src="/sites/holywings/images/logo-white.webp"
      alt=""
      width={48}
      height={42}
      className={cn("crest", className)}
      draggable={false}
    />
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 32, mass: 0.35 });

  useMotionValueEvent(scrollY, "change", (value) => {
    const next = value > 28;
    setScrolled((current) => (current === next ? current : next));
  });

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlockBodyScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = toggleRef.current;
    const frame = window.requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>("[data-testid='mobile-menu-close']")?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      previous?.focus();
    };
  }, [open]);

  return (
    <>
      <motion.span className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <header className={cn("site-header", scrolled && "is-scrolled", open && "is-open")}>
        <div className="shell header-inner">
          <Link
            href="/"
            className="brand"
            aria-label="Holywings — back to top"
            onClick={(event) => {
              event.preventDefault();
              setOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <Crest className="brand-crest" />
            <span className="brand-words">
              <span className="brand-name">Holywings</span>
              <span className="brand-sub serif">never stop flying</span>
            </span>
          </Link>

          <nav className="desk-nav" aria-label="Chapters">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="nav-link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-tools">
            <MoodToggle />
            <a className="btn btn--gold btn--sm header-reserve" href="#concierge">
              Reserve
              <ArrowUpRight size={14} strokeWidth={2.4} aria-hidden="true" />
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="burger"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              data-testid="mobile-menu-toggle"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={22} strokeWidth={1.8} aria-hidden="true" /> : <Menu size={22} strokeWidth={1.8} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="menu"
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            data-testid="mobile-menu"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mobile-menu-glow" aria-hidden="true" />
            <div className="shell mobile-menu-inner">
              <div className="mobile-menu-top">
                <span className="brand">
                  <Crest className="brand-crest" />
                  <span className="brand-words">
                    <span className="brand-name">Holywings</span>
                    <span className="brand-sub serif">never stop flying</span>
                  </span>
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Close menu"
                  data-testid="mobile-menu-close"
                  onClick={close}
                >
                  <X size={24} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>

              <nav className="mobile-nav" aria-label="Chapters">
                {NAV.map((item) => (
                  <a key={item.href} href={item.href} className="mobile-nav-link" onClick={close}>
                    <span className="mobile-nav-no serif">{item.index}</span>
                    <span className="mobile-nav-label">{item.label}</span>
                    <ArrowUpRight size={22} strokeWidth={1.6} aria-hidden="true" />
                  </a>
                ))}
              </nav>

              <div className="mobile-menu-cta">
                <a href="#concierge" className="btn btn--gold" onClick={close}>
                  Reserve a table
                  <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
                </a>
                <MoodToggle size="lg" />
              </div>

              <div className="mobile-menu-foot">
                {SECONDARY.map((item) => (
                  <a key={item.href} href={item.href} {...NEW_TAB}>
                    {item.label}
                  </a>
                ))}
              </div>
              <p className="mobile-menu-note serif">Fan-made concept recreation · not affiliated with Holywings</p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

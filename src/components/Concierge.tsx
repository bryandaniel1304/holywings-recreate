"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CalendarDays, Check, ChevronDown, MapPin, Search, X } from "lucide-react";
import { NEW_TAB, OFFICIAL, OUTLETS, formatPickedDate, type Outlet } from "@/lib/data";
import { cn } from "@/lib/cn";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/scroll";
import { Reveal } from "./ui";

function ReserveModal({
  outlet,
  date,
  onClose,
}: {
  outlet: Outlet;
  date: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    lockBodyScroll();
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      unlockBodyScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="cf-modal-root" role="presentation">
      <button type="button" className="cf-modal-backdrop" aria-label="Close reservation summary" tabIndex={-1} onClick={onClose} />
      <div className="cf-modal" role="dialog" aria-modal="true" aria-labelledby="cf-modal-title" data-testid="concierge-modal">
        <button ref={closeRef} type="button" className="icon-btn cf-modal-close" aria-label="Close reservation summary" data-testid="concierge-modal-close" onClick={onClose}>
          <X size={18} strokeWidth={2} aria-hidden="true" />
        </button>
        <span className="cf-modal-kicker serif">Almost yours</span>
        <h3 id="cf-modal-title" className="cf-modal-title">
          Hold that thought<span>.</span>
        </h3>
        <dl className="cf-modal-rows">
          <div>
            <dt>Room</dt>
            <dd data-testid="concierge-modal-outlet">{outlet.name}</dd>
            <span>{outlet.city}</span>
          </div>
          <div>
            <dt>Night</dt>
            <dd data-testid="concierge-modal-date">{formatPickedDate(date)}</dd>
            <span>Table for your party, at your time</span>
          </div>
        </dl>
        <p className="cf-modal-note">
          This is an independent concept demo — nothing was booked and no data left your browser. Continue to
          holywings.com to finish at the official reservation desk.
        </p>
        <div className="cf-modal-actions">
          <a className="btn btn--gold" href={`${OFFICIAL}/brands/reserve`} data-testid="concierge-modal-link" {...NEW_TAB}>
            Continue on holywings.com
            <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />
          </a>
          <button type="button" className="cf-modal-edit" onClick={onClose}>
            Edit details
          </button>
        </div>
      </div>
    </div>
  );
}

export function Concierge() {
  const [outlet, setOutlet] = useState<Outlet | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    window.requestAnimationFrame(() => submitRef.current?.focus());
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return OUTLETS;
    return OUTLETS.filter((entry) => `${entry.name} ${entry.city}`.toLowerCase().includes(q));
  }, [query]);

  const closePanel = useCallback((restoreFocus = false) => {
    setPanelOpen(false);
    setQuery("");
    if (restoreFocus) window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!panelOpen) return;
    const frame = window.requestAnimationFrame(() => searchRef.current?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel(true);
    };
    const onDown = (event: MouseEvent) => {
      if (fieldRef.current && !fieldRef.current.contains(event.target as Node)) closePanel();
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [panelOpen, closePanel]);

  const choose = (entry: Outlet) => {
    setOutlet(entry);
    closePanel(true);
  };

  const canReserve = Boolean(outlet && date);

  return (
    <section className="concierge" id="concierge" aria-labelledby="concierge-title">
      <span className="concierge-watermark" aria-hidden="true">
        table
      </span>
      <div className="shell">
        <Reveal>
          <div className="chapter concierge-chapter">
            <span className="chapter-note">
              <i className="serif">Chapter 06</i>
              <span className="chapter-dash" aria-hidden="true" />
              Concierge
            </span>
            <span className="chapter-side serif">Two questions, one table</span>
          </div>
        </Reveal>

        <div className="concierge-grid">
          <Reveal className="concierge-copy">
            <p className="concierge-kicker serif">Your table is waiting</p>
            <h2 id="concierge-title" className="concierge-title">
              Shall we<span>?</span>
            </h2>
            <p className="concierge-lede">
              Pick the room and pick the night. We&apos;ll point you straight to the official reservation desk —
              no account, no queue, no fuss.
            </p>
            <ul className="concierge-points">
              <li>
                <span className="serif">01</span> Choose your outlet from the list
              </li>
              <li>
                <span className="serif">02</span> Pick a date — tonight, or a night to look forward to
              </li>
              <li>
                <span className="serif">03</span> Finish on holywings.com to lock the table
              </li>
            </ul>
          </Reveal>

          <Reveal className="concierge-card-wrap" delay={0.08}>
            <div className="cf-card">
              <div className="cf-head">
                <span className="cf-head-title serif">Plan the night</span>
                <span className="cf-head-badge serif">demo concierge</span>
              </div>

              <div className="cf-field cf-field--outlet" ref={fieldRef}>
                <span className="cf-label" id="cf-outlet-label">
                  The room
                </span>
                <button
                  ref={triggerRef}
                  type="button"
                  className={cn("cf-input", panelOpen && "is-open", outlet && "has-value")}
                  aria-labelledby="cf-outlet-label cf-outlet-value"
                  aria-expanded={panelOpen}
                  aria-haspopup="listbox"
                  data-testid="concierge-outlet"
                  onClick={() => (panelOpen ? closePanel() : setPanelOpen(true))}
                >
                  <span className="cf-input-icon" aria-hidden="true">
                    <MapPin size={17} strokeWidth={2} />
                  </span>
                  <span className="cf-input-text" id="cf-outlet-value">
                    {outlet ? (
                      <>
                        <b>{outlet.name}</b>
                        <i>{outlet.city}</i>
                      </>
                    ) : (
                      <span className="cf-placeholder">Choose an outlet</span>
                    )}
                  </span>
                  <ChevronDown size={16} strokeWidth={2} className={cn("cf-chevron", panelOpen && "is-open")} aria-hidden="true" />
                </button>

                <AnimatePresence>
                  {panelOpen ? (
                    <motion.div
                      className="cf-panel"
                      role="dialog"
                      aria-label="Choose an outlet"
                      data-testid="concierge-panel"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="cf-search">
                        <Search size={15} strokeWidth={2} aria-hidden="true" />
                        <input
                          ref={searchRef}
                          type="search"
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                          placeholder="Search outlet or city…"
                          aria-label="Search outlet or city"
                          autoComplete="off"
                          data-testid="concierge-search"
                        />
                      </div>
                      <ul className="cf-options" role="listbox" aria-label="Outlets">
                        {filtered.map((entry) => {
                          const selected = outlet?.id === entry.id;
                          return (
                            <li key={entry.id} role="presentation">
                              <button
                                type="button"
                                role="option"
                                aria-selected={selected}
                                className={cn("cf-option", selected && "is-selected")}
                                data-testid={`concierge-option-${entry.id}`}
                                onClick={() => choose(entry)}
                              >
                                <span className="cf-option-main">
                                  <b>{entry.name}</b>
                                  <i>{entry.city}</i>
                                </span>
                                {selected ? <Check size={16} strokeWidth={2.4} aria-hidden="true" /> : null}
                              </button>
                            </li>
                          );
                        })}
                        {filtered.length === 0 ? (
                          <li className="cf-empty" role="presentation">
                            No rooms match &ldquo;{query}&rdquo;. Try a city like Jakarta or Bali.
                          </li>
                        ) : null}
                      </ul>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              <div className="cf-row">
                <div className="cf-field">
                  <span className="cf-label" id="cf-date-label">
                    The night
                  </span>
                  <label className="cf-input cf-date">
                    <span className="cf-input-icon" aria-hidden="true">
                      <CalendarDays size={17} strokeWidth={2} />
                    </span>
                    <span className={cn("cf-input-text", date ? "cf-date-value" : "cf-placeholder")} data-testid="concierge-date-label" id="cf-date-value">
                      {date ? formatPickedDate(date) : "Choose a date"}
                    </span>
                    <input
                      type="date"
                      className="cf-date-native"
                      aria-labelledby="cf-date-label"
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                      data-testid="concierge-date"
                    />
                  </label>
                </div>
              </div>

              <button
                ref={submitRef}
                type="button"
                className="btn cf-submit"
                disabled={!canReserve}
                data-testid="concierge-submit"
                onClick={() => {
                  if (canReserve) setModalOpen(true);
                }}
              >
                {canReserve ? "Reserve a table" : outlet ? "Pick a night to continue" : "Reserve a table"}
                <ArrowUpRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </button>

              <p className="cf-foot serif">
                Concept demo only — no booking is made here. Finish on holywings.com for the real table.
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && outlet && date ? (
          <motion.div
            key="cf-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ReserveModal outlet={outlet} date={date} onClose={closeModal} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

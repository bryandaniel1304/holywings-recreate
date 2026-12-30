"use client";

import { ArrowUp } from "lucide-react";
import { NEW_TAB, OFFICIAL, STORE_APP, STORE_PLAY } from "@/lib/data";

const OTHER_LINKS = [
  { label: "About Us", href: `${OFFICIAL}/about` },
  { label: "Reservation", href: `${OFFICIAL}/brands/reserve` },
  { label: "News", href: `${OFFICIAL}/news` },
  { label: "Brands", href: `${OFFICIAL}/brands` },
  { label: "Career", href: "https://career.hwgroup.id" },
  { label: "Contact Us", href: `${OFFICIAL}/contact-us` },
];

const CHAPTERS = [
  { label: "The Address", href: "#manifesto" },
  { label: "The Lineup", href: "#brands" },
  { label: "What's On", href: "#events" },
  { label: "Residents", href: "#artists" },
  { label: "The App", href: "#app" },
  { label: "Concierge", href: "#concierge" },
];

export function Footer() {
  return (
    <footer className="site-footer" aria-labelledby="footer-slogan">
      <div className="shell">
        <div className="footer-hero">
          <p className="footer-kicker serif">One address, two lives — daylife &amp; nightlife.</p>
          <div className="footer-slogan-row">
            <p id="footer-slogan" className="footer-giant">
              Never stop flying<span>.</span>
            </p>
            <button
              type="button"
              className="footer-top"
              aria-label="Back to top"
              data-testid="back-to-top"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <ArrowUp size={16} strokeWidth={2.2} aria-hidden="true" />
              <span className="serif">top</span>
            </button>
          </div>
        </div>

        <div className="footer-grid">
          <div className="footer-col footer-col--brand">
            <img
              src="/sites/holywings/images/logo-white.webp"
              alt="Holywings"
              width={72}
              height={63}
              className="crest footer-crest"
            />
            <p className="footer-address">
              HW Central Office
              <br />
              The Breeze BSD Unit L02., BSD Green Office Park,
              <br />
              Jl. BSD Grand Boulevard, BSD City,
              <br />
              Kab. Tangerang, Banten 15345
            </p>
            <div className="footer-socials">
              <a href="https://instagram.com/byholywings" title="@byholywings" aria-label="Holywings on Instagram" {...NEW_TAB}>
                <img src="/sites/holywings/images/icons/icon-instagram-gold.svg" alt="" width={28} height={28} />
              </a>
              <a href="https://wa.me/+628111624898" title="WhatsApp Holywings" aria-label="Chat Holywings on WhatsApp" {...NEW_TAB}>
                <img src="/sites/holywings/images/icons/icon-whatsapp-gold.svg" alt="" width={28} height={28} />
              </a>
              <a href="mailto:info@hwgroup.id" className="footer-mail" aria-label="Email Holywings" {...NEW_TAB}>
                <img src="/sites/holywings/images/icons/icon-mail-gold.svg" alt="" width={28} height={28} />
                <span>info@hwgroup.id</span>
              </a>
            </div>
          </div>

          <div className="footer-col">
            <p className="footer-subtitle serif">Other links</p>
            <div className="footer-links footer-links--two">
              {OTHER_LINKS.map((link) => (
                <a key={link.label} href={link.href} {...NEW_TAB}>
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <p className="footer-subtitle serif">In this issue</p>
            <div className="footer-links">
              {CHAPTERS.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <p className="footer-subtitle serif">Take the app</p>
            <div className="footer-apps">
              <a href={STORE_APP} title="Download on the App Store" {...NEW_TAB}>
                <img src="/sites/holywings/images/icons/app-store.svg" alt="Download on the App Store" width={162} height={46} />
              </a>
              <a href={STORE_PLAY} title="Get it on Google Play" {...NEW_TAB}>
                <img src="/sites/holywings/images/icons/play-store.svg" alt="Get it on Google Play" width={162} height={46} />
              </a>
            </div>
            <p className="footer-version">
              <span className="serif">version</span> 3.2.0 — iOS &amp; Android
            </p>
          </div>
        </div>

        <p className="footer-disclaimer serif">
          A fan-made concept recreation for portfolio and education. Not affiliated with, sponsored by, or endorsed
          by Holywings or HW Group Indonesia. All trademarks, logos, photography, video and copy belong to their
          respective owners.
        </p>
      </div>

      <div className="footer-bottom">
        <div className="shell footer-bottom-inner">
          <p>© 2026 Concept recreation. Original content © HW Group Indonesia.</p>
          <div className="footer-legal">
            <a href={`${OFFICIAL}/terms-and-conditions`} {...NEW_TAB}>
              Terms &amp; Conditions
            </a>
            <a href={`${OFFICIAL}/privacy-policy`} {...NEW_TAB}>
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

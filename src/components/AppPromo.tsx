import { ArrowUpRight } from "lucide-react";
import { NEW_TAB, OFFICIAL, STORE_APP, STORE_PLAY } from "@/lib/data";
import { Reveal } from "./ui";

const BENEFITS = [
  { icon: "/sites/holywings/images/icons/icon-welcome-voucher.svg", label: "Get Welcome Voucher" },
  { icon: "/sites/holywings/images/icons/icon-redeem-point.svg", label: "Redeem Point" },
  { icon: "/sites/holywings/images/icons/icon-membership-benefit.svg", label: "Membership Benefit" },
  { icon: "/sites/holywings/images/icons/icon-easy-reservation.svg", label: "Easy Reservation" },
];

export function AppPromo() {
  return (
    <section className="app section" id="app" aria-labelledby="app-title">
      <div className="shell">
        <div className="app-grid">
          <Reveal className="app-chapter">
            <div className="chapter">
              <span className="chapter-note">
                <i className="serif">Chapter 05</i>
                <span className="chapter-dash" aria-hidden="true" />
                Backstage Pass
              </span>
              <span className="chapter-side serif">The whole house, in one hand</span>
            </div>
          </Reveal>

          <Reveal className="app-head" delay={0.06}>
            <h2 id="app-title" className="app-title">
              Backstage
              <br />
              <span className="serif">pass.</span>
            </h2>
            <p className="app-lede">
              Download the Holywings app now to earn amazing rewards and elevate your HWG experience with features
              you can enjoy at the outlet.
            </p>
          </Reveal>

          <Reveal className="app-info" delay={0.12}>
            <p className="app-benefits-title">
              <span className="serif">Enjoy the benefits</span>
            </p>
            <div className="app-benefits">
              {BENEFITS.map((benefit) => (
                <div className="app-benefit" key={benefit.label} data-testid="app-benefit">
                  <span className="app-benefit-icon">
                    <img src={benefit.icon} alt="" width={28} height={28} />
                  </span>
                  <span className="app-benefit-label">{benefit.label}</span>
                </div>
              ))}
            </div>

            <div className="app-stores">
              <a href={STORE_APP} title="Download on the App Store" aria-label="Download Holywings on the App Store" {...NEW_TAB}>
                <img src="/sites/holywings/images/icons/app-store.svg" alt="Download on the App Store" width={167} height={48} />
              </a>
              <a href={STORE_PLAY} title="Get it on Google Play" aria-label="Get Holywings on Google Play" {...NEW_TAB}>
                <img src="/sites/holywings/images/icons/play-store.svg" alt="Get it on Google Play" width={167} height={48} />
              </a>
            </div>
            <p className="app-version serif">v3.2.0 — free on iOS &amp; Android</p>
          </Reveal>

          <Reveal className="app-visual" delay={0.1}>
            <div className="app-visual-stage">
              <span className="app-visual-glow" aria-hidden="true" />
              <span className="app-visual-orbit" aria-hidden="true" />
              <img
                className="app-phone"
                src="/sites/holywings/images/phone-app.webp"
                alt="Holywings app on a phone — reservations, memberships and rewards"
                width={1376}
                height={1530}
              />
              <span className="app-chip app-chip--a" aria-hidden="true">
                <img src="/sites/holywings/images/icons/icon-membership-benefit.svg" alt="" width={18} height={18} />
                Membership Benefit
              </span>
              <span className="app-chip app-chip--b" aria-hidden="true">
                <img src="/sites/holywings/images/icons/icon-redeem-point.svg" alt="" width={18} height={18} />
                Redeem Point
              </span>
            </div>
          </Reveal>
        </div>

        <div className="app-footnote">
          <a className="text-link" href={OFFICIAL} {...NEW_TAB}>
            More at holywings.com
            <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

import { ArrowUpRight } from "lucide-react";
import { ARTICLES, NEW_TAB, OFFICIAL } from "@/lib/data";
import { Reveal } from "./ui";

export function Dispatch() {
  return (
    <section className="dispatch section" id="news" aria-labelledby="dispatch-title">
      <div className="shell">
        <Reveal>
          <div className="chapter">
            <span className="chapter-note">
              <i className="serif">Chapter 07</i>
              <span className="chapter-dash" aria-hidden="true" />
              The Dispatch
            </span>
            <span className="chapter-side serif">Two stories from the newsroom</span>
          </div>
        </Reveal>

        <div className="dispatch-head">
          <Reveal>
            <h2 id="dispatch-title" className="dispatch-title">
              The Dispatch<span className="gold">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="dispatch-aside">
            <p className="serif">
              Recognition on a global stage, and a new beat taking over a livehouse. Read what the house is talking
              about.
            </p>
            <a className="text-link" href={`${OFFICIAL}/news`} {...NEW_TAB}>
              All stories on holywings.com
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        <div className="dispatch-grid">
          {ARTICLES.map((article, index) => (
            <Reveal key={article.slug} delay={index * 0.08} className={`dispatch-slot${index === 1 ? " dispatch-slot--offset" : ""}`}>
              <a
                className="dispatch-card"
                href={article.href}
                data-testid={`news-card-${article.slug}`}
                aria-label={`${article.title} — read on holywings.com`}
                {...NEW_TAB}
              >
                <span className="dispatch-media">
                  <img src={article.image} alt="" loading="lazy" />
                </span>
                <span className="dispatch-body">
                  <span className="dispatch-date serif">{article.dateLabel}</span>
                  <span className="dispatch-card-title">{article.title}</span>
                  <span className="dispatch-more">
                    Read the story
                    <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

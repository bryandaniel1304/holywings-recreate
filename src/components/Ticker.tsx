const WORDS = ["Livebars", "Nightclubs", "Beach clubs", "Dining rooms", "Sports club", "Stages & artists", "The app"];

function Star() {
  return (
    <svg className="ticker-star" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M12 0c.6 6.3 5.7 11.4 12 12-6.3.6-11.4 5.7-12 12-.6-6.3-5.7-11.4-12-12C6.3 11.4 11.4 6.3 12 0Z" />
    </svg>
  );
}

function Row() {
  return (
    <div className="ticker-row">
      {[0, 1].map((copy) => (
        <div className="ticker-set" key={copy}>
          {WORDS.map((word) => (
            <span className="ticker-item" key={`${copy}-${word}`}>
              <span>{word}</span>
              <Star />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Ticker() {
  return (
    <div className="ticker-wrap" aria-hidden="true">
      <div className="ticker">
        <div className="ticker-track">
          <Row />
          <Row />
        </div>
      </div>
    </div>
  );
}

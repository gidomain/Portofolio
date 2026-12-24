import { marqueeContent } from '../data/portfolio';

export function Marquee() {
  return (
    <div className="marquee marquee--lime">
      <p className="sr-only">{marqueeContent.words.join(', ')}</p>
      <div className="marquee__track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="marquee__group" key={copy}>
            {marqueeContent.words.map((word) => (
              <span className="marquee__item" key={word}>
                <span className="marquee__word">{word}</span>
                <span className="marquee__star">
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
                  </svg>
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

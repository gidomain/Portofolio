import { contactContent } from '../../data/portfolio';

export function ContactSection() {
  return (
    <section className="section section--contact contact" id="contact">
      <div className="container">
        <div className="contact-cta" data-reveal>
          <p className="eyebrow">
            <span className="eyebrow__marker" aria-hidden="true">
              //
            </span>
            {contactContent.eyebrow.replace(/^\/\/\s*/, '')}
          </p>

          <h2 className="contact-headline">
            {contactContent.headline.map((line) => (
              <span
                key={line.text}
                className={`contact-headline__line${
                  line.accent ? ' contact-headline__line--accent' : ''
                }`}
              >
                {line.text}
              </span>
            ))}
          </h2>

          <p className="contact-intro">{contactContent.intro}</p>

          <div className="contact-actions">
            <a
              className="cta-btn cta-btn--primary"
              href={contactContent.primaryCta.href}
            >
              {contactContent.primaryCta.label}
              <span className="cta-btn__icon" aria-hidden="true">
                &#8599;
              </span>
            </a>
            <a
              className="cta-btn cta-btn--ghost"
              href={contactContent.secondaryCta.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {contactContent.secondaryCta.label}
              <span className="cta-btn__icon" aria-hidden="true">
                &#8599;
              </span>
            </a>
          </div>
        </div>

        <div className="contact-info">
          <div className="contact-info__head">
            <h3 className="contact-info__title">{contactContent.infoTitle}</h3>
            <span className="contact-info__count">
              {String(contactContent.cards.length).padStart(2, '0')} Kanal
            </span>
          </div>

          <ul className="contact-grid">
            {contactContent.cards.map((card) => {
              const value = card.href ? (
                <a
                  className="contact-card__value"
                  href={card.href}
                  target={card.external ? '_blank' : undefined}
                  rel={card.external ? 'noopener noreferrer' : undefined}
                >
                  {card.value}
                </a>
              ) : (
                <span className="contact-card__value">{card.value}</span>
              );

              return (
                <li className="contact-card" key={card.label}>
                  <span className="contact-card__icon" aria-hidden="true">
                    <i className={card.icon} />
                  </span>
                  <div className="contact-card__body">
                    <span className="contact-card__label">{card.label}</span>
                    {value}
                    {card.note ? (
                      <span className="contact-card__note">{card.note}</span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

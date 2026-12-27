import { useEffect, useState } from 'react';
import { CONTACT_LINKS } from '../../data/site';
import { dict, formatCount } from '../../i18n';
import { ChannelIcon } from '../icons/ChannelIcon';
import { Eyebrow } from '../SectionHead';

function formatWibClock(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '';
  }
}

export function ContactSection() {
  const contact = dict.contact;
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [clock, setClock] = useState(() => formatWibClock());

  useEffect(() => {
    const tick = (): void => setClock(formatWibClock());
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async (email: string): Promise<void> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      /* clipboard permission unavailable */
    }
  };

  return (
    <section className="section section--contact contact" id="contact">
      <div className="container">
        <div className="contact-layout">
          <div className="contact-cta" data-reveal>
            <Eyebrow>{contact.eyebrow}</Eyebrow>

            <h2 className="contact-headline">
              {contact.headline.map((line) => (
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

            <p className="contact-intro">{contact.intro}</p>

            <div className="contact-actions">
              <a
                className="cta-btn cta-btn--primary"
                href={contact.primaryCta.href}
              >
                {contact.primaryCta.label}
                <span className="cta-btn__icon" aria-hidden="true">
                  ↗
                </span>
              </a>
              <a
                className="cta-btn cta-btn--ghost"
                href={contact.secondaryCta.href}
                target={contact.secondaryCta.external ? '_blank' : undefined}
                rel={
                  contact.secondaryCta.external
                    ? 'noopener noreferrer'
                    : undefined
                }
              >
                {contact.secondaryCta.label}
                <span className="cta-btn__icon" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>
          </div>

          <div className="contact-faq" data-reveal>
            <p className="contact-faq__title">{contact.faqTitle}</p>
            <div className="faq-list">
              {contact.faqs.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    className={`faq-item${isOpen ? ' is-open' : ''}`}
                    key={item.q}
                  >
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${index}`}
                        onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      >
                        <span>{item.q}</span>
                        <span className="faq-plus" aria-hidden="true">
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            focusable="false"
                          >
                            <path d="M12 5v14M5 12h14" />
                          </svg>
                        </span>
                      </button>
                    </h3>
                    <div
                      id={`faq-panel-${index}`}
                      className="faq-panel"
                      role="region"
                      aria-hidden={!isOpen}
                      inert={!isOpen ? true : undefined}
                    >
                      <div className="faq-panel__inner">
                        <p>{item.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="contact-info">
          <div className="contact-info__head">
            <h3 className="contact-info__title">{contact.infoTitle}</h3>
            <span className="contact-info__count">
              {formatCount(contact.countLabel, contact.cards.length)}
            </span>
          </div>

          <ul className="contact-grid">
            {contact.cards.map((card) => {
              const link = CONTACT_LINKS[card.id];
              const value = link.href ? (
                <a
                  className="contact-card__value"
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                >
                  {card.value}
                </a>
              ) : (
                <span className="contact-card__value">{card.value}</span>
              );

              return (
                <li className="contact-card" key={card.id}>
                  <span className="contact-card__icon" aria-hidden="true">
                    <ChannelIcon name={card.id} />
                  </span>
                  <div className="contact-card__body">
                    <span className="contact-card__label">{card.label}</span>
                    {value}
                    {card.id === 'location' && clock ? (
                      <span className="contact-card__clock">
                        <i aria-hidden="true" />
                        {contact.clockLabel}: {clock} WIB
                      </span>
                    ) : null}
                    {card.note ? (
                      <span className="contact-card__note">{card.note}</span>
                    ) : null}
                    {card.id === 'email' ? (
                      <>
                        <button
                          type="button"
                          className={`contact-copy${copied ? ' is-done' : ''}`}
                          onClick={() => void handleCopyEmail(card.value)}
                        >
                          {copied ? contact.copiedEmail : contact.copyEmail}
                        </button>
                        <span className="sr-only" aria-live="polite">
                          {copied ? contact.copiedEmail : ''}
                        </span>
                      </>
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

import { CONTACT_LINKS } from '../../data/site';
import { dict, formatCount } from '../../i18n';
import { ChannelIcon } from '../icons/ChannelIcon';
import { Eyebrow } from '../SectionHead';

export function ContactSection() {
  const contact = dict.contact;

  return (
    <section className="section section--contact contact" id="contact">
      <div className="container">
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
                &#8599;
              </span>
            </a>
            <a
              className="cta-btn cta-btn--ghost"
              href={contact.secondaryCta.href}
              target={contact.secondaryCta.external ? '_blank' : undefined}
              rel={
                contact.secondaryCta.external ? 'noopener noreferrer' : undefined
              }
            >
              {contact.secondaryCta.label}
              <span className="cta-btn__icon" aria-hidden="true">
                &#8599;
              </span>
            </a>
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

import { contactContent } from '../../data/portfolio';

export function ContactSection() {
  return (
    <section className="contact" id="contact">
      <div className="title reveal">
        <h2 className="section-title">{contactContent.title}</h2>
      </div>
      <div className="content">
        <div className="row">
          {contactContent.cards.map((card) => (
            <div className="card reveal" key={card.title}>
              <div className="contact-icon">
                <i className={card.icon} />
              </div>
              <div className="info">
                <h3>{card.title}</h3>
                <span>{card.value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Former nested <section id="contact"> merged here: one id, content kept */}
        <div className="contact-extra">
          <div className="title">
            <h2 data-aos="fade-up">{contactContent.contactListTitle}</h2>
          </div>
          <ul data-aos="fade-up">
            {contactContent.contactList.map((item, index) => (
              <li key={index}>
                <i className={item.icon} />{' '}
                {item.link ? (
                  <a href={item.link.href}>{item.link.label}</a>
                ) : (
                  item.text
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

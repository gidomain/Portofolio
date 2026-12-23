import { servicesContent } from '../../data/portfolio';

export function ServicesSection() {
  return (
    <section className="services" id="services">
      <div className="title">
        <h2
          className="section-title"
          data-aos="fade-up"
          data-aos-duration="1000"
        >
          {servicesContent.title}
        </h2>
        <p
          data-aos="fade-up"
          data-aos-duration="1000"
          data-aos-delay="200"
        >
          {servicesContent.intro}
        </p>
      </div>
      <div className="content">
        {servicesContent.cards.map((card) => (
          <div
            className="card"
            key={card.title}
            data-aos={card.aos}
            data-aos-duration="1000"
            data-aos-delay={card.delay}
          >
            <div className="service-icon">
              <i className={card.icon} />
            </div>
            <div className="info">
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

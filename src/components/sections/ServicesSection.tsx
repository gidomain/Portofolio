import { dict } from '../../i18n';
import { SectionHead } from '../SectionHead';

export function ServicesSection() {
  const services = dict.services;

  return (
    <section className="section services" id="services">
      <div className="container">
        <SectionHead
          eyebrow={services.eyebrow}
          title={services.title}
          lead={services.intro}
        />

        <div className="services-list">
          {services.rows.map((row) => (
            <article className="service-row" key={row.index} data-reveal>
              <span className="service-row__index" aria-hidden="true">
                {row.index}
              </span>
              <h3 className="service-row__title">{row.title}</h3>
              <div className="service-row__body">
                <p className="service-row__desc">{row.description}</p>
                <ul
                  className="service-row__tags"
                  aria-label={services.tagsAria}
                >
                  {row.tags.map((tag) => (
                    <li className="tag" key={tag}>
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

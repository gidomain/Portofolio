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
            <article
              className="service-row"
              key={row.index}
              tabIndex={0}
              data-reveal
            >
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
              <span className="service-row__ico" aria-hidden="true">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  focusable="false"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

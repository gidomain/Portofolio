import { servicesContent } from '../../data/portfolio';

export function ServicesSection() {
  return (
    <section className="section services" id="services">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">
            <span className="eyebrow__marker" aria-hidden="true">
              //
            </span>
            {servicesContent.eyebrow.replace(/^\/\/\s*/, '')}
          </p>
          <h2 className="section-title">{servicesContent.title}</h2>
          <p className="section-lead">{servicesContent.intro}</p>
        </div>

        <div className="services-list">
          {servicesContent.rows.map((row) => (
            <article className="service-row" key={row.index} data-reveal>
              <span className="service-row__index" aria-hidden="true">
                {row.index}
              </span>
              <h3 className="service-row__title">{row.title}</h3>
              <div className="service-row__body">
                <p className="service-row__desc">{row.description}</p>
                <ul className="service-row__tags" aria-label="Deliverables">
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

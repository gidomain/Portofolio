import { asset, workContent } from '../../data/portfolio';

export function WorkSection() {
  return (
    <section className="section work" id="work">
      <div className="container">
        <div className="section-head" data-reveal>
          <p className="eyebrow">
            <span className="eyebrow__marker" aria-hidden="true">
              //
            </span>
            {workContent.eyebrow.replace(/^\/\/\s*/, '')}
          </p>
          <h2 className="section-title">{workContent.title}</h2>
          <p className="section-lead">{workContent.intro}</p>
        </div>

        <div className="work-grid">
          {workContent.cards.map((card) => (
            <article
              key={card.image}
              className={`work-card${
                card.featured ? ' work-card--featured' : ''
              }${card.wide ? ' work-card--wide' : ''}`}
              data-reveal
            >
              <div className="work-card__media">
                <span className="work-card__index">{card.index}</span>
                <img
                  src={asset(card.image)}
                  alt={card.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="work-card__body">
                <div className="work-card__top">
                  <h3 className="work-card__title">{card.title}</h3>
                  <span className="work-card__category">{card.category}</span>
                </div>
                <ul className="work-card__tags" aria-label="Teknologi">
                  {card.stack.map((tag) => (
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

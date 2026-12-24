import { WORK_IMAGES } from '../../data/site';
import { dict } from '../../i18n';
import { asset } from '../../lib/paths';
import { SectionHead } from '../SectionHead';

export function WorkSection() {
  const work = dict.work;

  return (
    <section className="section work" id="work">
      <div className="container">
        <SectionHead
          eyebrow={work.eyebrow}
          title={work.title}
          lead={work.intro}
        />

        <div className="work-grid">
          {work.cards.map((card) => (
            <article
              key={card.id}
              className={`work-card${
                card.featured ? ' work-card--featured' : ''
              }${card.wide ? ' work-card--wide' : ''}`}
              data-reveal
            >
              <div className="work-card__media">
                <span className="work-card__index">{card.index}</span>
                <img
                  src={asset(WORK_IMAGES[card.id])}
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
                <ul className="work-card__tags" aria-label={work.tagsAria}>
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

import { asset, workContent } from '../../data/portfolio';

export function WorkSection() {
  return (
    <section className="work" id="work">
      <div className="title">
        <h2
          className="section-title"
          data-aos="fade-up"
          data-aos-duration="1000"
        >
          {workContent.title}
        </h2>
      </div>
      <div className="content">
        {workContent.cards.map((card) => (
          <div
            className="card"
            key={card.image}
            data-aos={card.aos}
            data-aos-duration="1000"
            data-aos-delay={card.delay}
          >
            <div className="card-img">
              <img src={asset(card.image)} alt={card.alt} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

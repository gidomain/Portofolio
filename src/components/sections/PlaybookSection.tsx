import { useEffect, useRef } from 'react';
import { dict } from '../../i18n';
import { subscribeScroll } from '../../lib/scroll';
import { Eyebrow } from '../SectionHead';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function PlaybookSection() {
  const playbook = dict.playbook;
  const listRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const line = lineRef.current;
    if (!list) return;

    const steps = Array.from(list.querySelectorAll<HTMLElement>('.pstep'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      if (line) line.style.transform = 'scaleY(1)';
      for (const step of steps) step.classList.add('is-on');
      return;
    }

    const update = (): void => {
      const rect = list.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = clamp((vh * 0.62 - rect.top) / Math.max(rect.height, 1), 0, 1);
      if (line) line.style.transform = `scaleY(${progress.toFixed(4)})`;

      const anchorY = vh * 0.58;
      let activeIndex = 0;
      steps.forEach((step, idx) => {
        const sr = step.getBoundingClientRect();
        if (sr.top <= anchorY) activeIndex = idx;
      });
      steps.forEach((step, idx) => {
        step.classList.toggle('is-on', idx <= activeIndex);
        step.classList.toggle('is-current', idx === activeIndex);
      });
    };

    update();
    const unsubscribe = subscribeScroll(update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      unsubscribe();
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <section
      className="section playbook"
      id="playbook"
      aria-labelledby="playbook-title"
    >
      <div className="container playbook-grid">
        <div className="playbook-head" data-reveal>
          <Eyebrow>{playbook.eyebrow}</Eyebrow>
          <h2 id="playbook-title" className="section-title playbook-title">
            {playbook.titleLead}
            <br />
            <span className="is-accent">{playbook.titleAccent}</span>
          </h2>
          <p className="section-lead">{playbook.intro}</p>
          <p className="playbook-sites">{playbook.hospitalTag}</p>
        </div>

        <ol className="playbook-steps" ref={listRef}>
          <span className="playbook-line" aria-hidden="true">
            <i ref={lineRef} />
          </span>
          {playbook.steps.map((step) => (
            <li className="pstep is-on" key={step.n}>
              <span className="pstep__n">{step.n}</span>
              <h3 className="pstep__title">{step.title}</h3>
              <p className="pstep__desc">{step.description}</p>
              <ul className="pstep__tags">
                {step.tags.map((tag) => (
                  <li className="tag" key={tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

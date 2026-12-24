import type { ReactNode } from 'react';

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow">
      <span className="eyebrow__marker" aria-hidden="true">
        //
      </span>
      {children}
    </p>
  );
}

interface SectionHeadProps {
  eyebrow: string;
  title: string;
  lead?: string;
}

export function SectionHead({ eyebrow, title, lead }: SectionHeadProps) {
  return (
    <div className="section-head" data-reveal>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="section-title">{title}</h2>
      {lead ? <p className="section-lead">{lead}</p> : null}
    </div>
  );
}

import type { ReactNode } from 'react';

interface Props {
  id: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}

export function Section({ id, title, intro, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-titel`} className="mt-20 sm:mt-28">
      <h2 id={`${id}-titel`} className="text-xl min-[22rem]:text-2xl sm:text-4xl">
        {title}
      </h2>
      {intro && <div className="mt-3 max-w-2xl leading-relaxed">{intro}</div>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

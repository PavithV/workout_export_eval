const LINKS = [
  ['uebersicht', 'Wochen'],
  ['muskeln', 'Muskeln'],
  ['uebungen', 'Kraft'],
  ['rekorde', 'Rekorde'],
  ['wiederholungen', 'Wdh.'],
  ['rueckblick', 'Rückblick'],
];

export function SectionNav() {
  return (
    <nav aria-label="Analysen" className="sticky top-0 z-10 -mx-4 mt-10 max-sm:overflow-x-auto border-b border-rail bg-floor px-4 sm:-mx-8 sm:px-8">
      <ul className="flex justify-between gap-2 sm:justify-start sm:gap-8">
        {LINKS.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`} className="inline-flex min-h-12 items-center text-sm font-bold hover:underline hover:underline-offset-4 sm:text-base">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

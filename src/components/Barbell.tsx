const PLATES = [
  { width: 30, height: 212, className: 'fill-plate' },
  { width: 30, height: 212, className: 'fill-plate' },
  { width: 26, height: 212, className: 'fill-record' },
  { width: 22, height: 176, className: 'fill-pin' },
  { width: 16, height: 132, className: 'fill-steel' },
];
const COLLAR = 300;
const GAP = 3;

/** Hantel mit Scheiben. `loaded` von 0 bis 1 bestimmt, wie viele Paare aufliegen. */
export function Barbell({ loaded }: { loaded: number }) {
  const count = Math.round(loaded * PLATES.length);
  return (
    <svg viewBox="0 0 1000 220" className="block w-full" aria-hidden="true">
      <rect x={COLLAR} y="103" width={1000 - 2 * COLLAR} height="14" className="fill-rail" />
      <rect x="0" y="97" width={COLLAR} height="26" rx="4" className="fill-rail" />
      <rect x={1000 - COLLAR} y="97" width={COLLAR} height="26" rx="4" className="fill-rail" />
      <rect x={COLLAR - 6} y="80" width="14" height="60" rx="3" className="fill-steel" />
      <rect x="692" y="80" width="14" height="60" rx="3" className="fill-steel" />
      {PLATES.slice(0, count).map(({ width, height, className }, i) => {
        const offset = PLATES.slice(0, i).reduce((sum, plate) => sum + plate.width + GAP, GAP + 6);
        return (
          <g key={i} className={className}>
            <rect x={COLLAR - offset - width} y={110 - height / 2} width={width} height={height} rx="7" />
            <rect x={1000 - COLLAR + offset} y={110 - height / 2} width={width} height={height} rx="7" />
          </g>
        );
      })}
    </svg>
  );
}

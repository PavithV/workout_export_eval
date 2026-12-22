import { SET_RANGE, setLevel, type MuscleSets } from '@/analysis/muscleSets';
import { MUSCLES, type Muscle } from '@/domain/exercises';
import { formatNumber } from '@/domain/numbers';
import { BACK, BODY, FRONT } from './bodyShapes';

/** Nach setLevel(). */
const FILLS = ['fill-rail', 'fill-plate-soft', 'fill-reps-mid', 'fill-plate', 'fill-reps-low'];
const [LOW, HIGH] = SET_RANGE.map((sets) => formatNumber(sets));
const HALF = formatNumber(SET_RANGE[0] / 2);
const LEGEND = ['keine', `unter ${HALF}`, `${HALF} bis unter ${LOW}`, `${LOW} bis ${HIGH}`, `über ${HIGH}`];
const VIEWS = [
  ['Vorne', FRONT],
  ['Hinten', BACK],
] as const;

interface Props {
  muscles: MuscleSets[];
  selected: Muscle;
  onSelect: (muscle: Muscle) => void;
}

function describe({ muscle, perWeek, daysPerWeek, share }: MuscleSets): string {
  if (!perWeek) return `${MUSCLES[muscle]}: kein Satz in diesem Zeitraum`;
  const days = formatNumber(daysPerWeek ?? 0);
  const sets = formatNumber(perWeek);
  return `${MUSCLES[muscle]}: ${sets} ${sets === '1' ? 'Satz' : 'Sätze'} pro Woche an ${days} ${days === '1' ? 'Tag' : 'Tagen'}, ${formatNumber((share ?? 0) * 100, 0)} % aller Sätze`;
}

/** Körper von vorne und hinten, je Muskel nach Sätzen pro Woche gefärbt. Die Werte stehen auch in der Tabelle daneben. */
export function BodyMap({ muscles, selected, onSelect }: Props) {
  const current = muscles.find(({ muscle }) => muscle === selected);
  return (
    <figure className="w-full max-w-sm">
      <figcaption className="font-bold">Sätze pro Woche am Körper</figcaption>
      {/* Tippen ist nur eine Abkürzung für die Auswahl „Verlauf für“, die auch per Tastatur geht. */}
      <div aria-hidden="true" className="mt-4 grid grid-cols-2 gap-4">
        {VIEWS.map(([label, shapes]) => (
          <div key={label}>
            <svg viewBox="18 8 164 422" className="block w-full">
              <ellipse cx="100" cy="32" rx="17" ry="22" className="fill-chalk" />
              {[undefined, 'matrix(-1 0 0 1 200 0)'].map((transform) => (
                <path key={transform ?? 'right'} d={BODY} transform={transform} className="fill-chalk" />
              ))}
              {muscles.map((entry) => {
                const shape = shapes[entry.muscle];
                return (
                  shape && (
                    <g
                      key={entry.muscle}
                      data-muscle={entry.muscle}
                      onClick={() => {
                        onSelect(entry.muscle);
                      }}
                      className={`cursor-pointer ${FILLS[setLevel(entry.perWeek ?? 0)] ?? ''} ${entry.muscle === selected ? 'stroke-pin stroke-3' : 'stroke-transparent stroke-[5]'}`}
                    >
                      <title>{describe(entry)}</title>
                      <path d={shape} />
                      <path d={shape} transform="matrix(-1 0 0 1 200 0)" />
                    </g>
                  )
                );
              })}
            </svg>
            <p className="mt-2 text-center text-sm text-steel">{label}</p>
          </div>
        ))}
      </div>
      <ul aria-hidden="true" className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {LEGEND.map((label, level) => (
          <li key={label} className="flex items-center gap-2">
            <svg viewBox="0 0 14 14" className={`size-3.5 ${FILLS[level] ?? ''}`}>
              <rect width="14" height="14" rx="3" />
            </svg>
            {label}
          </li>
        ))}
      </ul>
      {current && <p className="mt-4 min-h-12">{describe(current)}</p>}
      <p aria-hidden="true" className="mt-1 text-sm text-steel">
        Tippe auf einen Muskel, um seine Werte und weiter unten seinen Verlauf zu sehen.
      </p>
    </figure>
  );
}

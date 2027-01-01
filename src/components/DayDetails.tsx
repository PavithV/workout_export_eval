import { formatDate } from '@/domain/dates';
import { formatNumber } from '@/domain/numbers';
import { countedSets } from '@/domain/sets';
import type { ExerciseBlock, Workout } from '@/domain/types';
import type { WeightUnit } from '@/domain/units';
import { formatFullSet } from './records';

/** Alle Einheiten eines Tages ('YYYY-MM-DD') mit jedem Satz, auch denen, die in keiner Analyse zählen. */
export function DayDetails({ day, workouts, unit }: { day: string; workouts: Workout[]; unit: WeightUnit }) {
  return (
    <section aria-labelledby="tag-titel" className="mt-8 bg-chalk px-5 py-5">
      <h3 id="tag-titel" className="text-xl">
        {formatDate(day)}
      </h3>
      {workouts
        .filter(({ start }) => start.startsWith(day))
        .map(({ title, start, durationMin, blocks }, i) => (
          <div key={i} className="mt-4">
            <h4 className="font-bold wrap-anywhere">{title}</h4>
            <p className="text-sm text-steel">
              {start.slice(11)} Uhr{durationMin !== null && `, ${formatNumber(durationMin, 0)} min`}
            </p>
            <div className="mt-4 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {blocks.map((block, position) => (
                <SetTable key={position} block={block} unit={unit} />
              ))}
            </div>
          </div>
        ))}
    </section>
  );
}

function SetTable({ block, unit }: { block: ExerciseBlock; unit: WeightUnit }) {
  const counted = countedSets(block);
  return (
    <table className="w-full table-fixed self-start text-left">
      <caption className="pb-2 text-left font-bold wrap-anywhere">{block.name}</caption>
      <tbody>
        {block.sets.map((set, i) => {
          const number = counted.indexOf(set) + 1;
          const label = set.type === 'warmup' ? 'Warm-up' : number === 0 ? 'Drop-Set' : `Satz ${formatNumber(number)}`;
          return (
            <tr key={i} className="border-t border-rail align-baseline">
              <th scope="row" className="w-24 py-1.5 pr-3 text-sm font-normal text-steel">
                {label}
              </th>
              <td className="py-1.5 text-right">
                {formatFullSet(set, unit)}
                {set.type === 'failure' && <span className="block text-sm text-steel">bis zum Versagen</span>}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

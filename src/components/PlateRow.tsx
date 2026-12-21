/** Eine Hantelstange, auf der jede Scheibe ein Satz ist. Die letzte ist bei halben Sätzen schmaler. */
export function PlateRow({ sets, scale, range }: { sets: number; scale: number; range: [number, number] }) {
  const position = (value: number) => `${String((value / scale) * 100)}%`;
  return (
    <div aria-hidden="true" className="relative h-11">
      <div className="absolute inset-y-0 bg-chalk" style={{ left: position(range[0]), width: position(range[1] - range[0]) }} />
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-rail" />
      <div className="absolute inset-y-1 left-0 flex w-full">
        {Array.from({ length: Math.ceil(sets) }, (_, i) => (
          <div key={i} className="shrink-0 pr-0.5" style={{ width: position(Math.min(1, sets - i)) }}>
            <div className="h-full rounded-[3px] bg-plate" />
          </div>
        ))}
      </div>
    </div>
  );
}

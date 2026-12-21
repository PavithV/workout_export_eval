export function ChartTooltip({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-md bg-ink px-3 py-2 text-sm text-chalk">
      <p className="font-bold">{value}</p>
      <p>{title}</p>
    </div>
  );
}

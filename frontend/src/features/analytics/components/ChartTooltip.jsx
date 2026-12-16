export default function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-white border border-surface-200 rounded-xl px-3.5 py-2.5 shadow-elevated min-w-[150px] pointer-events-none">
      {label !== undefined && label !== null && label !== "" && (
        <p className="text-xs font-semibold text-forest-900 pb-1.5 mb-1.5 border-b border-surface-200">
          {label}
        </p>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const color = entry.color || entry.payload?.color || "#1A4D2E";
          const formatted = valueFormatter
            ? valueFormatter(entry.value, entry.name, entry.payload)
            : Number(entry.value ?? 0).toLocaleString("en-US");

          return (
            <div
              key={`${entry.dataKey || entry.name}-${idx}`}
              className="flex items-center justify-between gap-4 text-xs"
            >
              <span className="inline-flex items-center gap-1.5 text-surface-500 font-medium">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                {entry.name}
              </span>
              <span className="font-semibold text-forest-900 tabular-nums">
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}


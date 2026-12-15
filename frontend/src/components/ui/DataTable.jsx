import Skeleton from "./Skeleton.jsx";

export default function DataTable({
  columns = [],
  rows = [],
  renderCell,
  loading = false,
  emptyMessage = "No records found",
  onRowClick,
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-surface-200 bg-white">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-surface-200 bg-surface-100/70">
            {columns.map((col) => {
              const key = col.key || col;
              const label = col.label || col;
              const isRight = col.align === "right" || col.numeric;
              return (
                <th
                  key={key}
                  scope="col"
                  className={`text-xs font-medium text-surface-500 px-4 py-3 ${
                    isRight ? "text-right" : "text-left"
                  }`}
                >
                  {label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-200">
          {loading ? (
            Array.from({ length: 4 }).map((_, rowIdx) => (
              <tr key={`skeleton-${rowIdx}`}>
                {columns.map((col) => (
                  <td key={col.key || col} className="px-4 py-3.5">
                    <Skeleton className="h-4 w-3/4" variant="text" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(columns.length, 1)}
                className="px-4 py-10 text-center text-sm text-surface-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.id || i}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                className={`bg-white transition-colors duration-150 hover:bg-surface-100 ${
                  onRowClick
                    ? "cursor-pointer focus-visible:outline-none focus-visible:bg-surface-200"
                    : ""
                }`}
              >
                {columns.map((col) => {
                  const key = col.key || col;
                  const isRight = col.align === "right" || col.numeric;
                  return (
                    <td
                      key={key}
                      className={`px-4 py-3.5 text-sm text-forest-900 ${
                        isRight ? "text-right tabular-nums" : "text-left"
                      }`}
                    >
                      {renderCell ? renderCell(key, row) : String(row[key] ?? "")}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

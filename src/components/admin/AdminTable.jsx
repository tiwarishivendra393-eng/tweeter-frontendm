export default function AdminTable({ columns, rows, loading, emptyMessage = "No records found" }) {
  if (loading) {
    return (
      <div className="bg-cream-card rounded-xl border border-linkedin-border p-8 text-center">
        <p className="text-linkedin-muted text-sm">Loading...</p>
      </div>
    );
  }

  if (!rows?.length) {
    return (
      <div className="bg-cream-card rounded-xl border border-linkedin-border p-8 text-center">
        <p className="text-linkedin-muted text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="bg-cream-card rounded-xl border border-linkedin-border shadow-lg shadow-black/20 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-linkedin-border bg-cream-highlight/50">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="text-left px-3 sm:px-4 py-2.5 sm:py-3 font-medium text-linkedin-muted whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-linkedin-border last:border-0 hover:bg-cream-highlight/50"
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-3 sm:px-4 py-2.5 sm:py-3 text-linkedin-text">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
        </table>
      </div>
    </div>
  );
}

const Table = ({ columns, data, emptyLabel = "No records" }) => (
  <div className="overflow-x-auto">
    <table className="min-w-full text-left text-sm">
      <thead className="text-xs uppercase tracking-[0.3em] text-sand-500">
        <tr>
          {columns.map((column) => (
            <th key={column.key} className="px-4 py-3">
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-sand-200">
        {data.length === 0 ? (
          <tr>
            <td className="px-4 py-6 text-sand-500" colSpan={columns.length}>
              {emptyLabel}
            </td>
          </tr>
        ) : (
          data.map((row) => (
            <tr key={row.id} className="text-ink-900">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3">
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default Table;

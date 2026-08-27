import React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

// columns: [{ key, label, sortable }]
// sortBy/order/onSort: current sort state + handler(key)
const DataTable = ({ columns, rows, sortBy, order, onSort, renderRow, emptyMessage = 'No records found.' }) => {
  const SortIcon = ({ colKey }) => {
    if (sortBy !== colKey) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-400" />;
    return order === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-brand-600" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-brand-600" />
    );
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable && onSort && onSort(col.key)}
                className={`px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap ${
                  col.sortable ? 'cursor-pointer select-none hover:text-gray-900' : ''
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {col.sortable && <SortIcon colKey={col.key} />}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => renderRow(row))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;

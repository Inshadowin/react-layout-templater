import React from 'react';

export type TableColumn<T extends object> = {
  title: React.ReactNode;
  key: string;
  dataIndex?: keyof T;
  render?: (value: unknown, record: T) => React.ReactNode;
};

export type TableProps<T extends object> = {
  columns: TableColumn<T>[];
  dataSource: T[];
  rowKey?: keyof T | ((record: T) => string);
};

const Table = <T extends object>({
  columns,
  dataSource,
  rowKey,
}: TableProps<T>) => (
  <div className="overflow-x-auto rounded-panel border border-slate-200 bg-white">
    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
        <tr>
          {columns.map(column => (
            <th key={column.key} className="px-4 py-3 font-semibold">
              {column.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {dataSource.map((record, index) => (
          <tr
            key={
              typeof rowKey === 'function'
                ? rowKey(record)
                : rowKey
                  ? String(record[rowKey])
                  : index
            }
            className="text-slate-700"
          >
            {columns.map(column => {
              const value = column.dataIndex
                ? record[column.dataIndex]
                : undefined;
              return (
                <td key={column.key} className="px-4 py-3">
                  {column.render ? column.render(value, record) : String(value ?? '')}
                </td>
              );
            })}
          </tr>
        ))}
        {dataSource.length === 0 && (
          <tr>
            <td
              colSpan={columns.length}
              className="px-4 py-8 text-center text-slate-500"
            >
              No templates loaded yet.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

export default Table;

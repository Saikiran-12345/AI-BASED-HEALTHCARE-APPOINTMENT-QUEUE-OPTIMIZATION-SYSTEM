import React from 'react';

export interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  style?: React.CSSProperties;
}

interface DataTableProps<T> {
  title?: string;
  data: T[];
  columns: Column<T>[];
  actions?: (item: T) => React.ReactNode;
  emptyMessage?: string;
  headerActions?: React.ReactNode;
}

export function DataTable<T>({
  title,
  data,
  columns,
  actions,
  emptyMessage = 'No records found.',
  headerActions,
}: DataTableProps<T>) {
  return (
    <div className="data-table-container">
      {(title || headerActions) && (
        <div className="table-header">
          {title && <h3>{title}</h3>}
          {headerActions && <div>{headerActions}</div>}
        </div>
      )}
      
      {data.length === 0 ? (
        <div className="empty-state">
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((col, idx) => (
                  <th key={idx} style={col.style}>{col.header}</th>
                ))}
                {actions && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((item, rowIdx) => (
                <tr key={rowIdx}>
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} style={col.style}>
                      {col.accessor(item)}
                    </td>
                  ))}
                  {actions && (
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        {actions(item)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
export default DataTable;

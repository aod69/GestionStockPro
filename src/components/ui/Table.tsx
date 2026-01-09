import React from 'react';

interface Column {
  key: string;
  label: string;
  className?: string;
  render?: (value: any, row: any) => React.ReactNode;
  hideOnMobile?: boolean;
}

interface TableProps {
  columns: Column[];
  data: any[];
  emptyMessage?: string;
  onRowClick?: (row: any) => void;
}

export const Table: React.FC<TableProps> = ({
  columns,
  data,
  emptyMessage = 'Aucune donnée disponible',
  onRowClick
}) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto custom-scrollbar">
      <table className="w-full min-w-full">
        <thead>
          <tr className="border-b border-gray-200">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-3 py-2.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wide ${
                  column.hideOnMobile ? 'hidden sm:table-cell' : ''
                } ${column.className || ''}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              onClick={() => onRowClick?.(row)}
              className={`hover:bg-gray-50 transition-colors ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={`px-3 py-3 text-sm ${
                    column.hideOnMobile ? 'hidden sm:table-cell' : ''
                  } ${column.className || ''}`}
                >
                  {column.render
                    ? column.render(row[column.key], row)
                    : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface MobileCardListProps {
  data: any[];
  renderCard: (item: any, index: number) => React.ReactNode;
  emptyMessage?: string;
}

export const MobileCardList: React.FC<MobileCardListProps> = ({
  data,
  renderCard,
  emptyMessage = 'Aucune donnée disponible'
}) => {
  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((item, index) => renderCard(item, index))}
    </div>
  );
};

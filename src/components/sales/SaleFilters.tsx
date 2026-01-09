import React from 'react';
import { Calendar, X, AlertCircle } from 'lucide-react';

interface SaleFiltersProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  dateFilter: { start: string; end: string };
  onDateFilterChange: (filter: { start: string; end: string }) => void;
  showDateFilter: boolean;
  onToggleDateFilter: () => void;
  filteredCount: number;
}

export const SaleFilters: React.FC<SaleFiltersProps> = ({
  searchTerm,
  onSearchChange,
  dateFilter,
  onDateFilterChange,
  showDateFilter,
  onToggleDateFilter,
  filteredCount,
}) => {
  const hasActiveFilter = dateFilter.start || dateFilter.end;

  const clearDateFilter = () => {
    onDateFilterChange({ start: '', end: '' });
  };

  return (
    <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-200 p-3 sm:p-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <button
          onClick={onToggleDateFilter}
          className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition ${
            hasActiveFilter
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-sm sm:text-base">Filtrer par date</span>
        </button>
      </div>

      {showDateFilter && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
              <input
                type="date"
                value={dateFilter.start}
                onChange={(e) => onDateFilterChange({ ...dateFilter, start: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
              <input
                type="date"
                value={dateFilter.end}
                onChange={(e) => onDateFilterChange({ ...dateFilter, end: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            {hasActiveFilter && (
              <button
                onClick={clearDateFilter}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition text-sm font-medium"
              >
                <X className="w-4 h-4" />
                Réinitialiser
              </button>
            )}
          </div>
          {hasActiveFilter && (
            <div className="mt-3 flex items-center gap-2 text-sm text-blue-600">
              <AlertCircle className="w-4 h-4" />
              <span>
                {filteredCount} vente(s) trouvée(s)
                {dateFilter.start && ` depuis le ${new Date(dateFilter.start).toLocaleDateString('fr-FR')}`}
                {dateFilter.end && ` jusqu'au ${new Date(dateFilter.end).toLocaleDateString('fr-FR')}`}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

'use client';

import { Input, Button } from '@/shared/ui';
import { useShiftTableStore, useDebouncedSearch } from '@/features/shift-table/model/store';
import { SHIFT_STATUS_LABELS } from '@/entities/shift';
import type { ShiftStatus } from '@/entities/shift';

interface ShiftFiltersProps {
  onCreateShift?: () => void;
}

export function ShiftFilters({ onCreateShift }: ShiftFiltersProps) {
  const filters = useShiftTableStore(state => state.filters);
  const setFilter = useShiftTableStore(state => state.setFilter);
  const resetFilters = useShiftTableStore(state => state.resetFilters);
  const selectedShifts = useShiftTableStore(state => state.selectedShifts);
  
  const debouncedSearch = useDebouncedSearch();

  const handleSearchChange = (value: string) => {
    debouncedSearch(value);
  };

  const handleStatusChange = (status: string) => {
    setFilter('status', status === 'all' ? undefined : status as ShiftStatus);
  };

  const handleSortChange = (sort: string) => {
    const [sortField, order] = sort.split(':');
    setFilter('sort', sortField as 'name' | 'code' | 'createdAt' | 'updatedAt');
    setFilter('order', order as 'asc' | 'desc');
  };

  const hasActiveFilters = Object.keys(filters).some(key => 
    key !== 'page' && key !== 'pageSize' && key !== 'sort' && key !== 'order'
  );

  return (
    <div className="flex flex-col gap-4 p-4 bg-background border rounded-lg">
      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Поиск по названию или коду..."
            defaultValue={filters.q || ''}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full"
          />
        </div>
        
        <div className="flex items-center gap-2">
          {selectedShifts.length > 0 && (
            <span className="text-sm text-muted-foreground">
              Выбрано: {selectedShifts.length}
            </span>
          )}
          
          <Button onClick={onCreateShift}>
            Создать смену
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Статус:</label>
          <select
            value={filters.status || 'all'}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="h-9 px-3 py-1 bg-background border border-input rounded-md text-sm"
          >
            <option value="all">Все</option>
            {Object.entries(SHIFT_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Деятельность:</label>
          <Input
            placeholder="Введите деятельность..."
            value={filters.activity || ''}
            onChange={(e) => setFilter('activity', e.target.value || undefined)}
            className="w-48"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Цех:</label>
          <Input
            placeholder="Введите цех..."
            value={filters.unit || ''}
            onChange={(e) => setFilter('unit', e.target.value || undefined)}
            className="w-48"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Сортировка:</label>
          <select
            value={`${filters.sort}:${filters.order}`}
            onChange={(e) => handleSortChange(e.target.value)}
            className="h-9 px-3 py-1 bg-background border border-input rounded-md text-sm"
          >
            <option value="createdAt:desc">Дата создания (новые)</option>
            <option value="createdAt:asc">Дата создания (старые)</option>
            <option value="name:asc">Название (А-Я)</option>
            <option value="name:desc">Название (Я-А)</option>
            <option value="code:asc">Код (А-Я)</option>
            <option value="code:desc">Код (Я-А)</option>
            <option value="updatedAt:desc">Обновление (новые)</option>
            <option value="updatedAt:asc">Обновление (старые)</option>
          </select>
        </div>

        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
          >
            Сбросить фильтры
          </Button>
        )}
      </div>
    </div>
  );
}
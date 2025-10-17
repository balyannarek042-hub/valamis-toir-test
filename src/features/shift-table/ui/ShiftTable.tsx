'use client';

import { useShifts } from '@/entities/shift';
import { useShiftTableStore } from '../model/store';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Badge,
  Button,
} from '@/shared/ui';
import { formatDate } from '@/shared/lib/utils';
import { SHIFT_STATUS_LABELS } from '@/entities/shift';
import type { Shift } from '@/entities/shift';

interface ShiftTableProps {
  onShiftClick?: (shift: Shift) => void;
  onEditShift?: (shift: Shift) => void;
  onDeleteShift?: (shift: Shift) => void;
}

export function ShiftTable({ onShiftClick, onEditShift, onDeleteShift }: ShiftTableProps) {
  const filters = useShiftTableStore(state => state.filters);
  const selectedShifts = useShiftTableStore(state => state.selectedShifts);
  const selectShift = useShiftTableStore(state => state.selectShift);
  const selectAllShifts = useShiftTableStore(state => state.selectAllShifts);
  
  const { data, isLoading, error } = useShifts(filters);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p className="text-muted-foreground">Загрузка смен...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-destructive mb-2">Ошибка при загрузке данных</p>
          <p className="text-sm text-muted-foreground">{error.message}</p>
        </div>
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-muted-foreground">Смены не найдены</p>
        </div>
      </div>
    );
  }

  const shifts = data.items;
  const shiftIds = shifts.map(shift => shift.id);
  const areAllSelected = shiftIds.every(id => selectedShifts.includes(id));
  const areAnySelected = shiftIds.some(id => selectedShifts.includes(id));

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'secondary';
      case 'closed':
        return 'destructive';
      default:
        return 'default';
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <input
                type="checkbox"
                checked={areAllSelected}
                ref={(input) => {
                  if (input) input.indeterminate = areAnySelected && !areAllSelected;
                }}
                onChange={() => selectAllShifts(shiftIds)}
                className="rounded border-input"
              />
            </TableHead>
            <TableHead>Название</TableHead>
            <TableHead>Код</TableHead>
            <TableHead>Статус</TableHead>
            <TableHead>Деятельность</TableHead>
            <TableHead>Участников</TableHead>
            <TableHead>Создана</TableHead>
            <TableHead className="w-24">Действия</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shifts.map((shift) => (
            <TableRow 
              key={shift.id}
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => onShiftClick?.(shift)}
            >
              <TableCell onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={selectedShifts.includes(shift.id)}
                  onChange={() => selectShift(shift.id)}
                  className="rounded border-input"
                />
              </TableCell>
              <TableCell>
                <div className="font-medium">{shift.name}</div>
                {shift.description && (
                  <div className="text-sm text-muted-foreground line-clamp-1">
                    {shift.description}
                  </div>
                )}
              </TableCell>
              <TableCell>
                <code className="bg-muted px-2 py-1 rounded text-sm">
                  {shift.code}
                </code>
              </TableCell>
              <TableCell>
                <Badge variant={getStatusBadgeVariant(shift.status)}>
                  {SHIFT_STATUS_LABELS[shift.status]}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {shift.activity || '—'}
                </div>
                {shift.unit && (
                  <div className="text-xs text-muted-foreground">
                    {shift.unit}
                  </div>
                )}
              </TableCell>
              <TableCell>
                <span className="text-sm">
                  {shift.members.length}
                </span>
              </TableCell>
              <TableCell>
                <div className="text-sm">
                  {formatDate(shift.createdAt)}
                </div>
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEditShift?.(shift)}
                    className="h-8 px-2"
                  >
                    Изменить
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteShift?.(shift)}
                    className="h-8 px-2 text-destructive hover:text-destructive"
                  >
                    Удалить
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
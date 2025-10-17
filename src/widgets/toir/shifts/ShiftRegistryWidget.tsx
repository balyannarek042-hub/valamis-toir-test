'use client';

import { useState } from 'react';
import { ShiftTable } from '@/features/shift-table/ui/ShiftTable';
import { ShiftFilters } from '@/features/shift-filters/ui/ShiftFilters';
import { ShiftForm } from '@/features/shift-form/ui/ShiftForm';
import { useShiftFormStore } from '@/features/shift-form/model/store';
import { useShiftTableStore } from '@/features/shift-table/model/store';
import { useDeleteShift } from '@/entities/shift';
import { Button } from '@/shared/ui';
import type { Shift } from '@/entities/shift';

export function ShiftRegistryWidget() {
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [shiftToDelete, setShiftToDelete] = useState<Shift | null>(null);

  const { openCreateForm, openEditForm, closeForm } = useShiftFormStore();
  const clearSelection = useShiftTableStore(state => state.clearSelection);

  const deleteShiftMutation = useDeleteShift({
    onSuccess: () => {
      setShowDeleteConfirm(false);
      setShiftToDelete(null);
      clearSelection();
    },
  });

  const handleCreateShift = () => {
    openCreateForm();
    setShowForm(true);
  };

  const handleEditShift = (shift: Shift) => {
    openEditForm(shift);
    setShowForm(true);
  };

  const handleShiftClick = (shift: Shift) => {
    console.log(shift);
  };

  const handleDeleteShift = (shift: Shift) => {
    setShiftToDelete(shift);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (shiftToDelete) {
      await deleteShiftMutation.mutateAsync(shiftToDelete.id);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    closeForm();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    closeForm();
  };

  if (showForm) {
    return (
      <div className="container mx-auto py-6">
        <ShiftForm
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Справочник смен</h1>
          <p className="text-muted-foreground">
            Управление организационными сменами ТОиР
          </p>
        </div>
      </div>

      <ShiftFilters onCreateShift={handleCreateShift} />

      <ShiftTable
        onShiftClick={handleShiftClick}
        onEditShift={handleEditShift}
        onDeleteShift={handleDeleteShift}
      />

      {showDeleteConfirm && shiftToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-background p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Подтверждение удаления</h3>
            <p className="text-muted-foreground mb-6">
              Вы действительно хотите удалить смену &ldquo;{shiftToDelete.name}&rdquo; ({shiftToDelete.code})?
              Это действие нельзя отменить.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleteShiftMutation.isPending}
              >
                Отмена
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                disabled={deleteShiftMutation.isPending}
              >
                {deleteShiftMutation.isPending ? 'Удаление...' : 'Удалить'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
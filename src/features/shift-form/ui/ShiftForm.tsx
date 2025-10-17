'use client';

import { useShiftFormStore } from '../model/store';
import { useCreateShift, useUpdateShift } from '@/entities/shift';
import { Input, Button } from '@/shared/ui';
import { CreateShiftDto } from '@/entities/shift';

interface ShiftFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ShiftForm({ onSuccess, onCancel }: ShiftFormProps) {
  const {
    mode,
    editingShift,
    formData,
    errors,
    isSubmitting,
    setFieldValue,
    setErrors,
    clearErrors,
    setSubmitting,
  } = useShiftFormStore();

  const createShiftMutation = useCreateShift({
    onSuccess: () => {
      onSuccess?.();
    },
    onError: (error) => {
      setErrors({ general: error.message });
      setSubmitting(false);
    },
  });

  const updateShiftMutation = useUpdateShift({
    onSuccess: () => {
      onSuccess?.();
    },
    onError: (error) => {
      setErrors({ general: error.message });
      setSubmitting(false);
    },
  });

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Название обязательно';
    }

    if (!formData.code?.trim()) {
      newErrors.code = 'Код обязательно';
    } else if (formData.code.length > 32) {
      newErrors.code = 'Код не должен превышать 32 символа';
    }

    if (formData.description && formData.description.length > 1000) {
      newErrors.description = 'Описание не должно превышать 1000 символов';
    }

    if (formData.notes && formData.notes.length > 2000) {
      newErrors.notes = 'Заметки не должны превышать 2000 символов';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    clearErrors();

    try {
      const submitData: CreateShiftDto = {
        name: formData.name!,
        code: formData.code!,
        activity: formData.activity || undefined,
        unit: formData.unit || undefined,
        description: formData.description || undefined,
        notes: formData.notes || undefined,
        orgNodeId: formData.orgNodeId,
        supervisorId: formData.supervisorId,
        focus: formData.focus || undefined,
      };

      if (mode === 'create') {
        await createShiftMutation.mutateAsync(submitData);
      } else if (editingShift) {
        await updateShiftMutation.mutateAsync({
          id: editingShift.id,
          data: submitData,
        });
      }
    } catch {
    }
  };

  const title = mode === 'create' ? 'Создание смены' : 'Редактирование смены';

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">{title}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Общие сведения</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Название <span className="text-destructive">*</span>
              </label>
              <Input
                value={formData.name || ''}
                onChange={(e) => setFieldValue('name', e.target.value)}
                placeholder="Введите название смены"
                className={errors.name ? 'border-destructive' : ''}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Код <span className="text-destructive">*</span>
              </label>
              <Input
                value={formData.code || ''}
                onChange={(e) => setFieldValue('code', e.target.value)}
                placeholder="Введите код смены"
                maxLength={32}
                className={errors.code ? 'border-destructive' : ''}
              />
              {errors.code && (
                <p className="text-sm text-destructive">{errors.code}</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Принадлежность</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Деятельность
              </label>
              <Input
                value={formData.activity || ''}
                onChange={(e) => setFieldValue('activity', e.target.value)}
                placeholder="Введите деятельность"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Цех/участок
              </label>
              <Input
                value={formData.unit || ''}
                onChange={(e) => setFieldValue('unit', e.target.value)}
                placeholder="Введите цех или участок"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Фокус/направление
            </label>
            <Input
              value={formData.focus || ''}
              onChange={(e) => setFieldValue('focus', e.target.value)}
              placeholder="Введите фокус или направление"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Дополнительная информация</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Описание
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => setFieldValue('description', e.target.value)}
              placeholder="Введите описание смены"
              maxLength={1000}
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {formData.description?.length || 0}/1000 символов
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Заметки
            </label>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => setFieldValue('notes', e.target.value)}
              placeholder="Введите заметки"
              maxLength={2000}
              rows={4}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            />
            {errors.notes && (
              <p className="text-sm text-destructive">{errors.notes}</p>
            )}
            <p className="text-xs text-muted-foreground">
              {formData.notes?.length || 0}/2000 символов
            </p>
          </div>
        </div>

        {errors.general && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
            <p className="text-sm text-destructive">{errors.general}</p>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Отмена
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Сохранение...' : (mode === 'create' ? 'Создать' : 'Сохранить')}
          </Button>
        </div>
      </form>
    </div>
  );
}
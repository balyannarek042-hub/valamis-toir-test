import { create } from 'zustand';
import type { CreateShiftDto, Shift } from '@/entities/shift';

interface ShiftFormState {
  isOpen: boolean;
  mode: 'create' | 'edit';
  editingShift: Shift | null;
  isSubmitting: boolean;
  
  formData: Partial<CreateShiftDto>;
  errors: Record<string, string>;
  
  openCreateForm: () => void;
  openEditForm: (shift: Shift) => void;
  closeForm: () => void;
  setFormData: (data: Partial<CreateShiftDto>) => void;
  setFieldValue: <K extends keyof CreateShiftDto>(field: K, value: CreateShiftDto[K]) => void;
  setErrors: (errors: Record<string, string>) => void;
  clearErrors: () => void;
  setSubmitting: (isSubmitting: boolean) => void;
  resetForm: () => void;
}

const defaultFormData: Partial<CreateShiftDto> = {
  name: '',
  code: '',
  activity: '',
  unit: '',
  description: '',
  notes: '',
};

export const useShiftFormStore = create<ShiftFormState>((set, get) => ({
  isOpen: false,
  mode: 'create',
  editingShift: null,
  isSubmitting: false,
  formData: defaultFormData,
  errors: {},

  openCreateForm: () => {
    set({
      isOpen: true,
      mode: 'create',
      editingShift: null,
      formData: defaultFormData,
      errors: {},
      isSubmitting: false,
    });
  },

  openEditForm: (shift) => {
    set({
      isOpen: true,
      mode: 'edit',
      editingShift: shift,
      formData: {
        name: shift.name,
        code: shift.code,
        activity: shift.activity || '',
        unit: shift.unit || '',
        description: shift.description || '',
        notes: shift.notes || '',
        orgNodeId: shift.orgNodeId,
        supervisorId: shift.supervisorId,
        focus: shift.focus || '',
      },
      errors: {},
      isSubmitting: false,
    });
  },

  closeForm: () => {
    set({
      isOpen: false,
      mode: 'create',
      editingShift: null,
      formData: defaultFormData,
      errors: {},
      isSubmitting: false,
    });
  },

  setFormData: (data) => {
    set({
      formData: { ...get().formData, ...data },
    });
  },

  setFieldValue: (field, value) => {
    set({
      formData: { ...get().formData, [field]: value },
      errors: { ...get().errors, [field]: '' },
    });
  },

  setErrors: (errors) => {
    set({ errors });
  },

  clearErrors: () => {
    set({ errors: {} });
  },

  setSubmitting: (isSubmitting) => {
    set({ isSubmitting });
  },

  resetForm: () => {
    set({
      formData: defaultFormData,
      errors: {},
      isSubmitting: false,
    });
  },
}));
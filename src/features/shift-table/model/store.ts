import { create } from 'zustand';
import { debounce } from '@/shared/lib/utils';
import type { ShiftFilters } from '@/entities/shift';

interface ShiftTableState {
  filters: Partial<ShiftFilters>;
  
  selectedShifts: string[];
  isDeleteModalOpen: boolean;
  shiftToDelete: string | null;
  
  setFilter: <K extends keyof ShiftFilters>(key: K, value: ShiftFilters[K] | undefined) => void;
  setFilters: (filters: Partial<ShiftFilters>) => void;
  resetFilters: () => void;
  
  selectShift: (id: string) => void;
  selectAllShifts: (ids: string[]) => void;
  clearSelection: () => void;
  
  openDeleteModal: (id: string) => void;
  closeDeleteModal: () => void;
}

const defaultFilters: Partial<ShiftFilters> = {
  page: 1,
  pageSize: 20,
  sort: 'createdAt',
  order: 'desc',
};

export const useShiftTableStore = create<ShiftTableState>((set, get) => ({
  filters: defaultFilters,
  selectedShifts: [],
  isDeleteModalOpen: false,
  shiftToDelete: null,

  setFilter: (key, value) => {
    const currentFilters = get().filters;
    const newFilters = { ...currentFilters };
    
    if (value === undefined || value === null || value === '') {
      delete newFilters[key];
    } else {
      newFilters[key] = value;
    }

    if (key !== 'page') {
      newFilters.page = 1;
    }

    set({ filters: newFilters });
  },

  setFilters: (filters) => {
    set({ 
      filters: { 
        ...defaultFilters, 
        ...filters 
      } 
    });
  },

  resetFilters: () => {
    set({ 
      filters: defaultFilters,
      selectedShifts: [],
    });
  },

  selectShift: (id) => {
    const { selectedShifts } = get();
    const newSelection = selectedShifts.includes(id)
      ? selectedShifts.filter(shiftId => shiftId !== id)
      : [...selectedShifts, id];
    
    set({ selectedShifts: newSelection });
  },

  selectAllShifts: (ids) => {
    const { selectedShifts } = get();
    const areAllSelected = ids.every(id => selectedShifts.includes(id));
    
    set({ 
      selectedShifts: areAllSelected 
        ? selectedShifts.filter(id => !ids.includes(id))
        : [...new Set([...selectedShifts, ...ids])]
    });
  },

  clearSelection: () => {
    set({ selectedShifts: [] });
  },

  openDeleteModal: (id) => {
    set({ 
      isDeleteModalOpen: true, 
      shiftToDelete: id 
    });
  },

  closeDeleteModal: () => {
    set({ 
      isDeleteModalOpen: false, 
      shiftToDelete: null 
    });
  },
}));

export const useDebouncedSearch = () => {
  const setFilter = useShiftTableStore(state => state.setFilter);
  
  return debounce((value: string) => {
    setFilter('q', value || undefined);
  }, 300);
};
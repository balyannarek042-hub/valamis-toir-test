import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';
import { shiftApiClient } from '@/shared/api/clients/shift';
import type {
  Shift,
  ShiftListResponse,
  CreateShiftDto,
  UpdateShiftDto,
  ChangeStatusDto,
  AddMemberDto,
  ShiftMember,
  ShiftFilters,
} from './model';

export const shiftKeys = {
  all: ['shifts'] as const,
  lists: () => [...shiftKeys.all, 'list'] as const,
  list: (filters: Partial<ShiftFilters>) => [...shiftKeys.lists(), filters] as const,
  details: () => [...shiftKeys.all, 'detail'] as const,
  detail: (id: string) => [...shiftKeys.details(), id] as const,
};

export function useShifts(
  filters: Partial<ShiftFilters> = {},
  options?: Omit<UseQueryOptions<ShiftListResponse>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: shiftKeys.list(filters),
    queryFn: () => shiftApiClient.getShifts(filters),
    ...options,
  });
}

export function useShift(
  id: string,
  options?: Omit<UseQueryOptions<Shift>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: shiftKeys.detail(id),
    queryFn: () => shiftApiClient.getShift(id),
    enabled: !!id,
    ...options,
  });
}

export function useCreateShift(
  options?: UseMutationOptions<Shift, Error, CreateShiftDto>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateShiftDto) => shiftApiClient.createShift(data),
    onSuccess: (newShift) => {
      queryClient.invalidateQueries({ queryKey: shiftKeys.lists() });
      
      queryClient.setQueryData(
        shiftKeys.detail(newShift.id),
        newShift
      );
    },
    ...options,
  });
}

export function useUpdateShift(
  options?: UseMutationOptions<Shift, Error, { id: string; data: UpdateShiftDto }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => shiftApiClient.updateShift(id, data),
    onSuccess: (updatedShift, { id }) => {
      queryClient.setQueryData(
        shiftKeys.detail(id),
        updatedShift
      );

      queryClient.invalidateQueries({ queryKey: shiftKeys.lists() });
    },
    ...options,
  });
}

export function useDeleteShift(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => shiftApiClient.deleteShift(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: shiftKeys.detail(id) });
      
      queryClient.invalidateQueries({ queryKey: shiftKeys.lists() });
    },
    ...options,
  });
}

export function useChangeShiftStatus(
  options?: UseMutationOptions<Shift, Error, { id: string; data: ChangeStatusDto }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => shiftApiClient.changeStatus(id, data),
    onSuccess: (updatedShift, { id }) => {
      queryClient.setQueryData(
        shiftKeys.detail(id),
        updatedShift
      );
      
      queryClient.invalidateQueries({ queryKey: shiftKeys.lists() });
    },
    ...options,
  });
}

export function useAddShiftMember(
  options?: UseMutationOptions<ShiftMember, Error, { id: string; data: AddMemberDto }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => shiftApiClient.addMember(id, data),
    onSuccess: (newMember, { id }) => {
      queryClient.setQueryData<Shift>(
        shiftKeys.detail(id),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            members: [...old.members, newMember],
          };
        }
      );
      
      queryClient.invalidateQueries({ queryKey: shiftKeys.lists() });
    },
    ...options,
  });
}

export function useRemoveShiftMember(
  options?: UseMutationOptions<void, Error, { id: string; memberId: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, memberId }) => shiftApiClient.removeMember(id, memberId),
    onSuccess: (_, { id, memberId }) => {
      queryClient.setQueryData<Shift>(
        shiftKeys.detail(id),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            members: old.members.filter(member => member.id !== memberId),
          };
        }
      );

      queryClient.invalidateQueries({ queryKey: shiftKeys.lists() });
    },
    ...options,
  });
}
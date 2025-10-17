import { z } from 'zod';

export const ShiftStatus = z.enum(['active', 'inactive', 'closed']);
export type ShiftStatus = z.infer<typeof ShiftStatus>;

export const ShiftId = z.string().uuid();
export type ShiftId = z.infer<typeof ShiftId>;

export const UserId = z.string().uuid();
export type UserId = z.infer<typeof UserId>;

export const OrgNodeId = z.string().uuid();
export type OrgNodeId = z.infer<typeof OrgNodeId>;

export const ShiftMember = z.object({
  id: z.string().uuid(),
  userId: UserId,
  userName: z.string(),
  role: z.string().min(1).max(100),
  addedAt: z.string().datetime(),
});
export type ShiftMember = z.infer<typeof ShiftMember>;

export const ShiftBase = z.object({
  name: z.string().min(1).max(255),
  code: z.string().min(1).max(32),
  activity: z.string().max(255).optional(),
  unit: z.string().max(255).optional(),
  orgNodeId: OrgNodeId.optional(),
  supervisorId: UserId.optional(),
  focus: z.string().max(255).optional(),
  description: z.string().max(1000).optional(),
  notes: z.string().max(2000).optional(),
});
export type ShiftBase = z.infer<typeof ShiftBase>;

export const Shift = ShiftBase.extend({
  id: ShiftId,
  status: ShiftStatus,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  closedAt: z.string().datetime().nullable().optional(),
  validFrom: z.string().datetime().optional(),
  validTo: z.string().datetime().nullable().optional(),
  members: z.array(ShiftMember).default([]),
});
export type Shift = z.infer<typeof Shift>;

export const CreateShiftDto = ShiftBase;
export type CreateShiftDto = z.infer<typeof CreateShiftDto>;

export const UpdateShiftDto = ShiftBase.partial();
export type UpdateShiftDto = z.infer<typeof UpdateShiftDto>;

export const ChangeStatusDto = z.object({
  status: ShiftStatus,
  reason: z.string().max(500).optional(),
});
export type ChangeStatusDto = z.infer<typeof ChangeStatusDto>;

export const AddMemberDto = z.object({
  userId: UserId,
  role: z.string().min(1).max(100),
});
export type AddMemberDto = z.infer<typeof AddMemberDto>;

export const ShiftListResponse = z.object({
  items: z.array(Shift),
  page: z.number().positive(),
  pageSize: z.number().positive(),
  total: z.number().nonnegative(),
  totalPages: z.number().nonnegative(),
});
export type ShiftListResponse = z.infer<typeof ShiftListResponse>;

export const ShiftFilters = z.object({
  q: z.string().optional(),
  status: ShiftStatus.optional(),
  activity: z.string().optional(),
  unit: z.string().optional(),
  orgNodeId: OrgNodeId.optional(),
  supervisorId: UserId.optional(),
  page: z.number().positive().default(1),
  pageSize: z.number().positive().max(100).default(20),
  sort: z.enum(['name', 'code', 'createdAt', 'updatedAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});
export type ShiftFilters = z.infer<typeof ShiftFilters>;

export const SHIFT_STATUSES = {
  ACTIVE: 'active' as const,
  INACTIVE: 'inactive' as const,
  CLOSED: 'closed' as const,
} as const;

export const SHIFT_STATUS_LABELS: Record<ShiftStatus, string> = {
  active: 'Активна',
  inactive: 'Неактивна',
  closed: 'Закрыта',
};

export const ALLOWED_STATUS_TRANSITIONS: Record<ShiftStatus, ShiftStatus[]> = {
  inactive: ['active'],
  active: ['closed'],
  closed: [],
};
import { http, HttpResponse } from 'msw';
import { mockShifts } from './mock-data';
import { generateUUID } from '@/shared/lib/utils';
import type { 
  Shift, 
  ShiftListResponse, 
  CreateShiftDto, 
  UpdateShiftDto,
  ChangeStatusDto,
  AddMemberDto,
  ShiftFilters 
} from '@/entities/shift';

const shifts = [...mockShifts];

export const shiftHandlers = [
  http.get('/api/toir/shifts', ({ request }) => {
    const url = new URL(request.url);
    const params = Object.fromEntries(url.searchParams.entries());
    
    const filters: Partial<ShiftFilters> = {
      q: params.q || undefined,
      status: (params.status as 'active' | 'inactive' | 'closed') || undefined,
      activity: params.activity || undefined,
      unit: params.unit || undefined,
      page: params.page ? parseInt(params.page) : 1,
      pageSize: params.pageSize ? parseInt(params.pageSize) : 20,
      sort: (params.sort as 'name' | 'code' | 'createdAt' | 'updatedAt') || 'createdAt',
      order: (params.order as 'asc' | 'desc') || 'desc',
    };

    let filteredShifts = [...shifts];

    if (filters.q) {
      const query = filters.q.toLowerCase();
      filteredShifts = filteredShifts.filter(shift =>
        shift.name.toLowerCase().includes(query) ||
        shift.code.toLowerCase().includes(query)
      );
    }

    if (filters.status) {
      filteredShifts = filteredShifts.filter(shift => shift.status === filters.status);
    }

    if (filters.activity) {
      filteredShifts = filteredShifts.filter(shift =>
        shift.activity?.toLowerCase().includes(filters.activity!.toLowerCase())
      );
    }

    if (filters.unit) {
      filteredShifts = filteredShifts.filter(shift =>
        shift.unit?.toLowerCase().includes(filters.unit!.toLowerCase())
      );
    }

    filteredShifts.sort((a, b) => {
      const field = filters.sort!;
      let aVal: string | Date, bVal: string | Date;

      switch (field) {
        case 'name':
          aVal = a.name;
          bVal = b.name;
          break;
        case 'code':
          aVal = a.code;
          bVal = b.code;
          break;
        case 'createdAt':
          aVal = new Date(a.createdAt);
          bVal = new Date(b.createdAt);
          break;
        case 'updatedAt':
          aVal = new Date(a.updatedAt);
          bVal = new Date(b.updatedAt);
          break;
        default:
          aVal = a.createdAt;
          bVal = b.createdAt;
      }

      if (aVal < bVal) return filters.order === 'asc' ? -1 : 1;
      if (aVal > bVal) return filters.order === 'asc' ? 1 : -1;
      return 0;
    });

    const total = filteredShifts.length;
    const totalPages = Math.ceil(total / filters.pageSize!);
    const startIndex = (filters.page! - 1) * filters.pageSize!;
    const endIndex = startIndex + filters.pageSize!;
    const items = filteredShifts.slice(startIndex, endIndex);

    const response: ShiftListResponse = {
      items,
      page: filters.page!,
      pageSize: filters.pageSize!,
      total,
      totalPages,
    };

    return HttpResponse.json(response);
  }),

  http.get('/api/toir/shifts/:id', ({ params }) => {
    const { id } = params;
    const shift = shifts.find(s => s.id === id);
    
    if (!shift) {
      return HttpResponse.json(
        { message: 'Смена не найдена', code: 'SHIFT_NOT_FOUND' },
        { status: 404 }
      );
    }

    return HttpResponse.json(shift);
  }),

  http.post('/api/toir/shifts', async ({ request }) => {
    const data = await request.json() as CreateShiftDto;
    
    const existingShift = shifts.find(s => s.code === data.code);
    if (existingShift) {
      return HttpResponse.json(
        { message: 'Смена с таким кодом уже существует', code: 'SHIFT_CODE_EXISTS' },
        { status: 409 }
      );
    }

    const newShift: Shift = {
      id: generateUUID(),
      ...data,
      status: 'inactive',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      closedAt: null,
      members: [],
    };

    shifts.push(newShift);
    
    return HttpResponse.json(newShift, { status: 201 });
  }),

  http.patch('/api/toir/shifts/:id', async ({ params, request }) => {
    const { id } = params;
    const data = await request.json() as UpdateShiftDto;
    
    const shiftIndex = shifts.findIndex(s => s.id === id);
    if (shiftIndex === -1) {
      return HttpResponse.json(
        { message: 'Смена не найдена', code: 'SHIFT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const shift = shifts[shiftIndex];
    
    if (shift.status === 'closed') {
      return HttpResponse.json(
        { message: 'Нельзя изменить закрытую смену', code: 'CANNOT_MODIFY_CLOSED_SHIFT' },
        { status: 422 }
      );
    }

    if (data.code && data.code !== shift.code) {
      const existingShift = shifts.find(s => s.code === data.code && s.id !== id);
      if (existingShift) {
        return HttpResponse.json(
          { message: 'Смена с таким кодом уже существует', code: 'SHIFT_CODE_EXISTS' },
          { status: 409 }
        );
      }
    }

    const updatedShift: Shift = {
      ...shift,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    shifts[shiftIndex] = updatedShift;
    
    return HttpResponse.json(updatedShift);
  }),

  http.delete('/api/toir/shifts/:id', ({ params }) => {
    const { id } = params;
    const shiftIndex = shifts.findIndex(s => s.id === id);
    
    if (shiftIndex === -1) {
      return HttpResponse.json(
        { message: 'Смена не найдена', code: 'SHIFT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const shift = shifts[shiftIndex];
    
    if (shift.members.length > 0) {
      return HttpResponse.json(
        { message: 'Нельзя удалить смену с участниками', code: 'SHIFT_HAS_MEMBERS' },
        { status: 409 }
      );
    }

    shifts.splice(shiftIndex, 1);
    
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('/api/toir/shifts/:id/status', async ({ params, request }) => {
    const { id } = params;
    const data = await request.json() as ChangeStatusDto;
    
    const shiftIndex = shifts.findIndex(s => s.id === id);
    if (shiftIndex === -1) {
      return HttpResponse.json(
        { message: 'Смена не найдена', code: 'SHIFT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const shift = shifts[shiftIndex];
    
    const allowedTransitions: Record<string, string[]> = {
      inactive: ['active'],
      active: ['closed'],
      closed: [],
    };

    if (!allowedTransitions[shift.status]?.includes(data.status)) {
      return HttpResponse.json(
        { message: 'Недопустимый переход статуса', code: 'INVALID_STATUS_TRANSITION' },
        { status: 400 }
      );
    }

    const updatedShift: Shift = {
      ...shift,
      status: data.status,
      updatedAt: new Date().toISOString(),
      closedAt: data.status === 'closed' ? new Date().toISOString() : shift.closedAt,
    };

    shifts[shiftIndex] = updatedShift;
    
    return HttpResponse.json(updatedShift);
  }),

  http.post('/api/toir/shifts/:id/members', async ({ params, request }) => {
    const { id } = params;
    const data = await request.json() as AddMemberDto;
    
    const shiftIndex = shifts.findIndex(s => s.id === id);
    if (shiftIndex === -1) {
      return HttpResponse.json(
        { message: 'Смена не найдена', code: 'SHIFT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const shift = shifts[shiftIndex];
    
    const existingMember = shift.members.find(m => m.userId === data.userId);
    if (existingMember) {
      return HttpResponse.json(
        { message: 'Пользователь уже в смене', code: 'USER_ALREADY_IN_SHIFT' },
        { status: 409 }
      );
    }

    const newMember = {
      id: generateUUID(),
      userId: data.userId,
      userName: `Пользователь ${data.userId.slice(0, 8)}`,
      role: data.role,
      addedAt: new Date().toISOString(),
    };

    const updatedShift: Shift = {
      ...shift,
      members: [...shift.members, newMember],
      updatedAt: new Date().toISOString(),
    };

    shifts[shiftIndex] = updatedShift;
    
    return HttpResponse.json(newMember, { status: 201 });
  }),

  http.delete('/api/toir/shifts/:id/members/:memberId', ({ params }) => {
    const { id, memberId } = params;
    
    const shiftIndex = shifts.findIndex(s => s.id === id);
    if (shiftIndex === -1) {
      return HttpResponse.json(
        { message: 'Смена не найдена', code: 'SHIFT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const shift = shifts[shiftIndex];
    const memberIndex = shift.members.findIndex(m => m.id === memberId);
    
    if (memberIndex === -1) {
      return HttpResponse.json(
        { message: 'Участник не найден', code: 'MEMBER_NOT_FOUND' },
        { status: 404 }
      );
    }

    const updatedShift: Shift = {
      ...shift,
      members: shift.members.filter(m => m.id !== memberId),
      updatedAt: new Date().toISOString(),
    };

    shifts[shiftIndex] = updatedShift;
    
    return new HttpResponse(null, { status: 204 });
  }),
];
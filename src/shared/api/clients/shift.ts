import { apiClient, buildQueryString } from '@/shared/api/client';
import type {
  Shift,
  ShiftListResponse,
  CreateShiftDto,
  UpdateShiftDto,
  ChangeStatusDto,
  AddMemberDto,
  ShiftMember,
  ShiftFilters,
} from '@/entities/shift';

export class ShiftApiClient {
  private basePath = '/toir/shifts';

  async getShifts(filters: Partial<ShiftFilters>): Promise<ShiftListResponse> {
    const queryString = buildQueryString(filters);
    return apiClient.get<ShiftListResponse>(`${this.basePath}${queryString}`);
  }

  async getShift(id: string): Promise<Shift> {
    return apiClient.get<Shift>(`${this.basePath}/${id}`);
  }

  async createShift(data: CreateShiftDto): Promise<Shift> {
    return apiClient.post<Shift>(this.basePath, data);
  }

  async updateShift(id: string, data: UpdateShiftDto): Promise<Shift> {
    return apiClient.patch<Shift>(`${this.basePath}/${id}`, data);
  }

  async deleteShift(id: string): Promise<void> {
    return apiClient.delete<void>(`${this.basePath}/${id}`);
  }

  async changeStatus(id: string, data: ChangeStatusDto): Promise<Shift> {
    return apiClient.post<Shift>(`${this.basePath}/${id}/status`, data);
  }

  async addMember(id: string, data: AddMemberDto): Promise<ShiftMember> {
    return apiClient.post<ShiftMember>(`${this.basePath}/${id}/members`, data);
  }

  async removeMember(id: string, memberId: string): Promise<void> {
    return apiClient.delete<void>(`${this.basePath}/${id}/members/${memberId}`);
  }
}

export const shiftApiClient = new ShiftApiClient();
import { CrudRepository } from '../crud.repository'
import { apiClient } from '@/lib/api'
import { 
  Leave, 
  CreateLeaveData, 
  LeaveStatusUpdate 
} from '@/types'

export class LeavesRepository extends CrudRepository<Leave> {
  constructor() {
    super('leaves')
  }

  async updateLeaveStatus(leaveId: number, data: LeaveStatusUpdate): Promise<Leave> {
    const response = await apiClient.patch<Leave>(`leaves/${leaveId}/status`, data)
    return response.data
  }

  async getStaffLeaves(
    staffId: number, 
    pagination: { page: number; perPage: number }
  ): Promise<{ data: Leave[]; total: number }> {
    const response = await apiClient.get<{
      data: Leave[];
      total: number;
    }>(`leaves`, {
      params: {
        staff_id: staffId,
        page: pagination.page,
        per_page: pagination.perPage,
      }
    })
    return response.data
  }

  async getPendingLeaves(
    options?: { pagination?: { page: number; perPage: number } | null }
  ): Promise<Leave[] | { data: Leave[]; total: number }> {
    const pagination = options?.pagination || null

    if (pagination) {
      const response = await apiClient.get<{
        data: Leave[];
        total: number;
      }>(`leaves`, {
        params: {
          status: 'pending',
          page: pagination.page,
          per_page: pagination.perPage,
        }
      })
      return response.data
    } else {
      const response = await apiClient.get<Leave[]>(`leaves`, {
        params: { status: 'pending' }
      })
      return response.data
    }
  }
}

export const leavesRepository = new LeavesRepository()

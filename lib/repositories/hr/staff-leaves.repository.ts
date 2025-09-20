import { CrudRepository } from '../crud.repository'
import { apiClient } from '@/lib/api'
import { 
  Leave, 
  StaffLeaveBalance,
} from '@/types'

export interface LeaveType {
  id: number
  name: string
  is_paid: boolean
  created_at: string
  updated_at: string
}

export class StaffLeavesRepository extends CrudRepository<Leave> {
  constructor() {
    super('staff-leaves')
  }

  async getLeaveBalance(): Promise<StaffLeaveBalance> {
    const response = await apiClient.get<StaffLeaveBalance>(`staff-leaves/balance`)
    return response.data
  }
}

export const staffLeavesRepository = new StaffLeavesRepository()

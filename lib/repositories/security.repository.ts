import { apiClient } from '@/lib/api'
import { 
  Role, 
  Permission, 
  CreateRoleRequest, 
  UpdateRoleRequest
} from '@/types/security'

export class SecurityRepository {

  // Role Management
  async getRoles() {
    const res = await apiClient.get<Role[]>('roles')
    return res.data
  }

  async createRole(data: CreateRoleRequest) {
    const res = await apiClient.post<Role>('roles', data)
    return res.data
  }

  async updateRole(id: number, data: UpdateRoleRequest) {
    const res = await apiClient.put<Role>(`roles/${id}`, data)
    return res.data
  }

  async deleteRole(id: number) {
    const res = await apiClient.delete<{ message: string }>(`roles/${id}`)
    return res.data
  }

  async getRolePermissions(id: number) {
    const res = await apiClient.get<Permission[]>(`roles/${id}/permissions`)
    return res.data
  }

  // Permission Management
  async getPermissions(params?: {
    search?: string;
    module?: string;
    role?: string;
    group_by_module?: boolean;
  }) {
    const res = await apiClient.get<Permission[]>('permissions', { params })
    return res.data
  }

  async assignPermissionsToRole(roleId: number, permissions: number[]) {
    const res = await apiClient.post<Permission[]>(`roles/${roleId}/permissions`, { permissions })
    return res.data
  }
}

export const securityRepository = new SecurityRepository()

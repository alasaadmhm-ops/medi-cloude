import { CrudRepository } from '../crud.repository'
import { apiClient } from '@/lib/api'
import { 
  Staff, 
  Certificate, 
  CreateCertificateData, 
  LinkUserData 
} from '@/types'
import { FetchOptions } from 'ofetch'

export class StaffRepository extends CrudRepository<Staff> {
  constructor() {
    super('hr/staff')
  }

  public async search(
    query: string,
    params?: {
      pagination?: {
        page: number;
        perPage: number;
      } | null;
      filters?: Record<string, string>;
      sort?: Record<string, string>;
    },
    options?: Omit<FetchOptions, "method" | "query" | "params" | "body">
  ): Promise<{ data: Staff[]; total: number }> {
    const filters = params?.filters || {};
    const sort = params?.sort || {};
    const pagination = this.paginated ? (params?.pagination || { page: 1, perPage: 10 }) : null;

    if (pagination) {
      const response = await apiClient.get<Staff[]>(`${this.baseUrl}`, {
        params: {
          ...filters,
          ...sort,
          search: query,
          page: pagination.page,
          per_page: pagination.perPage,
        },
        ...options,
      });
      
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length
        };
      }

      return response.data as { data: Staff[]; total: number };
    } else {
      // When pagination is disabled, search without pagination parameters
      const response = await apiClient.get<Staff[]>(`${this.baseUrl}`, {
        params: {
          ...filters,
          ...sort,
          search: query,
        },
        ...options,
      });
      
      // Wrap response to match expected format
      if (Array.isArray(response.data)) {
        return {
          data: response.data,
          total: response.data.length
        };
      }
      
      // If response is already in expected format, return as is
      return response.data as { data: Staff[]; total: number };
    }
  }

  async uploadCertificate(staffId: number, data: CreateCertificateData): Promise<Certificate> {
    const response = await apiClient.post<Certificate>(`hr/staff/${staffId}/certificates`, data)
    return response.data
  }

  async linkUser(staffId: number, data: LinkUserData): Promise<void> {
    await apiClient.post(`hr/staff/${staffId}/link-user`, data)
  }

  async unlinkUser(staffId: number): Promise<void> {
    await apiClient.post(`hr/staff/${staffId}/unlink-user`)
  }

  async getStaffSalary(staffId: number): Promise<{ salary: number }> {
    const response = await apiClient.get<{ salary: number }>(`hr/staff/${staffId}/salary`)
    return response.data
  }

  async getStaffById(staffId: number): Promise<Staff> {
    const response = await this.findOne(staffId)
    return response as Staff
  }
}

export const staffRepository = new StaffRepository()

import { apiClient, ApiResponse } from '../api'
import { Visit, VisitApiResponse, UpdateVisitStatusData, AddProcedureData, RemoveProcedureData } from '@/types/visits'

export class VisitsRepository {
  private baseUrl = '/visits'

  async getVisitById(id: string | number): Promise<Visit> {
    try {
      const response = await apiClient.get<Visit>(`${this.baseUrl}/${id}`)
      return response.data
    } catch (error) {
      throw new Error(
        `Failed to fetch visit: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      )
    }
  }

  async updateVisitStatus(id: string | number, data: UpdateVisitStatusData): Promise<Visit> {
    try {
      const response = await apiClient.put<Visit>(`${this.baseUrl}/${id}/status`, data)
      return response.data
    } catch (error) {
      throw new Error(
        `Failed to update visit status: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      )
    }
  }

  async addProcedures(data: AddProcedureData): Promise<any> {
    try {
      const response = await apiClient.post('patient-procedures', data)
      return response.data
    } catch (error) {
      throw new Error(
        `Failed to add procedures: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      )
    }
  }

  async removeProcedure(data: RemoveProcedureData): Promise<any> {
    try {
      const response = await apiClient.delete('patient-procedures', { body: data })
      return response.data
    } catch (error) {
      throw new Error(
        `Failed to remove procedure: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      )
    }
  }

  async updateVisitNotes(id: string | number, notes: string): Promise<Visit> {
    try {
      const response = await apiClient.put<Visit>(`${this.baseUrl}/${id}`, { notes })
      return response.data
    } catch (error) {
      throw new Error(
        `Failed to update visit notes: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      )
    }
  }
}

export const visitsRepository = new VisitsRepository()

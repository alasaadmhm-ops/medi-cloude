import { CreateAppointmentData, AppointmentApiResponse, UpdateAppointmentData } from "@/types/appointments";
import { apiClient, ApiResponse } from "../api";

export class AppointmentsRepository {
  private baseUrl = "/appointments";

  async createAppointment(data: CreateAppointmentData): Promise<AppointmentApiResponse> {
    try {
      const response = await apiClient.post<AppointmentApiResponse>(
        this.baseUrl,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create appointment: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async updateAppointment(id: number, data: Partial<CreateAppointmentData>): Promise<AppointmentApiResponse> {
    try {
      const response = await apiClient.put<AppointmentApiResponse>(
        `${this.baseUrl}/${id}`,
        data
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to update appointment: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async deleteAppointment(id: number): Promise<void> {
    try {
      await apiClient.delete<void>(`${this.baseUrl}/${id}`);
    } catch (error) {
      throw new Error(
        `Failed to delete appointment: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async getAppointment(id: number): Promise<AppointmentApiResponse> {
    try {
      const response = await apiClient.get<AppointmentApiResponse>(`${this.baseUrl}/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch appointment: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async getAppointmentsByDate(date: string): Promise<AppointmentApiResponse[]> {
    try {
      const response = await apiClient.get<{ data: AppointmentApiResponse[]; total: number }>(
        this.baseUrl,
        {
          params: { 
            date,
            per_page: 100
          }
        }
      );
      return response.data.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch appointments: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async updateAppointmentStatus(
    id: number, 
    data: 
      | { status: "scheduled" }
      | { status: "confirmed" }
      | { status: "completed"; paid_amount?: number } 
      | { status: "cancelled"; cancellation_reason: string }
      | { status: "no_answer" }
      | { status: "no_show" }
  ): Promise<AppointmentApiResponse> {
    try {
      const response = await apiClient.patch<{appointment: AppointmentApiResponse}>(
        `${this.baseUrl}/${id}/status`,
        data
      );
      return response.data.appointment;
    } catch (error) {
      throw new Error(
        `Failed to update appointment status: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }
}

export const appointmentsRepository = new AppointmentsRepository();

import { CrudRepository } from "./crud.repository";
import { apiClient } from "@/lib/api";
import {
  TreatmentPlan,
  CreateTreatmentPlanData,
  UpdateTreatmentPlanData,
  AttachDoctorsData,
  AddProcedureToTreatmentPlanData,
  AddSessionData,
  TreatmentPlanProcedure,
  TreatmentPlanSession
} from "@/types";

export class TreatmentPlansRepository extends CrudRepository<TreatmentPlan> {
  constructor() {
    super("treatment-plans");
  }

  async getAllTreatmentPlans(): Promise<TreatmentPlan[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getTreatmentPlanById(id: number): Promise<TreatmentPlan> {
    return this.findOne(id);
  }

  async getTreatmentPlansByPatient(patientId: number): Promise<TreatmentPlan[]> {
    try {
      const response = await apiClient.get<{ data: TreatmentPlan[] }>(
        `/treatment-plans/patient/${patientId}`
      );
      return Array.isArray(response.data) ? response.data : response.data.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch treatment plans for patient: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async createTreatmentPlan(data: CreateTreatmentPlanData): Promise<TreatmentPlan> {
    const payload = data
    payload.procedures = data.procedures?.map((procedure, index) => ({
      ...procedure,
      procedure_name: `Test ${index + 1}`
    }))
    return this.create(payload as any);
  }

  async updateTreatmentPlan(
    id: number,
    data: UpdateTreatmentPlanData
  ): Promise<TreatmentPlan> {
    return this.update(id, data as any);
  }

  async deleteTreatmentPlan(id: number): Promise<void> {
    await this.delete(id);
  }

  async attachDoctors(id: number, data: AttachDoctorsData): Promise<void> {
    const response = await apiClient.post(`/treatment-plans/${id}/doctors`, data);
    if (!response.success) {
      throw new Error("Failed to attach doctors to treatment plan");
    }
  }

  async updateStatus(id: number, status: string): Promise<void> {
    const response = await apiClient.patch(`/treatment-plans/${id}/status`, { status });
    if (!response.success) {
      throw new Error("Failed to update treatment plan status");
    }
  }

  async getCompletionPercentage(id: number): Promise<{ percentage: number }> {
    const response = await apiClient.get<{ percentage: number }>(
      `/treatment-plans/${id}/completion-percentage`
    );
    return response.data;
  }

  async closePlan(id: number): Promise<void> {
    const response = await apiClient.post(`/treatment-plans/${id}/close`);
    if (!response.success) {
      throw new Error("Failed to close treatment plan");
    }
  }

  async addProcedure(data: AddProcedureToTreatmentPlanData): Promise<TreatmentPlanProcedure> {
    const response = await apiClient.post<TreatmentPlanProcedure>("/treatment-plans/procedures", data);
    if (!response.success) {
      throw new Error("Failed to add procedure to treatment plan");
    }
    return response.data;
  }

  async addSession(data: AddSessionData): Promise<TreatmentPlanSession> {
    const response = await apiClient.post<TreatmentPlanSession>("/treatment-plans/sessions", data);
    if (!response.success) {
      throw new Error("Failed to add session to procedure");
    }
    return response.data;
  }

  async linkSessionToVisit(sessionId: number, data: { visit_id: number }): Promise<void> {
    const response = await apiClient.post(
      `/treatment-plans/sessions/${sessionId}/link-visit`,
      data
    );
    if (!response.success) {
      throw new Error("Failed to link session to visit");
    }
  }

  async linkSessionToAppointment(sessionId: number, data: { appointment_id: number }): Promise<void> {
    const response = await apiClient.post(
      `/treatment-plans/sessions/${sessionId}/link-appointment`,
      data
    );
    if (!response.success) {
      throw new Error("Failed to link session to appointment");
    }
  }

  async searchTreatmentPlans(
    query: string,
    options?: { pagination?: { page: number; perPage: number } }
  ): Promise<{ data: TreatmentPlan[]; total: number }> {
    return this.search(query, options);
  }
}

export const treatmentPlansRepository = new TreatmentPlansRepository();

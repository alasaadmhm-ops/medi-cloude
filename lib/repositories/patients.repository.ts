import { CrudRepository } from "./crud.repository";
import { apiClient } from "@/lib/api";
import { Patient, CreatePatientData, CreateFullPatientData, PatientDetailsResponse } from "@/types";

export class PatientsRepository extends CrudRepository<Patient> {
  constructor() {
    super("patients");
  }

  async getAllPatients(): Promise<Patient[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async createSimplePatient(data: CreatePatientData): Promise<Patient> {
    return this.create(data as any);
  }

  async createFullPatient(data: CreateFullPatientData): Promise<Patient> {
    return this.create(data as any);
  }

  async updatePatient(
    id: number,
    data: Partial<CreateFullPatientData>
  ): Promise<Patient> {
    return this.update(id, data as any);
  }

  async getPatientById(id: number): Promise<Patient> {
    return this.findOne(id);
  }

  async deletePatient(id: number): Promise<void> {
    await this.delete(id);
  }

  async searchPatients(
    query: string,
    options?: { pagination?: { page: number; perPage: number } }
  ): Promise<{ data: Patient[]; total: number }> {
    return this.search(query, options);
  }

  async uploadDocument(
    patientId: number,
    file: File,
    documentName: string,
    documentTypeId: string
  ): Promise<void> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("name", documentName.trim());
    formData.append("document_type_id", documentTypeId);
    formData.append("patient_id", patientId.toString());

    const response = await apiClient.post("/backoffice/documents", formData);

    if (!response.success) {
      throw new Error("Failed to upload document");
    }
  }

  async uploadPatientDocument(
    patientId: number,
    file: File,
    documentName: string,
    documentTypeId: string
  ): Promise<void> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("name", documentName.trim());
    formData.append("document_type_id", documentTypeId);

    const response = await apiClient.post(
      `/patients/${patientId}/documents`,
      formData
    );

    if (!response.success) {
      throw new Error("Failed to upload document");
    }
  }

  async getDoctorPatients(): Promise<Patient[]> {
    try {
      const response = await apiClient.get<{ data: Patient[]; total: number }>(
        "/patients"
      );
      return Array.isArray(response.data) ? response.data : response.data.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch doctor patients: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async getPatientDetails(id: number): Promise<PatientDetailsResponse> {
    try {
      const response = await apiClient.get<PatientDetailsResponse>(`/patients/${id}/details`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch patient details: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async generateFileNumber(): Promise<string> {
    try {
      const response = await apiClient.get<{file_number: string}>('/patients/generate-file-number');
      return response.data.file_number;
    } catch (error) {
      throw new Error(
        `Failed to generate file number: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }
}

export const patientsRepository = new PatientsRepository();

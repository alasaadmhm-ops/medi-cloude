import { CrudRepository } from "./crud.repository";
import { apiClient } from "@/lib/api";

export interface Patient {
  id: number;
  file_number: string;
  first_name: string;
  last_name: string;
  birthdate?: string;
  nationality?: string;
  gender?: boolean;
  citizen_number?: string;
  phone_number: string;
  address?: string;
  email?: string;
  social_status?: string;
  profession?: string;
  emergency_full_name?: string;
  emergency_phone_number?: string;
  referral_id?: number;
  notes?: string;
  stress_flag?: boolean;
  insurance_records?: Array<{
    id?: number;
    patient_id?: number;
    insurance_company_id: number;
    expired_date: string;
    percentage: string;
    status: string;
    card_number: string;
    created_at?: string;
    updated_at?: string;
    insurance_company?: {
        id: number;
        name: string;
        email: string;
        phone: string;
        status: string;
        website: string;
        created_at: string;
        updated_at: string;
    };
  }>;
  surgeries?: Array<{
    id: number;
    name: string;
    description: string;
    created_at: string;
    updated_at: string;
    pivot: {
      patient_id: number;
      surgery_id: number;
      from_date: string;
      created_at: string;
      updated_at: string;
    };
  }>;
  medicines?: Array<{
    id: number;
    name: string;
    brand: string;
    description: string;
    strength: string;
    created_at: string;
    updated_at: string;
    pivot: {
      patient_id: number;
      medicine_id: number;
      from_date: string;
      created_at: string;
      updated_at: string;
    };
  }>;
  sensitivities?: Array<{
    id: number;
    name: string;
    description: string;
    sensitivity_type_id: number;
    created_at: string;
    updated_at: string;
    pivot: {
      patient_id: number;
      sensitivity_id: number;
      from_date: string;
      created_at: string;
      updated_at: string;
    };
  }>;
  diseases?: Array<{
    id: number;
    name: string;
    description: string;
    icd_code: string;
    endemic_flag: number;
    created_at: string;
    updated_at: string;
    pivot: {
      patient_id: number;
      disease_id: number;
      from_date: string;
      created_at: string;
      updated_at: string;
    };
  }>;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePatientData {
  file_number: string;
  first_name: string;
  last_name: string;
  phone_number: string;
}

export interface CreateFullPatientData {
  file_number: string;
  first_name: string;
  last_name: string;
  birthdate: string;
  nationality: string;
  gender: boolean;
  citizen_number: string;
  phone_number: string;
  address: string;
  email: string;
  social_status: string;
  profession: string;
  emergency_full_name: string;
  emergency_phone_number: string;
  referral_id?: number;
  notes?: string;
  stress_flag?: boolean;
  insurance_records?: Array<{
    insurance_company_id: number;
    expired_date: string;
    percentage: number;
    status: string;
    card_number: string;
  }>;
  surgeries?: Array<{
    surgery_id: number;
    date: string;
    notes?: string;
  }>;
  medicines?: Array<{
    medicine_id: number;
    dosage: string;
    frequency: string;
    start_date: string;
    end_date?: string;
    notes?: string;
  }>;
  sensitivities?: Array<{
    sensitivity_id: number;
    severity: string;
    notes?: string;
  }>;
  diseases?: Array<{
    disease_id: number;
    diagnosis_date: string;
    status: string;
    notes?: string;
  }>;
}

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
}

export const patientsRepository = new PatientsRepository();

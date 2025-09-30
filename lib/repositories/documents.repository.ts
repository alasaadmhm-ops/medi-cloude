import { apiClient } from "../api";

export interface Document {
  id: number;
  name: string;
  url: string;
  path: string;
  filename: string;
  mime_type: string;
  size: number;
  document_type_id: number;
  patient_id: number;
  created_at: string;
  updated_at: string;
  size_formatted: string;
  file_exists: boolean;
  document_type: {
    id: number;
    name: string;
    notes: string;
    created_at: string;
    updated_at: string;
  };
  patient: {
    id: number;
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
    referral_id: number | null;
    notes: string;
    stress_flag: boolean;
    created_at: string;
    updated_at: string;
  };
}

export interface DocumentsApiResponse {
  current_page: number;
  data: Document[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export class DocumentsRepository {
  private baseUrl = "/documents";

  async getDocumentsByPatientId(
    patientId: number,
    perPage: number = 20,
    page: number = 1
  ): Promise<DocumentsApiResponse> {
    try {
      const response = await apiClient.get<DocumentsApiResponse>(this.baseUrl, {
        params: {
          patient_id: patientId,
          per_page: perPage,
          page,
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch documents: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async getDoctorDocumentsByPatientId(
    patientId: number,
    perPage: number = 20,
    page: number = 1
  ): Promise<DocumentsApiResponse> {
    try {
      const response = await apiClient.get<DocumentsApiResponse>(`doctor${this.baseUrl}`, {
        params: {
          patient_id: patientId,
          per_page: perPage,
          page,
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch documents: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async downloadDocument(patientId: number, documentId: number): Promise<Blob> {
    try {
      const response = await apiClient.get(`/patients/${patientId}/documents/${documentId}/download`, {
        responseType: 'blob'
      });
      return response.data as any;
    } catch (error) {
      throw new Error(
        `Failed to download document: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }
}

export const documentsRepository = new DocumentsRepository();

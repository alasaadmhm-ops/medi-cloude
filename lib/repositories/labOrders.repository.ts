import { Entity, RawData } from "@/types";
import { apiClient } from "../api";

export interface LabOrder extends Entity<{
  id: number;
  order_number: string;
  patient_id: number;
  doctor_id: number;
  lab_id: number;
  lab_item_id: number;
  type: 'prosthetic' | 'implant' | 'orthodontic' | 'lab_service' | 'other';
  status: 'new' | 'in_progress' | 'completed' | 'delivered' | 'cancelled';
  payment_status: 'pending' | 'paid' | 'partial';
  is_lab_paid: boolean;
  cost: number;
  expected_delivery_date?: string;
  actual_delivery_date?: string;
  notes?: string;
  payment_notes?: string;
  created_at: string;
  updated_at: string;
  patient?: {
    id: number;
    first_name: string;
    last_name: string;
    file_number: string;
  };
  doctor?: {
    id: number;
    first_name: string;
    last_name: string;
  };
  lab?: {
    id: number;
    name: string;
  };
  lab_item?: {
    id: number;
    name: string;
    description: string;
    price: number;
  };
  documents?: Array<{
    id: number;
    file_name: string;
    file_path: string;
    notes?: string;
    created_at: string;
  }>;
}> {}

export interface LabOrderFilters {
  patient_id?: number;
  doctor_id?: number;
  lab_id?: number;
  status?: string;
  type?: string;
  payment_status?: string;
  is_lab_paid?: boolean;
}

export interface LabOrderDocument {
  id: number;
  file_name: string;
  file_type: string;
  file_size: number | null;
  formatted_file_size: string;
  notes: string | null;
  is_image: boolean;
  is_pdf: boolean;
  is_3d_file: boolean;
  download_url: string;
  uploaded_by: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

export class LabOrdersRepository {
  private baseUrl = "lab-orders/orders";

  async update(id: number, data: Partial<RawData<LabOrder>>): Promise<LabOrder> {
    const response = await apiClient.put<LabOrder>(`${this.baseUrl}/${id}`, data);
    return response.data;
  }

  async markAsPaid(id: number, data: {
    payment_status: 'paid';
    is_lab_paid: boolean;
    payment_notes?: string;
  }): Promise<LabOrder> {
    const response = await apiClient.post<LabOrder>(`${this.baseUrl}/${id}/mark-paid`, data);
    return response.data;
  }

  async getOverdueOrders(): Promise<LabOrder[]> {
    const response = await apiClient.get<LabOrder[]>(`${this.baseUrl}/overdue/list`);
    return response.data;
  }

  async getOrderLogs(id: number): Promise<any[]> {
    const response = await apiClient.get<any[]>(`${this.baseUrl}/${id}/logs`);
    return response.data;
  }

  async createFromAppointment(appointmentId: number, data: {
    lab_id: number;
    lab_item_id: number;
    type: string;
    cost: number;
    notes?: string;
  }): Promise<LabOrder> {
    const response = await apiClient.post<LabOrder>(`lab-orders/from-appointment/${appointmentId}`, data);
    return response.data;
  }

  // Document management
  async getDocuments(orderId: number): Promise<LabOrderDocument[]> {
    const response = await apiClient.get<LabOrderDocument[]>(`${this.baseUrl}/${orderId}/documents`);
    return response.data;
  }

  async uploadDocument(orderId: number, formData: FormData): Promise<LabOrderDocument> {
    const response = await apiClient.post<LabOrderDocument>(`${this.baseUrl}/${orderId}/documents`, formData);
    return response.data;
  }

  async downloadDocument(orderId: number, documentId: number): Promise<Blob> {
    const response = await apiClient.get<Blob>(`${this.baseUrl}/${orderId}/documents/${documentId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async deleteDocument(orderId: number, documentId: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${orderId}/documents/${documentId}`);
  }
}

export const labOrdersRepository = new LabOrdersRepository();

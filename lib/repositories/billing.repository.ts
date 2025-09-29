import { CrudRepository } from "./crud.repository";
import { apiClient } from "@/lib/api";
import {
  Invoice,
  CreateInvoiceData,
  UpdateInvoiceData,
  Payment,
  CreatePaymentData,
  Installment,
  CreateInstallmentPlanData,
  PayInstallmentData,
  BillingReport,
  PatientBillingSummary
} from "@/types/billing";

export class InvoicesRepository extends CrudRepository<Invoice> {
  constructor() {
    super("billing/invoices");
  }

  async getAllInvoices(params?: {
    patient_id?: number;
    status?: string;
    date_from?: string;
    date_to?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ data: Invoice[]; total: number }> {
    const result = await this.findMany({
      filters: params ? {
        ...(params.patient_id && { patient_id: params.patient_id.toString() }),
        ...(params.status && { status: params.status }),
        ...(params.date_from && { date_from: params.date_from }),
        ...(params.date_to && { date_to: params.date_to }),
      } : {},
      pagination: params?.page && params?.per_page ? {
        page: params.page,
        perPage: params.per_page
      } : undefined
    });
    return Array.isArray(result) ? { data: result, total: result.length } : result;
  }

  async getInvoiceById(id: number): Promise<Invoice> {
    return this.findOne(id);
  }

  async createInvoice(data: CreateInvoiceData): Promise<Invoice> {
    return this.create(data);
  }

  async updateInvoice(id: number, data: UpdateInvoiceData): Promise<Invoice> {
    return this.update(id, data);
  }

  async deleteInvoice(id: number): Promise<void> {
    return this.delete(id);
  }

  async printInvoice(id: number): Promise<Blob> {
    const response = await apiClient.post(`/billing/invoices/${id}/print`, {}, {
      responseType: 'blob'
    });
    return response.data;
  }

  async getInvoiceLogs(id: number): Promise<any[]> {
    const response = await apiClient.get(`/billing/invoices/${id}/logs`);
    return response.data.data || [];
  }
}

export class PaymentsRepository extends CrudRepository<Payment> {
  constructor() {
    super("billing/payments");
  }

  async getAllPayments(params?: {
    patient_id?: number;
    invoice_id?: number;
    payment_method?: string;
    page?: number;
    per_page?: number;
  }): Promise<{ data: Payment[]; total: number }> {
    const result = await this.findMany({
      filters: params ? {
        ...(params.patient_id && { patient_id: params.patient_id.toString() }),
        ...(params.invoice_id && { invoice_id: params.invoice_id.toString() }),
        ...(params.payment_method && { payment_method: params.payment_method }),
      } : {},
      pagination: params?.page && params?.per_page ? {
        page: params.page,
        perPage: params.per_page
      } : undefined
    });
    return Array.isArray(result) ? { data: result, total: result.length } : result;
  }

  async getPaymentById(id: number): Promise<Payment> {
    return this.findOne(id);
  }

  async createPayment(data: CreatePaymentData): Promise<Payment> {
    return this.create(data);
  }

  async revertPayment(id: number): Promise<void> {
    return this.delete(id);
  }

  async getInvoicePaymentSummary(invoiceId: number): Promise<any> {
    const response = await apiClient.get(`/billing/payments/invoice/summary`, {
      params: { invoice_id: invoiceId }
    });
    return response.data.data;
  }

  async getPatientPaymentHistory(patientId: number): Promise<Payment[]> {
    const response = await apiClient.get(`/billing/payments/patient/history`, {
      params: { patient_id: patientId }
    });
    return response.data.data || [];
  }

  async getPaymentLogs(id: number): Promise<any[]> {
    const response = await apiClient.get(`/billing/payments/${id}/logs`);
    return response.data.data || [];
  }
}

export class InstallmentPlansRepository extends CrudRepository<any> {
  constructor() {
    super("billing/installment-plans");
  }

  async createInstallmentPlan(data: CreateInstallmentPlanData): Promise<any> {
    return this.create(data);
  }

  async getInstallmentPlan(id: number): Promise<any> {
    return this.findOne(id);
  }
}

export class InstallmentsRepository extends CrudRepository<Installment> {
  constructor() {
    super("billing/installments");
  }

  async getInstallment(id: number): Promise<Installment> {
    return this.findOne(id);
  }

  async payInstallment(id: number, data: PayInstallmentData): Promise<any> {
    const response = await apiClient.post(`/billing/installments/${id}/pay`, data);
    return response.data.data;
  }

  async getOverdueInstallments(): Promise<Installment[]> {
    const response = await apiClient.get('/billing/installments/overdue');
    return response.data.data || [];
  }

  async rescheduleInstallment(id: number, newDueDate: string): Promise<Installment> {
    const response = await apiClient.put(`/billing/installments/${id}/reschedule`, {
      new_due_date: newDueDate
    });
    return response.data.data;
  }
}

export class BillingReportsRepository {
  async getPatientBillingSummary(patientId: number): Promise<PatientBillingSummary> {
    const response = await apiClient.get(`/billing/reports/patient/${patientId}`);
    return response.data.data;
  }

  async getOutstandingInvoicesReport(params?: {
    clinic_id?: number;
    date_from?: string;
    date_to?: string;
  }): Promise<any> {
    const response = await apiClient.get('/billing/reports/outstanding', {
      params
    });
    return response.data.data;
  }

  async getRevenueReport(params?: {
    date_from?: string;
    date_to?: string;
    clinic_id?: number;
  }): Promise<any> {
    const response = await apiClient.get('/billing/reports/revenue', {
      params
    });
    return response.data.data;
  }

  async getInstallmentReport(): Promise<any> {
    const response = await apiClient.get('/billing/reports/installments');
    return response.data.data;
  }

  async getRecentActivity(limit: number = 50): Promise<any[]> {
    const response = await apiClient.get('/billing/reports/recent-activity', {
      params: { limit }
    });
    return response.data.data || [];
  }

  async getUserActivity(params?: {
    user_id?: number;
    limit?: number;
  }): Promise<any[]> {
    const response = await apiClient.get('/billing/reports/user-activity', {
      params
    });
    return response.data.data || [];
  }
}

export const invoicesRepository = new InvoicesRepository();
export const paymentsRepository = new PaymentsRepository();
export const installmentPlansRepository = new InstallmentPlansRepository();
export const installmentsRepository = new InstallmentsRepository();
export const billingReportsRepository = new BillingReportsRepository();

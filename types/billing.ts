export interface InvoiceDetail {
  id?: number;
  procedure_id?: number;
  description?: string;
  unit_price: number;
  quantity: number;
  discount_amount?: number;
  discount_percentage?: number;
  discount_reason?: string;
  insurance_cover_amount?: number;
}

export interface InstallmentPlan {
  num_installments: number;
  start_date: string;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

export interface Invoice {
  id: number;
  number: string;
  patient_id: number;
  visit_id: number;
  clinic_id: number;
  payment_type: 'direct' | 'installment';
  status: 'open' | 'paid' | 'overdue' | 'cancelled';
  total_amount: number;
  down_payment?: number;
  paid_amount: number;
  remaining_amount: number;
  created_at: string;
  updated_at: string;
  details: InvoiceDetail[];
  installment_plan?: InstallmentPlan;
  patient?: {
    id: number;
    first_name: string;
    last_name: string;
  };
  clinic?: {
    id: number;
    name: string;
  };
  visit?: {
    id: number;
    status: string;
    appointment_id?: number;
    doctor_id: number;
  };
}

export interface CreateInvoiceData {
  patient_id: number;
  visit_id: number;
  clinic_id: number | null;
  payment_type: 'direct' | 'installment';
  payment_method?: 'cash' | 'online' | 'tabby' | 'card';
  down_payment?: number;
  details: Omit<InvoiceDetail, 'id'>[];
  installment_plan?: InstallmentPlan & {
    payment_method?: 'cash' | 'online' | 'tabby' | 'card';
  };
}

export interface UpdateInvoiceData {
  status?: string;
  details?: Omit<InvoiceDetail, 'id'>[];
}

export interface Payment {
  id: number;
  invoice_id: number;
  amount: number;
  payment_method: 'cash' | 'online' | 'tabby' | 'card';
  notes?: string;
  created_at: string;
  created_by: number;
  clinic_id: number;
  invoice?: Invoice;
}

export interface CreatePaymentData {
  invoice_id: number;
  amount: number;
  payment_method: 'cash' | 'online' | 'tabby' | 'card';
  notes?: string;
  clinic_id: number;
}

export interface Installment {
  id: number;
  installment_plan_id: number;
  installment_number: number;
  amount: number;
  due_date: string;
  status: 'pending' | 'paid' | 'overdue';
  paid_amount?: number;
  paid_at?: string;
  created_at: string;
}

export interface CreateInstallmentPlanData {
  invoice_id: number;
  num_installments: number;
  start_date: string;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

export interface PayInstallmentData {
  amount: number;
  payment_method: 'cash' | 'online' | 'tabby' | 'card';
  notes?: string;
}

export interface BillingReport {
  total_invoices: number;
  total_amount: number;
  paid_amount: number;
  outstanding_amount: number;
  overdue_amount: number;
}

export interface PatientBillingSummary {
  patient_id: number;
  total_invoices: number;
  total_amount: number;
  paid_amount: number;
  outstanding_amount: number;
  overdue_amount: number;
  invoices: Invoice[];
}

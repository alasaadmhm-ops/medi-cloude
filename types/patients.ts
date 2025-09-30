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
  email?: string;
}

export interface CreateFullPatientData {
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

export interface PatientAppointmentsSummary {
  total: number;
  completed: number;
  cancelled: number;
  upcoming: number;
}

export interface PatientInvoicesSummary {
  total: number;
  total_amount: number;
  paid_amount: number;
  outstanding_balance: number;
  paid_count: number;
  overdue_count: number;
}

export interface PatientDetailsResponse {
  patient: Patient;
  appointments: {
    data: any[];
    summary: PatientAppointmentsSummary;
  };
  invoices: {
    data: any[];
    summary: PatientInvoicesSummary;
  };
}

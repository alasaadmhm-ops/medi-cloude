export interface Visit {
  id: number
  patient_id: number
  appointment_id: number
  doctor_id: number
  notes: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  created_at: string
  updated_at: string
  patient: VisitPatient
  appointment: VisitAppointment
  doctor: VisitDoctor
  procedures: VisitProcedure[]
}

export interface VisitPatient {
  id: number
  first_name: string
  last_name: string
  email: string
  phone_number: string
  birthdate: string
  gender: number
  citizen_number: string
  stress_flag: boolean
  created_at: string
  updated_at: string
}

export interface VisitAppointment {
  id: number
  patient_id: number
  doctor_id: number
  clinic_id: number
  procedure_id: number
  appointment_date: string
  start_time: string
  end_time: string
  status: 'completed' | 'scheduled' | 'cancelled'
  appointment_type: 'follow_up' | 'initial' | 'emergency'
  reason: string
  notes: string
  diagnosis: string
  treatment_plan: string
  fee: string
  is_paid: boolean
  cancelled_at: string | null
  cancellation_reason: string | null
  created_at: string
  updated_at: string
}

export interface VisitDoctor {
  id: number
  first_name: string
  last_name: string
  email: string
  phone_number: string
  license_number: string
  specialization: string
  address: string
  consultation_fee: string
  status: 'active' | 'inactive'
  notes: string | null
  created_at: string
  updated_at: string
}

export interface VisitProcedure {
  id: number
  name: string
  status: 'active' | 'inactive'
  code: string
  est_cost: string
  est_sessions_num: number
  procedure_type_id: number
  procedure_document_consent: string | null
  created_at: string
  updated_at: string
  pivot: {
    visit_id: number
    procedure_id: number
    patient_id: number
    created_at: string
    updated_at: string
  }
}

export interface VisitApiResponse {
  success: boolean
  data: Visit
  message: string
}

export interface UpdateVisitStatusData {
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  notes?: string
}

export interface AddProcedureData {
  patient_id: number
  visit_id: number
  procedures: Array<{
    procedure_id: number
  }>
}

export interface RemoveProcedureData {
  visit_id: number
  procedure_id: number
  patient_id: number
}

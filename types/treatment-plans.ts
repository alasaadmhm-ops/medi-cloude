export interface TreatmentPlan {
  id: number
  patient_id: number
  main_doctor_id: number
  description: string
  start_date: string
  end_date: string
  status: 'draft' | 'active' | 'completed' | 'cancelled' | 'closed'
  insurance_company?: string
  insurance_policy_number?: string
  created_at: string
  updated_at: string
  
  // Relations
  patient?: {
    id: number
    first_name: string
    last_name: string
    file_number: string
    phone_number: string
  }
  main_doctor?: {
    id: number
    first_name: string
    last_name: string
    specialty?: {
      name: string
    }
  }
  doctors?: TreatmentPlanDoctor[]
  procedures?: TreatmentPlanProcedure[]
  completeness: {
    percentage: number
  }
}

export interface TreatmentPlanDoctor {
  id: number
  treatment_plan_id: number
  doctor_id: number
  role: 'lead' | 'consultant' | 'assistant'
  created_at: string
  updated_at: string
  
  doctor?: {
    id: number
    first_name: string
    last_name: string
    specialty?: {
      name: string
    }
  }
}

export interface TreatmentPlanProcedure {
  id: number
  treatment_plan_id: number
  procedure_name: string
  tooth_site?: string
  required_sessions: number
  estimated_cost: number
  covered_by_insurance: boolean
  requires_insurance_approval: boolean
  insurance_approval_number?: string
  insurance_coverage_percentage?: number
  insurance_covered_amount?: number
  patient_expected_amount?: number
  status: 'not_started' | 'in_progress' | 'completed' | 'cancelled'
  notes?: string
  created_at: string
  updated_at: string
  
  sessions?: TreatmentPlanSession[]
}

export interface TreatmentPlanSession {
  id: number
  treatment_plan_procedure_id: number
  session_number: number
  status: 'planned' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  planned_date?: string
  completed_date?: string
  duration?: number
  notes?: string
  visit_id?: number
  appointment_id?: number
  created_at: string
  updated_at: string
  
  visit?: {
    id: number
    status: string
  }
  appointment?: {
    id: number
    status: string
    appointment_date: string
  }
}

export interface CreateTreatmentPlanData {
  patient_id: number
  main_doctor_id: number
  description: string
  start_date: string
  end_date: string
  status: 'draft' | 'active'
  insurance_company?: string
  insurance_policy_number?: string
  doctors?: Array<{
    doctor_id: number
    role: 'lead' | 'consultant' | 'assistant'
  }>
  procedures?: Array<{
    procedure_id?: number
    procedure_name?: string
    tooth_site?: string
    required_sessions: number
    estimated_cost: number
    covered_by_insurance: boolean
    requires_insurance_approval: boolean
    insurance_approval_number?: string
    insurance_coverage_percentage?: number
    insurance_covered_amount?: number
    patient_expected_amount?: number
    status: 'not_started'
    notes?: string
  }>
}

export interface UpdateTreatmentPlanData {
  description?: string
  start_date?: string
  end_date?: string
  status?: 'draft' | 'active' | 'completed' | 'cancelled' | 'closed'
  insurance_company?: string
  insurance_policy_number?: string
}

export interface AttachDoctorsData {
  doctors: Array<{
    doctor_id: number
    role: 'lead' | 'consultant' | 'assistant'
  }>
}

export interface AddProcedureToTreatmentPlanData {
  treatment_plan_id: number
  procedure_name: string
  tooth_site?: string
  required_sessions: number
  estimated_cost: number
  covered_by_insurance: boolean
  requires_insurance_approval: boolean
  status: 'not_started'
  notes?: string
}

export interface AddSessionData {
  treatment_plan_procedure_id: number
  session_number: number
  status: 'planned' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  planned_date?: string
  duration?: number
  notes?: string
}

export interface LinkSessionData {
  visit_id?: number
  appointment_id?: number
}

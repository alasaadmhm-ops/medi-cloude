export interface TreatmentPlan {
  id: number
  plan_number: string
  patient_id: number
  main_doctor_id: number
  name: string
  start_date: string
  end_date: string
  status?: 'not_started' | 'in_progress' | 'completed'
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
  procedures?: TreatmentPlanProcedure[]
  completeness?: {
    percentage: number
    completed_sessions: number
    total_sessions: number
  }
}

export interface TreatmentPlanProcedure {
  id: number
  treatment_plan_id: number
  procedure_id?: number
  procedure_name: string
  tooth_site?: string
  doctor_id?: number
  required_sessions: number
  completed_sessions_count: number
  is_complete: boolean
  estimated_cost: number
  notes?: string
  created_at: string
  updated_at: string
  
  doctor?: {
    id: number
    name?: string
  }
  sessions?: TreatmentPlanSession[]
}

export interface TreatmentPlanSession {
  id: number
  treatment_plan_procedure_id: number
  session_number: number
  visit_id?: number
  performed_by?: number
  notes?: string
  created_at: string
  updated_at: string
  
  visit?: {
    id: number
    status: string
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

export interface CreateTreatmentPlanData {
  patient_id: number
  main_doctor_id: number
  name: string
  start_date: string
  end_date: string
  insurance_company?: string
  insurance_policy_number?: string
  procedures?: Array<{
    procedure_id?: number
    procedure_name?: string
    tooth_site?: string
    doctor_id?: number
    required_sessions: number
    estimated_cost?: number
    notes?: string
  }>
}

export interface UpdateTreatmentPlanData {
  name?: string
  start_date?: string
  end_date?: string
  insurance_company?: string
  insurance_policy_number?: string
}

export interface AddProcedureToTreatmentPlanData {
  treatment_plan_id: number
  procedure_id?: number
  procedure_name?: string
  tooth_site?: string
  doctor_id?: number
  required_sessions: number
  estimated_cost: number
  notes?: string
}

export interface LinkSessionToVisitData {
  treatment_plan_procedure_id: number
  session_number: number
  visit_id: number
  notes?: string
}

export interface CreateAppointmentData {
  patient_id: number;
  doctor_id: number;
  clinic_id: number;
  appointment_date: string;
  start_time: string;
  end_time: string;
  appointment_type: 'consultation' | 'follow_up' | 'emergency' | 'routine_checkup';
  reason: string;
  notes?: string;
  fee: number;
  procedure_id?: number | null;
}

export interface AppointmentApiResponse {
  id: number;
  patient_id: number;
  doctor_id: number;
  clinic_id: number;
  appointment_date: string;
  start_time: string;
  procedure_id?: number | null;
  end_time: string;
  status: string;
  appointment_type: 'consultation' | 'follow_up' | 'emergency' | 'routine_checkup';
  reason: string;
  notes?: string;
  diagnosis?: string;
  treatment_plan?: string;
  fee: number;
  is_paid: boolean;
  cancelled_at?: string;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
  patient: {
    id: number;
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
    notes: string;
    stress_flag: boolean;
    created_at: string;
    updated_at: string;
  };
  doctor: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    license_number: string;
    specialization: string;
    address: string;
    consultation_fee: string;
    status: string;
    notes: string;
    created_at: string;
    updated_at: string;
  };
  clinic: {
    id: number;
    title: string;
    description: string;
    address: string;
    phone: string;
    created_at: string;
    updated_at: string;
  };
  visit?: {
    id: number
  }
}

export interface UpdateAppointmentData extends Partial<CreateAppointmentData> {
  id: number;
}

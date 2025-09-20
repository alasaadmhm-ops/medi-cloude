import { UserPermission } from "./permissions.enum";

export enum UserRole {
  RECEPTIONIST = 'receptionist',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  VIEWER = 'viewer',
  HR = 'hr'
}

export interface Role {
  name: string;
  display_name: string;
}

export { UserPermission }

export interface Permission {
  name: string;
}

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  createdAt?: string
  updatedAt?: string
  roles?: string[];
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  failed: boolean
  role: string | null;
  roles: Set<UserRole>;
  permissions: Set<UserPermission>;
}

  export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  user: User
  token: string
  expires_in: number
  roles: Role[]
  permissions: Permission[]
}

export interface AuthError {
  message: string
  code?: string
  field?: string
}

export interface Clinic {
  id: number;
  title: string;
  description: string;
  address: string;
  phone: string;
  created_at: string;
  updated_at: string;
  pivot: {
    doctor_id: number;
    clinic_id: number;
  };
}

export interface MedicalSpecialty {
  id: number;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
  pivot: {
    doctor_id: number;
    medical_specialty_id: number;
  };
}

export interface Doctor {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  phone_number: string;
  license_number: string;
  specialization: string;
  address: string;
  consultation_fee: string;
  status: 'active' | 'inactive' | 'on_leave' | 'suspended';
  notes?: string;
  created_at: string;
  updated_at: string;
  clinics: Clinic[];
  medical_specialties: MedicalSpecialty[];
}

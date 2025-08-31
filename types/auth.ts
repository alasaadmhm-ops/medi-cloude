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
  isDoctor: boolean;
}

  export interface LoginCredentials {
  email: string
  password: string
}

export interface Doctor {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  email_verified_at?: string | null;
  phone_number: string;
  license_number: string;
  specialization: string;
  address: string;
  consultation_fee: string;
  status: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface LoginResponse {
  user: User
  token: string
  expires_in: number
}

export interface DoctorLoginResponse {
  doctor: Doctor
  token: string
  token_type: string
  expires_in: number
}

export interface AuthError {
  message: string
  code?: string
  field?: string
}

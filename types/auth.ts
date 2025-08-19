export interface User {
  id: string
  email: string
  name: string
  role?: string
  avatar?: string
  createdAt?: string
  updatedAt?: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  failed: boolean
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  user: User
  token: string
  expires_in: number
}

export interface AuthError {
  message: string
  code?: string
  field?: string
}

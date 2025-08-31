import { LoginCredentials, LoginResponse, DoctorLoginResponse, User, Doctor } from "@/types/auth";
import { apiClient, ApiResponse } from "../api";

function transformDoctorToUser(doctor: Doctor): User {
  return {
    id: doctor.id.toString(),
    email: doctor.email,
    name: `${doctor.first_name} ${doctor.last_name}`,
    avatar: undefined,
    createdAt: doctor.created_at,
    updatedAt: doctor.updated_at,
    roles: ['doctor']
  };
}

export class AuthRepository {
  async login(credentials: { email: string, password: string }): Promise<LoginResponse> {
    try {
      const response = await apiClient.post<LoginResponse>(
        "/auth/login",
        credentials,
        {
          preventLogout: true,
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Login failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async loginDoctor(credentials: { email: string, password: string }): Promise<LoginResponse> {
    try {
      const response = await apiClient.post<DoctorLoginResponse>(
        "/doctor/login",
        credentials,
        {
          preventLogout: true,
        }
      );
      
      const { doctor, token, expires_in } = response.data;
      return {
        user: transformDoctorToUser(doctor),
        token: token,
        expires_in: expires_in
      };
    } catch (error) {
      throw new Error(
        `Doctor login failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      // ignore
    }
  }

  async getCurrentUser(): Promise<LoginResponse["user"] | null> {
    try {
      const res = await apiClient.get<{ user: User }>("/auth/me");
      return res.data.user;
    } catch {
      return null;
    }
  }

  async getCurrentDoctor(): Promise<User | null> {
    try {
      const res = await apiClient.get<Doctor>("/doctor/me");
      return transformDoctorToUser(res.data);
    } catch (error) {
      return null;
    }
  }

  getStoredUser(): LoginResponse["user"] | null {
    return null; // not used anymore
  }

  getStoredToken(): string | null {
    return null; // not used anymore
  }

  isAuthenticated(): boolean {
    return false; // not used anymore
  }
}

export const authRepository = new AuthRepository();

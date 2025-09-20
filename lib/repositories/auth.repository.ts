import { LoginResponse } from "@/types/auth";
import { apiClient } from "../api";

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


  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } catch (error) {
      // ignore
    }
  }

  async getCurrentUser(): Promise<LoginResponse | null> {
    try {
      const res = await apiClient.get<LoginResponse>("/auth/me");
      return res.data;
    } catch {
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

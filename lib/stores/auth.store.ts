import { createStore } from "zustand/vanilla";
import Cookies from "js-cookie";
import { User, AuthState, LoginCredentials } from "@/types/auth";
import { authRepository } from "@/lib/repositories/auth.repository";

export interface AuthStore extends AuthState {
  error: string | null;
  login: (
    credentials: LoginCredentials
  ) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  checkAuthStatus: () => Promise<void>;
}

export type AuthStoreApi = ReturnType<typeof createAuthStore>;

export const defaultAuthState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  failed: false,
};

export const initAuthState = async (initToken?: string): Promise<AuthState> => {
  let token = initToken || Cookies.get("auth_token");
  if (!token) return { ...defaultAuthState };
  const user = await authRepository.getCurrentUser();
  if (user) {
    return {
      user,
      token,
      isAuthenticated: true,
      isLoading: false,
      failed: false,
    };
  }

  Cookies.remove("auth_token");
  return { ...defaultAuthState, failed: true };
};

export const createAuthStore = (initState: AuthState = defaultAuthState) => {
  return createStore<AuthStore>()((set, get) => ({
    ...initState,
    error: null,
    setUser: (user) => set({ user }),
    setToken: (token) => {
      set({ token });
      if (token) {
        Cookies.set("auth_token", token, { expires: 7, sameSite: "Lax" });
      } else {
        Cookies.remove("auth_token");
      }
    },
    login: async (credentials) => {
      set({ isLoading: true, error: null });
      try {
        const { token, user } = await authRepository.login(credentials);
        if (token) {
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          Cookies.set("auth_token", token, { expires: 7, sameSite: "Lax" });
          return { success: true, user };
        } else {
          set({ error: "Login failed", isLoading: false });
          return { success: false, error: "Login failed" };
        }
      } catch (error: any) {
        set({ error: error?.message || "Login failed", isLoading: false });
        return { success: false, error: error?.message || "Login failed" };
      }
    },
    logout: async () => {
      set({ isLoading: true });
      try {
        await authRepository.logout();
        Cookies.remove("auth_token");
      } finally {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
        Cookies.remove("auth_token");
      }
    },
    checkAuthStatus: async () => {
      set({ isLoading: true });
      const token = Cookies.get("auth_token");
      if (!token) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
        return;
      }
      try {
        const user = await authRepository.getCurrentUser();
        if (user) {
          set({ user, token, isAuthenticated: true, isLoading: false });
        } else {
          set({ isAuthenticated: false, isLoading: false });
        }
      } catch {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    },
  }));
};

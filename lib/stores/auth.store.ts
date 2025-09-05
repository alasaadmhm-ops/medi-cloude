import { createStore } from "zustand/vanilla";
import Cookies from "js-cookie";
import { User, AuthState, LoginCredentials } from "@/types/auth";
import { authRepository } from "@/lib/repositories/auth.repository";

export interface AuthStore extends AuthState {
  error: string | null;
  login: (
    credentials: LoginCredentials
  ) => Promise<{ success: boolean; user?: User; error?: string }>;
  doctorLogin: (
    credentials: LoginCredentials
  ) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  checkAuthStatus: () => Promise<void>;
  role: string | null;
  hasRole: (roleName: string) => boolean;
}

export type AuthStoreApi = ReturnType<typeof createAuthStore>;

export const defaultAuthState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  failed: false,
  role: null,
  isDoctor: false,
};

export const initAuthState = async (initToken?: string, isDoctor: boolean = false): Promise<AuthState> => {
  let token = initToken || Cookies.get("auth_token");
  if (!token) return { ...defaultAuthState };
  const user = isDoctor ? await authRepository.getCurrentDoctor() : await authRepository.getCurrentUser();
  if (user) {
    const roleNames = new Set(user.roles || []);
    return {
      user: { ...user, roles: Array.from(roleNames) },
      token,
      isAuthenticated: true,
      isLoading: false,
      failed: false,
      role: null,
      isDoctor: isDoctor,
    };
  }

  Cookies.remove("auth_token");
  return { ...defaultAuthState, failed: true };
};

export const createAuthStore = (initState: AuthState = defaultAuthState) => {
  return createStore<AuthStore>()((set, get) => ({
    ...initState,
    error: null,
    setUser: (user) => set({ user, role: null, isDoctor: false }),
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
        const { token } = await authRepository.login({
          email: credentials.email,
          password: credentials.password,
        });
        if (token) {
          set({
            user: null,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            isDoctor: false
          });
          Cookies.set("auth_token", token, { expires: 7, sameSite: "Lax" });
          const user = await authRepository.getCurrentUser();
          if (user) {
            const roleNames = new Set(user.roles || []);
            set({ user: { ...user, roles: Array.from(roleNames) } });
          }
          return { success: true, user: user || undefined };
        } else {
          set({ error: "Login failed", isLoading: false });
          return { success: false, error: "Login failed" };
        }
      } catch (error: any) {
        set({ error: error?.message || "Login failed", isLoading: false });
        return { success: false, error: error?.message || "Login failed" };
      }
    },
    doctorLogin: async (credentials) => {
      set({ isLoading: true, error: null });
      try {
        const { token } = await authRepository.loginDoctor({
          email: credentials.email,
          password: credentials.password,
        });
        if (token) {
          set({
            user: null,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            isDoctor: true
          });
          Cookies.set("auth_token", token, { expires: 7, sameSite: "Lax" });
          Cookies.set("is_doctor", "true", { expires: 7, sameSite: "Lax" });
          const user = await authRepository.getCurrentDoctor();
          if (user) {
            const roleNames = new Set(user.roles || []);
            set({ user: { ...user, roles: Array.from(roleNames) } });
          }
          return { success: true, user: user || undefined };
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
          role: null,
          isDoctor: false,
        });
        Cookies.remove("auth_token");
      }
    },
    checkAuthStatus: async () => {
      set({ isLoading: true });
      const token = Cookies.get("auth_token");
      const isDoctor = Cookies.get("is_doctor");
      if (!token) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          role: null,
          isDoctor: isDoctor === "true",
        });
        return;
      }
      try {
        const user = await authRepository.getCurrentUser();
        if (user) {
          set({ user, token, isAuthenticated: true, isLoading: false, role: null, isDoctor: false });
        } else {
          set({ isAuthenticated: false, isLoading: false, role: null, isDoctor: false });
        }
      } catch {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          role: null,
          isDoctor: false,
        });
      }
    },
    hasRole: (roleName: string) => {
      const { user } = get();
      return user?.roles?.includes(roleName) || false;
    },
  }));
};

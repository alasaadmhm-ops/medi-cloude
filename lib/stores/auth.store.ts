import { createStore } from "zustand/vanilla";
import Cookies from "js-cookie";
import { User, AuthState, LoginCredentials, UserRole, UserPermission } from "@/types/auth";
import { authRepository } from "@/lib/repositories/auth.repository";

export interface AuthStore extends AuthState {
  error: string | null;
  login: (
    credentials: LoginCredentials
  ) => Promise<{ success: boolean; user?: User; error?: string }>;
  logout: (callLogout?: boolean) => Promise<void>;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  checkAuthStatus: () => Promise<void>;
  role: string | null;
  getRoles: () => UserRole[];
  hasRole: (role?: UserRole) => boolean;
  hasPermission: (permission?: UserPermission) => boolean;
}

export type AuthStoreApi = ReturnType<typeof createAuthStore>;

export const defaultAuthState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  failed: false,
  role: null,
  roles: new Set<UserRole>(),
  permissions: new Set<UserPermission>(),
};

export const initAuthState = async (initToken?: string): Promise<AuthState> => {
  let token = initToken || Cookies.get("auth_token");
  if (!token) return { ...defaultAuthState };
  
  try {
    const response = await authRepository.getCurrentUser();
    if (response && response.user) {
      const roles = new Set<UserRole>(response.roles?.map(role => role.name as unknown as UserRole) || []);
      const permissions = new Set<UserPermission>(response.permissions?.map(permission => permission.name as unknown as UserPermission) || []);
      
      return {
        user: response.user,
        token,
        isAuthenticated: true,
        isLoading: false,
        failed: false,
        role: null,
        roles,
        permissions,
      };
    }
  } catch (error) {
    console.error('Failed to initialize auth state:', error);
  }

  Cookies.remove("auth_token");
  return { ...defaultAuthState, failed: true };
};

export const createAuthStore = (initState: AuthState = defaultAuthState) => {
  return createStore<AuthStore>()((set, get) => ({
    ...initState,
    error: null,
    setUser: (user) => set({ user, role: null, roles: new Set<UserRole>(), permissions: new Set<UserPermission>() }),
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
        const response = await authRepository.login({
          email: credentials.email,
          password: credentials.password,
        });
        if (response.token) {
          const roles = new Set<UserRole>(response.roles?.map(role => role.name as unknown as UserRole) || []);
          const permissions = new Set<UserPermission>(response.permissions?.map(permission => permission.name as unknown as UserPermission) || []);
          console.log(permissions)
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
            roles,
            permissions,
          });
          Cookies.set("auth_token", response.token, { expires: 7, sameSite: "Lax" });
          return { success: true, user: response.user };
        } else {
          set({ error: "Login failed", isLoading: false });
          return { success: false, error: "Login failed" };
        }
      } catch (error: any) {
        set({ error: error?.message || "Login failed", isLoading: false });
        return { success: false, error: error?.message || "Login failed" };
      }
    },
    logout: async (callLogout: boolean = true) => {
      set({ isLoading: true });
      try {
        if (callLogout) {
          await authRepository.logout();
        }
        Cookies.remove("auth_token");
      } finally {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
          role: null,
          roles: new Set<UserRole>(),
          permissions: new Set<UserPermission>(),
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
          role: null,
          roles: new Set<UserRole>(),
          permissions: new Set<UserPermission>(),
        });
        return;
      }
      try {
        const response = await authRepository.getCurrentUser();
        if (response && response.user) {
          const roles = new Set<UserRole>(response.roles?.map(role => role.name as unknown as UserRole) || []);
          const permissions = new Set<UserPermission>(response.permissions?.map(permission => permission.name as unknown as UserPermission) || []);
          
          set({ 
            user: response.user, 
            token, 
            isAuthenticated: true, 
            isLoading: false, 
            role: null, 
            roles,
            permissions,
          });
        } else {
          set({ 
            isAuthenticated: false, 
            isLoading: false, 
            role: null, 
            roles: new Set<UserRole>(),
            permissions: new Set<UserPermission>(),
          });
        }
      } catch {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          role: null,
          roles: new Set<UserRole>(),
          permissions: new Set<UserPermission>(),
        });
      }
    },
    getRoles: () => {
      const { roles } = get();
      return Array.from(roles);
    },
    hasRole: (role?: UserRole) => {
      if (!role) return true;
      const { roles } = get();
      return roles.has(role);
    },
    hasPermission: (permission?: UserPermission) => {
      if (!permission) return true;
      const { permissions } = get();
      if (permission?.startsWith('users.')) {
        console.log(permissions)
      }
      return permissions.has(permission);
    },
  }));
};

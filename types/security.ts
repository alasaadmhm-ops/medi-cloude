export interface Role {
  id: number;
  name: string;
  display_name: string;
  description?: string;
  permissions?: Permission[];
  users_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Permission {
  id: number;
  name: string;
  display_name: string;
  description?: string;
  module?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateRoleRequest {
  name: string;
  display_name: string;
  description?: string;
  permissions?: number[];
}

export interface UpdateRoleRequest {
  display_name?: string;
  description?: string;
  permissions?: number[];
}

export interface CreatePermissionRequest {
  name: string;
  display_name: string;
  description?: string;
  roles?: number[];
}

export interface UpdatePermissionRequest {
  display_name?: string;
  description?: string;
  roles?: number[];
}

export interface RolePermissionsRequest {
  permissions: number[];
}

export interface UserRoleRequest {
  roles: number[];
}

export interface PermissionCheckRequest {
  user_id?: number;
  permission: string;
}

export interface RoleCheckRequest {
  role: string;
}

export interface SecurityDashboard {
  total_users: number;
  total_roles: number;
  total_permissions: number;
  recent_activities: Activity[];
}

export interface Activity {
  id: number;
  user_id: number;
  user_name: string;
  action: string;
  resource: string;
  created_at: string;
}

export interface PermissionModule {
  module: string;
  permissions: Permission[];
}

export interface UserPermissionsSummary {
  user_id: number;
  user_name: string;
  roles: Role[];
  permissions: Permission[];
  modules: PermissionModule[];
}

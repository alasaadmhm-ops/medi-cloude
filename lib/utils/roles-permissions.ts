import { UserRole, UserPermission } from '@/types/auth';

/**
 * Role hierarchy - higher roles inherit permissions from lower roles
 */
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  [UserRole.VIEWER]: 1,
  [UserRole.RECEPTIONIST]: 2,
  [UserRole.NURSE]: 3,
  [UserRole.DOCTOR]: 4,
  [UserRole.ADMIN]: 5,
  [UserRole.SUPER_ADMIN]: 6,
};

/**
 * Default permissions for each role
 */
export const ROLE_PERMISSIONS: Record<UserRole, UserPermission[]> = {
  [UserRole.VIEWER]: [
    UserPermission.READ_PATIENTS,
    UserPermission.READ_APPOINTMENTS,
  ],
  
  [UserRole.RECEPTIONIST]: [
    UserPermission.READ_PATIENTS,
    UserPermission.CREATE_PATIENTS,
    UserPermission.UPDATE_PATIENTS,
    UserPermission.READ_APPOINTMENTS,
    UserPermission.CREATE_APPOINTMENTS,
    UserPermission.UPDATE_APPOINTMENTS,
    UserPermission.MANAGE_APPOINTMENTS,
  ],
  
  [UserRole.NURSE]: [
    UserPermission.READ_PATIENTS,
    UserPermission.UPDATE_PATIENTS,
    UserPermission.READ_APPOINTMENTS,
    UserPermission.UPDATE_APPOINTMENTS,
    UserPermission.READ_MEDICAL_RECORDS,
    UserPermission.UPDATE_MEDICAL_RECORDS,
    UserPermission.ASSIST_DOCTORS,
    UserPermission.UPDATE_VITAL_SIGNS,
  ],
  
  [UserRole.DOCTOR]: [
    UserPermission.READ_PATIENTS,
    UserPermission.CREATE_PATIENTS,
    UserPermission.UPDATE_PATIENTS,
    UserPermission.READ_APPOINTMENTS,
    UserPermission.CREATE_APPOINTMENTS,
    UserPermission.UPDATE_APPOINTMENTS,
    UserPermission.MANAGE_APPOINTMENTS,
    UserPermission.READ_MEDICAL_RECORDS,
    UserPermission.UPDATE_MEDICAL_RECORDS,
    UserPermission.PRESCRIBE_MEDICATION,
    UserPermission.DIAGNOSE_PATIENTS,
  ],
  
  [UserRole.ADMIN]: [
    UserPermission.READ_USERS,
    UserPermission.CREATE_USERS,
    UserPermission.UPDATE_USERS,
    UserPermission.READ_PATIENTS,
    UserPermission.CREATE_PATIENTS,
    UserPermission.UPDATE_PATIENTS,
    UserPermission.DELETE_PATIENTS,
    UserPermission.READ_APPOINTMENTS,
    UserPermission.CREATE_APPOINTMENTS,
    UserPermission.UPDATE_APPOINTMENTS,
    UserPermission.DELETE_APPOINTMENTS,
    UserPermission.MANAGE_APPOINTMENTS,
    UserPermission.READ_MEDICAL_RECORDS,
    UserPermission.UPDATE_MEDICAL_RECORDS,
    UserPermission.VIEW_REPORTS,
    UserPermission.EXPORT_REPORTS,
  ],
  
  [UserRole.SUPER_ADMIN]: [
    // Super admin has all permissions
    ...Object.values(UserPermission),
  ],
};

/**
 * Role display names for UI
 */
export const ROLE_DISPLAY_NAMES: Record<UserRole, string> = {
  [UserRole.VIEWER]: 'Viewer',
  [UserRole.RECEPTIONIST]: 'Receptionist',
  [UserRole.NURSE]: 'Nurse',
  [UserRole.DOCTOR]: 'Doctor',
  [UserRole.ADMIN]: 'Administrator',
  [UserRole.SUPER_ADMIN]: 'Super Administrator',
};

/**
 * Permission display names for UI
 */
export const PERMISSION_DISPLAY_NAMES: Record<UserPermission, string> = {
  // User Management
  [UserPermission.CREATE_USERS]: 'Create Users',
  [UserPermission.READ_USERS]: 'View Users',
  [UserPermission.UPDATE_USERS]: 'Edit Users',
  [UserPermission.DELETE_USERS]: 'Delete Users',
  
  // Patient Management
  [UserPermission.CREATE_PATIENTS]: 'Create Patients',
  [UserPermission.READ_PATIENTS]: 'View Patients',
  [UserPermission.UPDATE_PATIENTS]: 'Edit Patients',
  [UserPermission.DELETE_PATIENTS]: 'Delete Patients',
  
  // Appointment Management
  [UserPermission.CREATE_APPOINTMENTS]: 'Create Appointments',
  [UserPermission.READ_APPOINTMENTS]: 'View Appointments',
  [UserPermission.UPDATE_APPOINTMENTS]: 'Edit Appointments',
  [UserPermission.DELETE_APPOINTMENTS]: 'Delete Appointments',
  [UserPermission.MANAGE_APPOINTMENTS]: 'Manage Appointments',
  
  // Medical Records
  [UserPermission.READ_MEDICAL_RECORDS]: 'View Medical Records',
  [UserPermission.UPDATE_MEDICAL_RECORDS]: 'Edit Medical Records',
  
  // Reports
  [UserPermission.VIEW_REPORTS]: 'View Reports',
  [UserPermission.EXPORT_REPORTS]: 'Export Reports',
  
  // System Administration
  [UserPermission.MANAGE_SYSTEM]: 'Manage System',
  [UserPermission.VIEW_AUDIT_LOGS]: 'View Audit Logs',
  
  // Doctor specific
  [UserPermission.PRESCRIBE_MEDICATION]: 'Prescribe Medication',
  [UserPermission.DIAGNOSE_PATIENTS]: 'Diagnose Patients',
  
  // Nurse specific
  [UserPermission.ASSIST_DOCTORS]: 'Assist Doctors',
  [UserPermission.UPDATE_VITAL_SIGNS]: 'Update Vital Signs',
};

/**
 * Utility functions for role and permission management
 */
export class RolePermissionUtils {
  /**
   * Check if a role has a specific permission
   */
  static roleHasPermission(role: UserRole, permission: UserPermission): boolean {
    return ROLE_PERMISSIONS[role].includes(permission);
  }

  /**
   * Get all permissions for a role
   */
  static getRolePermissions(role: UserRole): UserPermission[] {
    return ROLE_PERMISSIONS[role];
  }

  /**
   * Check if one role is higher than another in the hierarchy
   */
  static isRoleHigher(role1: UserRole, role2: UserRole): boolean {
    return ROLE_HIERARCHY[role1] > ROLE_HIERARCHY[role2];
  }

  /**
   * Get the display name for a role
   */
  static getRoleDisplayName(role: UserRole): string {
    return ROLE_DISPLAY_NAMES[role];
  }

  /**
   * Get the display name for a permission
   */
  static getPermissionDisplayName(permission: UserPermission): string {
    return PERMISSION_DISPLAY_NAMES[permission];
  }

  /**
   * Get all roles as an array
   */
  static getAllRoles(): UserRole[] {
    return Object.values(UserRole);
  }

  /**
   * Get all permissions as an array
   */
  static getAllPermissions(): UserPermission[] {
    return Object.values(UserPermission);
  }

  /**
   * Check if a user has any of the specified roles
   */
  static hasAnyRole(userRoles: string[], targetRoles: UserRole[]): boolean {
    return targetRoles.some(role => userRoles.includes(role));
  }

  /**
   * Check if a user has all of the specified roles
   */
  static hasAllRoles(userRoles: string[], targetRoles: UserRole[]): boolean {
    return targetRoles.every(role => userRoles.includes(role));
  }

  /**
   * Check if a user has any of the specified permissions
   */
  static hasAnyPermission(userPermissions: string[], targetPermissions: UserPermission[]): boolean {
    return targetPermissions.some(permission => userPermissions.includes(permission));
  }

  /**
   * Check if a user has all of the specified permissions
   */
  static hasAllPermissions(userPermissions: string[], targetPermissions: UserPermission[]): boolean {
    return targetPermissions.every(permission => userPermissions.includes(permission));
  }
}

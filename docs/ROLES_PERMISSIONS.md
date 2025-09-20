# Roles and Permissions System

This document explains how to use the role-based access control system in the MediCloud dashboard.

## Overview

The system uses two main enums:
- **UserRole**: Defines user roles (receptionist, admin, super_admin, doctor, nurse, viewer)
- **UserPermission**: Defines specific permissions for actions

## Available Roles

```typescript
enum UserRole {
  RECEPTIONIST = 'receptionist',
  ADMIN = 'admin', 
  SUPER_ADMIN = 'super_admin',
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  VIEWER = 'viewer'
}
```

## Available Permissions

The system includes permissions for:
- User Management (create_users, read_users, update_users, delete_users)
- Patient Management (create_patients, read_patients, update_patients, delete_patients)
- Appointment Management (create_appointments, read_appointments, update_appointments, delete_appointments, manage_appointments)
- Medical Records (read_medical_records, update_medical_records)
- Reports (view_reports, export_reports)
- System Administration (manage_system, view_audit_logs)
- Doctor-specific (prescribe_medication, diagnose_patients)
- Nurse-specific (assist_doctors, update_vital_signs)

## Usage Examples

### Basic Role Checking

```typescript
import { useAuthStore } from '@/providers/AuthProvider';
import { UserRole } from '@/types/auth';

function MyComponent() {
  const hasRole = useAuthStore(state => state.hasRole);
  
  // Check specific role
  const isDoctor = hasRole(UserRole.DOCTOR);
  const isAdmin = hasRole(UserRole.ADMIN);
  
  return (
    <div>
      {isDoctor && <DoctorContent />}
      {isAdmin && <AdminContent />}
    </div>
  );
}
```

### Permission Checking

```typescript
import { useAuthStore } from '@/providers/AuthProvider';
import { UserPermission } from '@/types/auth';

function MyComponent() {
  const hasPermission = useAuthStore(state => state.hasPermission);
  
  // Check specific permissions
  const canCreatePatients = hasPermission(UserPermission.CREATE_PATIENTS);
  const canManageAppointments = hasPermission(UserPermission.MANAGE_APPOINTMENTS);
  
  return (
    <div>
      {canCreatePatients && <CreatePatientButton />}
      {canManageAppointments && <ManageAppointmentsPanel />}
    </div>
  );
}
```

### Using the Custom Hook

```typescript
import { useRolePermissions } from '@/hooks/useRolePermissions';

function MyComponent() {
  const {
    isDoctor,
    isAdmin,
    isMedicalStaff,
    canCreatePatients,
    canManageAppointments,
    hasAnyRole,
    hasAnyPermission
  } = useRolePermissions();
  
  return (
    <div>
      {/* Role-based rendering */}
      {isDoctor() && <DoctorDashboard />}
      {isMedicalStaff() && <MedicalTools />}
      
      {/* Permission-based rendering */}
      {canCreatePatients() && <CreatePatientForm />}
      {canManageAppointments() && <AppointmentManager />}
      
      {/* Multiple role/permission checks */}
      {hasAnyRole([UserRole.DOCTOR, UserRole.NURSE]) && <MedicalContent />}
      {hasAnyPermission([UserPermission.CREATE_PATIENTS, UserPermission.UPDATE_PATIENTS]) && <PatientManagement />}
    </div>
  );
}
```

### Utility Functions

```typescript
import { RolePermissionUtils } from '@/lib/utils/roles-permissions';
import { UserRole, UserPermission } from '@/types/auth';

// Get role display name
const displayName = RolePermissionUtils.getRoleDisplayName(UserRole.DOCTOR); // "Doctor"

// Get permission display name  
const permissionName = RolePermissionUtils.getPermissionDisplayName(UserPermission.CREATE_PATIENTS); // "Create Patients"

// Check if role has permission
const canCreate = RolePermissionUtils.roleHasPermission(UserRole.DOCTOR, UserPermission.CREATE_PATIENTS); // true

// Get all permissions for a role
const doctorPermissions = RolePermissionUtils.getRolePermissions(UserRole.DOCTOR);

// Check role hierarchy
const isHigher = RolePermissionUtils.isRoleHigher(UserRole.ADMIN, UserRole.DOCTOR); // true
```

## Role Hierarchy

Roles are ordered by hierarchy (higher roles have more permissions):
1. Viewer (lowest)
2. Receptionist  
3. Nurse
4. Doctor
5. Admin
6. Super Admin (highest)

## Default Permissions

Each role comes with a predefined set of permissions:

- **Viewer**: Read-only access to patients and appointments
- **Receptionist**: Patient and appointment management
- **Nurse**: Patient care, medical records, vital signs
- **Doctor**: Full patient care, medical records, prescriptions, diagnosis
- **Admin**: User management, reports, system oversight
- **Super Admin**: All permissions

## Best Practices

1. **Use enums instead of strings**: Always use `UserRole.DOCTOR` instead of `'doctor'`
2. **Use the custom hook**: `useRolePermissions()` provides convenient methods
3. **Check permissions, not just roles**: Use specific permissions for fine-grained control
4. **Use utility functions**: Leverage `RolePermissionUtils` for complex logic
5. **Combine checks**: Use `hasAnyRole()` and `hasAnyPermission()` for multiple conditions

## Migration from isDoctor

If you have existing code using `isDoctor`, replace it with:

```typescript
// Old way
const isDoctor = useAuthStore(state => state.isDoctor);

// New way  
const isDoctor = useAuthStore(state => state.hasRole(UserRole.DOCTOR));
// Or using the hook
const { isDoctor } = useRolePermissions();
```

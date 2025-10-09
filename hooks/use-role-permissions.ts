import { useAuthStore } from "@/providers/AuthProvider";
import { UserRole, UserPermission } from "@/types/auth";

/**
 * Custom hook for role and permission management
 * Provides easy access to role/permission checking with enum support
 */
export function useRolePermissions() {
  const getRoles = useAuthStore((state) => state.getRoles);
  const hasRole = useAuthStore((state) => state.hasRole);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const backOffice = {
    canAccessBackofficeClinics: () =>
      hasPermission(UserPermission.BACKOFFICE_CLINICS_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_CLINICS_READ) ||
      hasPermission(UserPermission.BACKOFFICE_CLINICS_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_CLINICS_DELETE),

    canAccessBackofficeProcedures: () =>
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_READ) ||
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_DELETE),

    canAccessBackofficeDocumentTypes: () =>
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_READ) ||
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_DELETE),

    canAccessBackofficeMedicines: () =>
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_READ) ||
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_DELETE),

    canAccessBackofficeDiseases: () =>
      hasPermission(UserPermission.BACKOFFICE_DISEASES_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_DISEASES_READ) ||
      hasPermission(UserPermission.BACKOFFICE_DISEASES_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_DISEASES_DELETE),

    canAccessBackofficeSpecialties: () =>
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_READ) ||
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_DELETE),

    canAccessBackofficeInsurance: () =>
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_READ) ||
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_DELETE),

    canAccessBackofficeSensitivities: () =>
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_READ) ||
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_DELETE),

    canAccessBackofficeSurgeries: () =>
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_CREATE) ||
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_READ) ||
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_UPDATE) ||
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_DELETE),

    canAccessBackofficeLabs: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS) ||
      hasPermission(UserPermission.MANAGE_LAB_ORDERS) ||
      hasPermission(UserPermission.MANAGE_LAB_ORDERS) ||
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),
  };

  return {
    // User info
    user,
    isAuthenticated,

    // Basic role/permission functions
    getRoles,
    hasRole,
    hasPermission,

    // Enum-based role checks
    isReceptionist: () => hasRole(UserRole.RECEPTIONIST),
    isAdmin: () => hasRole(UserRole.ADMIN),
    isSuperAdmin: () => hasRole(UserRole.SUPER_ADMIN),
    isDoctor: () => hasRole(UserRole.DOCTOR),
    isNurse: () => hasRole(UserRole.NURSE),
    isViewer: () => hasRole(UserRole.VIEWER),

    // Enum-based permission checks
    canCreateUser: () => hasPermission(UserPermission.USER_CREATE),
    canReadUser: () => hasPermission(UserPermission.USER_READ),
    canUpdateUser: () => hasPermission(UserPermission.USER_UPDATE),
    canDeleteUser: () => hasPermission(UserPermission.USER_DELETE),

    canManageRole: () => hasPermission(UserPermission.ROLE_MANAGE),
    canCreateRole: () => hasPermission(UserPermission.ROLE_CREATE),
    canReadRole: () => hasPermission(UserPermission.ROLE_READ),
    canUpdateRole: () => hasPermission(UserPermission.ROLE_UPDATE),
    canDeleteRole: () => hasPermission(UserPermission.ROLE_DELETE),
    canAssignRole: () => hasPermission(UserPermission.ROLE_ASSIGN),

    canManagePermission: () => hasPermission(UserPermission.PERMISSION_MANAGE),
    canCreatePermission: () => hasPermission(UserPermission.PERMISSION_CREATE),
    canReadPermission: () => hasPermission(UserPermission.PERMISSION_READ),
    canUpdatePermission: () => hasPermission(UserPermission.PERMISSION_UPDATE),
    canDeletePermission: () => hasPermission(UserPermission.PERMISSION_DELETE),
    canAssignPermission: () => hasPermission(UserPermission.PERMISSION_ASSIGN),

    canLogin: () => hasPermission(UserPermission.AUTH_LOGIN),
    canRegister: () => hasPermission(UserPermission.AUTH_REGISTER),
    canLogout: () => hasPermission(UserPermission.AUTH_LOGOUT),
    canRefresh: () => hasPermission(UserPermission.AUTH_REFRESH),
    canViewProfile: () => hasPermission(UserPermission.AUTH_PROFILE),

    canCreateUsers: () => hasPermission(UserPermission.USERS_CREATE),
    canReadUsers: () => hasPermission(UserPermission.USERS_READ),
    canUpdateUsers: () => hasPermission(UserPermission.USERS_UPDATE),
    canDeleteUsers: () => hasPermission(UserPermission.USERS_DELETE),
    canSearchUsers: () => hasPermission(UserPermission.USERS_SEARCH),

    canCreatePatients: () => hasPermission(UserPermission.PATIENTS_CREATE),
    canReadPatients: () => hasPermission(UserPermission.PATIENTS_READ),
    canUpdatePatients: () => hasPermission(UserPermission.PATIENTS_UPDATE),
    canDeletePatients: () => hasPermission(UserPermission.PATIENTS_DELETE),
    canSearchPatients: () => hasPermission(UserPermission.PATIENTS_SEARCH),
    canFullCreatePatients: () =>
      hasPermission(UserPermission.PATIENTS_FULL_CREATE),
    canStressFlagPatients: () =>
      hasPermission(UserPermission.PATIENTS_STRESS_FLAG),

    canCreateDoctors: () => hasPermission(UserPermission.DOCTORS_CREATE),
    canReadDoctors: () => hasPermission(UserPermission.DOCTORS_READ),
    canUpdateDoctors: () => hasPermission(UserPermission.DOCTORS_UPDATE),
    canDeleteDoctors: () => hasPermission(UserPermission.DOCTORS_DELETE),
    canSearchDoctors: () => hasPermission(UserPermission.DOCTORS_SEARCH),
    canManageDoctorStatus: () => hasPermission(UserPermission.DOCTORS_STATUS),
    canViewDoctorStats: () => hasPermission(UserPermission.DOCTORS_STATS),
    canFilterDoctors: () => hasPermission(UserPermission.DOCTORS_FILTER),

    canCreateAppointments: () =>
      hasPermission(UserPermission.APPOINTMENTS_CREATE),
    canReadAppointments: () => hasPermission(UserPermission.APPOINTMENTS_READ),
    canUpdateAppointments: () =>
      hasPermission(UserPermission.APPOINTMENTS_UPDATE),
    canDeleteAppointments: () =>
      hasPermission(UserPermission.APPOINTMENTS_DELETE),
    canManageAppointmentStatus: () =>
      hasPermission(UserPermission.APPOINTMENTS_STATUS),
    canCancelAppointments: () =>
      hasPermission(UserPermission.APPOINTMENTS_CANCEL),
    canViewAppointmentSlots: () =>
      hasPermission(UserPermission.APPOINTMENTS_SLOTS),
    canViewAppointmentVisits: () =>
      hasPermission(UserPermission.APPOINTMENTS_VISITS),

    canCreateVisits: () => hasPermission(UserPermission.VISITS_CREATE),
    canReadVisits: () => hasPermission(UserPermission.VISITS_READ),
    canUpdateVisits: () => hasPermission(UserPermission.VISITS_UPDATE),
    canDeleteVisits: () => hasPermission(UserPermission.VISITS_DELETE),
    canManageVisitStatus: () => hasPermission(UserPermission.VISITS_STATUS),
    canManageVisitProcedures: () =>
      hasPermission(UserPermission.VISITS_PROCEDURES),
    canFilterVisitsByDoctor: () =>
      hasPermission(UserPermission.VISITS_DOCTOR_FILTER),

    canCreateProcedures: () => hasPermission(UserPermission.PROCEDURES_CREATE),
    canReadProcedures: () => hasPermission(UserPermission.PROCEDURES_READ),
    canUpdateProcedures: () => hasPermission(UserPermission.PROCEDURES_UPDATE),
    canDeleteProcedures: () => hasPermission(UserPermission.PROCEDURES_DELETE),
    canViewAvailableProcedures: () =>
      hasPermission(UserPermission.PROCEDURES_AVAILABLE),
    canViewPatientProcedureHistory: () =>
      hasPermission(UserPermission.PROCEDURES_PATIENT_HISTORY),

    canCreateDocuments: () => hasPermission(UserPermission.DOCUMENTS_CREATE),
    canReadDocuments: () => hasPermission(UserPermission.DOCUMENTS_READ),
    canUpdateDocuments: () => hasPermission(UserPermission.DOCUMENTS_UPDATE),
    canDeleteDocuments: () => hasPermission(UserPermission.DOCUMENTS_DELETE),
    canDownloadDocuments: () =>
      hasPermission(UserPermission.DOCUMENTS_DOWNLOAD),
    canPreviewDocuments: () => hasPermission(UserPermission.DOCUMENTS_PREVIEW),
    canViewAllDocuments: () => hasPermission(UserPermission.DOCUMENTS_ALL),
    canSearchDocuments: () => hasPermission(UserPermission.DOCUMENTS_SEARCH),

    canCreateBackofficeClinics: () =>
      hasPermission(UserPermission.BACKOFFICE_CLINICS_CREATE),
    canReadBackofficeClinics: () =>
      hasPermission(UserPermission.BACKOFFICE_CLINICS_READ),
    canUpdateBackofficeClinics: () =>
      hasPermission(UserPermission.BACKOFFICE_CLINICS_UPDATE),
    canDeleteBackofficeClinics: () =>
      hasPermission(UserPermission.BACKOFFICE_CLINICS_DELETE),

    canCreateBackofficeProcedures: () =>
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_CREATE),
    canReadBackofficeProcedures: () =>
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_READ),
    canUpdateBackofficeProcedures: () =>
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_UPDATE),
    canDeleteBackofficeProcedures: () =>
      hasPermission(UserPermission.BACKOFFICE_PROCEDURES_DELETE),

    canCreateBackofficeDocumentTypes: () =>
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_CREATE),
    canReadBackofficeDocumentTypes: () =>
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_READ),
    canUpdateBackofficeDocumentTypes: () =>
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_UPDATE),
    canDeleteBackofficeDocumentTypes: () =>
      hasPermission(UserPermission.BACKOFFICE_DOCUMENT_TYPES_DELETE),

    canCreateBackofficeMedicines: () =>
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_CREATE),
    canReadBackofficeMedicines: () =>
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_READ),
    canUpdateBackofficeMedicines: () =>
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_UPDATE),
    canDeleteBackofficeMedicines: () =>
      hasPermission(UserPermission.BACKOFFICE_MEDICINES_DELETE),

    canCreateBackofficeDiseases: () =>
      hasPermission(UserPermission.BACKOFFICE_DISEASES_CREATE),
    canReadBackofficeDiseases: () =>
      hasPermission(UserPermission.BACKOFFICE_DISEASES_READ),
    canUpdateBackofficeDiseases: () =>
      hasPermission(UserPermission.BACKOFFICE_DISEASES_UPDATE),
    canDeleteBackofficeDiseases: () =>
      hasPermission(UserPermission.BACKOFFICE_DISEASES_DELETE),

    canCreateBackofficeSpecialties: () =>
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_CREATE),
    canReadBackofficeSpecialties: () =>
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_READ),
    canUpdateBackofficeSpecialties: () =>
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_UPDATE),
    canDeleteBackofficeSpecialties: () =>
      hasPermission(UserPermission.BACKOFFICE_SPECIALTIES_DELETE),

    canCreateBackofficeInsurance: () =>
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_CREATE),
    canReadBackofficeInsurance: () =>
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_READ),
    canUpdateBackofficeInsurance: () =>
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_UPDATE),
    canDeleteBackofficeInsurance: () =>
      hasPermission(UserPermission.BACKOFFICE_INSURANCE_DELETE),

    canCreateBackofficeSensitivities: () =>
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_CREATE),
    canReadBackofficeSensitivities: () =>
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_READ),
    canUpdateBackofficeSensitivities: () =>
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_UPDATE),
    canDeleteBackofficeSensitivities: () =>
      hasPermission(UserPermission.BACKOFFICE_SENSITIVITIES_DELETE),

    canCreateBackofficeSurgeries: () =>
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_CREATE),
    canReadBackofficeSurgeries: () =>
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_READ),
    canUpdateBackofficeSurgeries: () =>
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_UPDATE),
    canDeleteBackofficeSurgeries: () =>
      hasPermission(UserPermission.BACKOFFICE_SURGERIES_DELETE),

    canCreateBackofficeLabs: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),
    canReadBackofficeLabs: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),
    canUpdateBackofficeLabs: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),
    canDeleteBackofficeLabs: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),

    canManageLabOrders: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),
    canViewLabOrders: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),

    canCreateBackofficeLabItemCategories: () => hasPermission(UserPermission.MANAGE_LAB_ORDERS),

    canCreateBackofficeLabItems: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),

    canReadBackofficeLabItems: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),

    canUpdateBackofficeLabItems: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),

    canDeleteBackofficeLabItems: () =>
      hasPermission(UserPermission.MANAGE_LAB_ORDERS),

    canManageBilling: () => hasPermission(UserPermission.MANAGE_BILLING),
    canCreateBillingInvoices: () =>
      hasPermission(UserPermission.BILLING_INVOICES_CREATE),
    canReadBillingInvoices: () =>
      hasPermission(UserPermission.BILLING_INVOICES_READ),
    canUpdateBillingInvoices: () =>
      hasPermission(UserPermission.BILLING_INVOICES_UPDATE),
    canDeleteBillingInvoices: () =>
      hasPermission(UserPermission.BILLING_INVOICES_DELETE),
    canPrintBillingInvoices: () =>
      hasPermission(UserPermission.BILLING_INVOICES_PRINT),
    canCreateBillingPayments: () =>
      hasPermission(UserPermission.BILLING_PAYMENTS_CREATE),
    canReadBillingPayments: () =>
      hasPermission(UserPermission.BILLING_PAYMENTS_READ),
    canUpdateBillingPayments: () =>
      hasPermission(UserPermission.BILLING_PAYMENTS_UPDATE),
    canDeleteBillingPayments: () =>
      hasPermission(UserPermission.BILLING_PAYMENTS_DELETE),
    canRevertBillingPayments: () =>
      hasPermission(UserPermission.BILLING_PAYMENTS_REVERT),
    canCreateBillingInstallmentPlan: () =>
      hasPermission(UserPermission.BILLING_INSTALLMENTS_CREATE_PLAN),
    canReadBillingInstallments: () =>
      hasPermission(UserPermission.BILLING_INSTALLMENTS_READ),
    canPayBillingInstallments: () =>
      hasPermission(UserPermission.BILLING_INSTALLMENTS_PAY),
    canViewOverdueBillingInstallments: () =>
      hasPermission(UserPermission.BILLING_INSTALLMENTS_OVERDUE),
    canApplyBillingPenalty: () =>
      hasPermission(UserPermission.BILLING_INSTALLMENTS_APPLY_PENALTY),
    canViewBillingPatientReports: () =>
      hasPermission(UserPermission.BILLING_REPORTS_PATIENT),
    canViewBillingOutstandingReports: () =>
      hasPermission(UserPermission.BILLING_REPORTS_OUTSTANDING),

    canAccessSystemAdmin: () => hasPermission(UserPermission.SYSTEM_ADMIN),
    canViewSystemLogs: () => hasPermission(UserPermission.SYSTEM_LOGS),
    canManageSystemSettings: () =>
      hasPermission(UserPermission.SYSTEM_SETTINGS),

    canManageTreatmentPlans: () =>
      hasPermission(UserPermission.MANAGE_TREATMENT_PLANS),

    // Module access functions - returns true if user has any permission for the module
    canAccessUserManagement: () => {
      console.log('canAccessUserManagement')
      console.log(UserPermission.USER_CREATE, UserPermission.USER_READ, UserPermission.USER_UPDATE, UserPermission.USER_DELETE)
      console.log(hasPermission(UserPermission.USER_CREATE), hasPermission(UserPermission.USER_READ), hasPermission(UserPermission.USER_UPDATE), hasPermission(UserPermission.USER_DELETE))
      return hasPermission(UserPermission.USER_CREATE) || hasPermission(UserPermission.USER_READ) || hasPermission(UserPermission.USER_UPDATE) ||hasPermission(UserPermission.USER_DELETE)
    },

    canAccessRoleManagement: () =>
      hasPermission(UserPermission.ROLE_MANAGE) ||
      hasPermission(UserPermission.ROLE_CREATE) ||
      hasPermission(UserPermission.ROLE_READ) ||
      hasPermission(UserPermission.ROLE_UPDATE) ||
      hasPermission(UserPermission.ROLE_DELETE) ||
      hasPermission(UserPermission.ROLE_ASSIGN),

    canAccessPermissionManagement: () =>
      hasPermission(UserPermission.PERMISSION_MANAGE) ||
      hasPermission(UserPermission.PERMISSION_CREATE) ||
      hasPermission(UserPermission.PERMISSION_READ) ||
      hasPermission(UserPermission.PERMISSION_UPDATE) ||
      hasPermission(UserPermission.PERMISSION_DELETE) ||
      hasPermission(UserPermission.PERMISSION_ASSIGN),

    canAccessAuthentication: () =>
      hasPermission(UserPermission.AUTH_LOGIN) ||
      hasPermission(UserPermission.AUTH_REGISTER) ||
      hasPermission(UserPermission.AUTH_LOGOUT) ||
      hasPermission(UserPermission.AUTH_REFRESH) ||
      hasPermission(UserPermission.AUTH_PROFILE),

    canAccessUsers: () =>
      hasPermission(UserPermission.USERS_CREATE) ||
      hasPermission(UserPermission.USERS_READ) ||
      hasPermission(UserPermission.USERS_UPDATE) ||
      hasPermission(UserPermission.USERS_DELETE) ||
      hasPermission(UserPermission.USERS_SEARCH),

    canAccessPatients: () =>
      hasPermission(UserPermission.PATIENTS_CREATE) ||
      hasPermission(UserPermission.PATIENTS_READ) ||
      hasPermission(UserPermission.PATIENTS_UPDATE) ||
      hasPermission(UserPermission.PATIENTS_DELETE) ||
      hasPermission(UserPermission.PATIENTS_SEARCH) ||
      hasPermission(UserPermission.PATIENTS_FULL_CREATE) ||
      hasPermission(UserPermission.PATIENTS_STRESS_FLAG),

    canAccessDoctors: () =>
      hasPermission(UserPermission.DOCTORS_CREATE) ||
      hasPermission(UserPermission.DOCTORS_READ) ||
      hasPermission(UserPermission.DOCTORS_UPDATE) ||
      hasPermission(UserPermission.DOCTORS_DELETE) ||
      hasPermission(UserPermission.DOCTORS_SEARCH) ||
      hasPermission(UserPermission.DOCTORS_STATUS) ||
      hasPermission(UserPermission.DOCTORS_STATS) ||
      hasPermission(UserPermission.DOCTORS_FILTER),

    canAccessAppointments: () =>
      hasPermission(UserPermission.APPOINTMENTS_CREATE) ||
      hasPermission(UserPermission.APPOINTMENTS_READ) ||
      hasPermission(UserPermission.APPOINTMENTS_UPDATE) ||
      hasPermission(UserPermission.APPOINTMENTS_DELETE) ||
      hasPermission(UserPermission.APPOINTMENTS_STATUS) ||
      hasPermission(UserPermission.APPOINTMENTS_CANCEL) ||
      hasPermission(UserPermission.APPOINTMENTS_SLOTS) ||
      hasPermission(UserPermission.APPOINTMENTS_VISITS),

    canAccessVisits: () =>
      hasPermission(UserPermission.VISITS_CREATE) ||
      hasPermission(UserPermission.VISITS_READ) ||
      hasPermission(UserPermission.VISITS_UPDATE) ||
      hasPermission(UserPermission.VISITS_DELETE) ||
      hasPermission(UserPermission.VISITS_STATUS) ||
      hasPermission(UserPermission.VISITS_PROCEDURES) ||
      hasPermission(UserPermission.VISITS_DOCTOR_FILTER),

    canAccessProcedures: () =>
      hasPermission(UserPermission.PROCEDURES_CREATE) ||
      hasPermission(UserPermission.PROCEDURES_READ) ||
      hasPermission(UserPermission.PROCEDURES_UPDATE) ||
      hasPermission(UserPermission.PROCEDURES_DELETE) ||
      hasPermission(UserPermission.PROCEDURES_AVAILABLE) ||
      hasPermission(UserPermission.PROCEDURES_PATIENT_HISTORY),

    canAccessDocuments: () =>
      hasPermission(UserPermission.DOCUMENTS_CREATE) ||
      hasPermission(UserPermission.DOCUMENTS_READ) ||
      hasPermission(UserPermission.DOCUMENTS_UPDATE) ||
      hasPermission(UserPermission.DOCUMENTS_DELETE) ||
      hasPermission(UserPermission.DOCUMENTS_DOWNLOAD) ||
      hasPermission(UserPermission.DOCUMENTS_PREVIEW) ||
      hasPermission(UserPermission.DOCUMENTS_ALL) ||
      hasPermission(UserPermission.DOCUMENTS_SEARCH),

    canAccessBilling: () =>
      hasPermission(UserPermission.MANAGE_BILLING) ||
      hasPermission(UserPermission.BILLING_INVOICES_CREATE) ||
      hasPermission(UserPermission.BILLING_INVOICES_READ) ||
      hasPermission(UserPermission.BILLING_INVOICES_UPDATE) ||
      hasPermission(UserPermission.BILLING_INVOICES_DELETE) ||
      hasPermission(UserPermission.BILLING_INVOICES_PRINT) ||
      hasPermission(UserPermission.BILLING_PAYMENTS_CREATE) ||
      hasPermission(UserPermission.BILLING_PAYMENTS_READ) ||
      hasPermission(UserPermission.BILLING_PAYMENTS_UPDATE) ||
      hasPermission(UserPermission.BILLING_PAYMENTS_DELETE) ||
      hasPermission(UserPermission.BILLING_PAYMENTS_REVERT) ||
      hasPermission(UserPermission.BILLING_INSTALLMENTS_CREATE_PLAN) ||
      hasPermission(UserPermission.BILLING_INSTALLMENTS_READ) ||
      hasPermission(UserPermission.BILLING_INSTALLMENTS_PAY) ||
      hasPermission(UserPermission.BILLING_INSTALLMENTS_OVERDUE) ||
      hasPermission(UserPermission.BILLING_INSTALLMENTS_APPLY_PENALTY) ||
      hasPermission(UserPermission.BILLING_REPORTS_PATIENT) ||
      hasPermission(UserPermission.BILLING_REPORTS_OUTSTANDING),

    canAccessSystem: () =>
      hasPermission(UserPermission.SYSTEM_ADMIN) ||
      hasPermission(UserPermission.SYSTEM_LOGS) ||
      hasPermission(UserPermission.SYSTEM_SETTINGS),

    canAccessBackOffice: () =>
      backOffice.canAccessBackofficeClinics() ||
      backOffice.canAccessBackofficeProcedures() ||
      backOffice.canAccessBackofficeDocumentTypes() ||
      backOffice.canAccessBackofficeMedicines() ||
      backOffice.canAccessBackofficeDiseases() ||
      backOffice.canAccessBackofficeSpecialties() ||
      backOffice.canAccessBackofficeInsurance() ||
      backOffice.canAccessBackofficeSensitivities() ||
      backOffice.canAccessBackofficeSurgeries() ||
      backOffice.canAccessBackofficeLabs(),

    canAccessTreatmentPlans: () =>
      hasPermission(UserPermission.MANAGE_TREATMENT_PLANS) ||
      hasPermission(UserPermission.TREATMENT_PLANS_READ),

    canCreateTreatmentPlans: () =>
      hasPermission(UserPermission.MANAGE_TREATMENT_PLANS) ||
      hasPermission(UserPermission.TREATMENT_PLANS_CREATE),

    canUpdateTreatmentPlans: () =>
      hasPermission(UserPermission.MANAGE_TREATMENT_PLANS) ||
      hasPermission(UserPermission.TREATMENT_PLANS_UPDATE),

    canDeleteTreatmentPlans: () =>
      hasPermission(UserPermission.MANAGE_TREATMENT_PLANS) ||
      hasPermission(UserPermission.TREATMENT_PLANS_DELETE),

    canAccessHRManagement: () =>
      hasRole(UserRole.ADMIN) ||
      hasRole(UserRole.SUPER_ADMIN) ||
      hasRole(UserRole.HR),

    ...backOffice,
  };
}

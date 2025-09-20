export enum UserPermission {
    // User Management
    USER_CREATE = 'user.create',
    USER_READ = 'user.read',
    USER_UPDATE = 'user.update',
    USER_DELETE = 'user.delete',
    
    // Role Management
    ROLE_MANAGE = 'role.manage',
    ROLE_CREATE = 'roles.create',
    ROLE_READ = 'roles.read',
    ROLE_UPDATE = 'roles.update',
    ROLE_DELETE = 'roles.delete',
    ROLE_ASSIGN = 'roles.assign',

    // Permission Management
    PERMISSION_MANAGE = 'permission.manage',
    PERMISSION_CREATE = 'permissions.create',
    PERMISSION_READ = 'permissions.read',
    PERMISSION_UPDATE = 'permissions.update',
    PERMISSION_DELETE = 'permissions.delete',
    PERMISSION_ASSIGN = 'permissions.assign',

    // Authentication
    AUTH_LOGIN = 'auth.login',
    AUTH_REGISTER = 'auth.register',
    AUTH_LOGOUT = 'auth.logout',
    AUTH_REFRESH = 'auth.refresh',
    AUTH_PROFILE = 'auth.profile',

    // Users Management
    USERS_CREATE = 'users.create',
    USERS_READ = 'users.read',
    USERS_UPDATE = 'users.update',
    USERS_DELETE = 'users.delete',
    USERS_SEARCH = 'users.search',

    // Patient Management
    PATIENTS_CREATE = 'patients.create',
    PATIENTS_READ = 'patients.read',
    PATIENTS_UPDATE = 'patients.update',
    PATIENTS_DELETE = 'patients.delete',
    PATIENTS_SEARCH = 'patients.search',
    PATIENTS_FULL_CREATE = 'patients.full_create',
    PATIENTS_STRESS_FLAG = 'patients.stress_flag',

    // Doctor Management
    DOCTORS_CREATE = 'doctors.create',
    DOCTORS_READ = 'doctors.read',
    DOCTORS_UPDATE = 'doctors.update',
    DOCTORS_DELETE = 'doctors.delete',
    DOCTORS_SEARCH = 'doctors.search',
    DOCTORS_STATUS = 'doctors.status',
    DOCTORS_STATS = 'doctors.stats',
    DOCTORS_FILTER = 'doctors.filter',

    // Appointment Management
    APPOINTMENTS_CREATE = 'appointments.create',
    APPOINTMENTS_READ = 'appointments.read',
    APPOINTMENTS_UPDATE = 'appointments.update',
    APPOINTMENTS_DELETE = 'appointments.delete',
    APPOINTMENTS_STATUS = 'appointments.status',
    APPOINTMENTS_CANCEL = 'appointments.cancel',
    APPOINTMENTS_SLOTS = 'appointments.slots',
    APPOINTMENTS_VISITS = 'appointments.visits',

    // Visits Management
    VISITS_CREATE = 'visits.create',
    VISITS_READ = 'visits.read',
    VISITS_UPDATE = 'visits.update',
    VISITS_DELETE = 'visits.delete',
    VISITS_STATUS = 'visits.status',
    VISITS_PROCEDURES = 'visits.procedures',
    VISITS_DOCTOR_FILTER = 'visits.doctor_filter',

    // Procedures Management
    PROCEDURES_CREATE = 'procedures.create',
    PROCEDURES_READ = 'procedures.read',
    PROCEDURES_UPDATE = 'procedures.update',
    PROCEDURES_DELETE = 'procedures.delete',
    PROCEDURES_AVAILABLE = 'procedures.available',
    PROCEDURES_PATIENT_HISTORY = 'procedures.patient_history',

    // Documents Management
    DOCUMENTS_CREATE = 'documents.create',
    DOCUMENTS_READ = 'documents.read',
    DOCUMENTS_UPDATE = 'documents.update',
    DOCUMENTS_DELETE = 'documents.delete',
    DOCUMENTS_DOWNLOAD = 'documents.download',
    DOCUMENTS_PREVIEW = 'documents.preview',
    DOCUMENTS_ALL = 'documents.all',
    DOCUMENTS_SEARCH = 'documents.search',

    // Backoffice Management
    BACKOFFICE_CLINICS_CREATE = 'backoffice.clinics.create',
    BACKOFFICE_CLINICS_READ = 'backoffice.clinics.read',
    BACKOFFICE_CLINICS_UPDATE = 'backoffice.clinics.update',
    BACKOFFICE_CLINICS_DELETE = 'backoffice.clinics.delete',
    BACKOFFICE_PROCEDURES_CREATE = 'backoffice.procedures.create',
    BACKOFFICE_PROCEDURES_READ = 'backoffice.procedures.read',
    BACKOFFICE_PROCEDURES_UPDATE = 'backoffice.procedures.update',
    BACKOFFICE_PROCEDURES_DELETE = 'backoffice.procedures.delete',
    BACKOFFICE_DOCUMENT_TYPES_CREATE = 'backoffice.document_types.create',
    BACKOFFICE_DOCUMENT_TYPES_READ = 'backoffice.document_types.read',
    BACKOFFICE_DOCUMENT_TYPES_UPDATE = 'backoffice.document_types.update',
    BACKOFFICE_DOCUMENT_TYPES_DELETE = 'backoffice.document_types.delete',
    BACKOFFICE_MEDICINES_CREATE = 'backoffice.medicines.create',
    BACKOFFICE_MEDICINES_READ = 'backoffice.medicines.read',
    BACKOFFICE_MEDICINES_UPDATE = 'backoffice.medicines.update',
    BACKOFFICE_MEDICINES_DELETE = 'backoffice.medicines.delete',
    BACKOFFICE_DISEASES_CREATE = 'backoffice.diseases.create',
    BACKOFFICE_DISEASES_READ = 'backoffice.diseases.read',
    BACKOFFICE_DISEASES_UPDATE = 'backoffice.diseases.update',
    BACKOFFICE_DISEASES_DELETE = 'backoffice.diseases.delete',
    BACKOFFICE_SPECIALTIES_CREATE = 'backoffice.specialties.create',
    BACKOFFICE_SPECIALTIES_READ = 'backoffice.specialties.read',
    BACKOFFICE_SPECIALTIES_UPDATE = 'backoffice.specialties.update',
    BACKOFFICE_SPECIALTIES_DELETE = 'backoffice.specialties.delete',
    BACKOFFICE_INSURANCE_CREATE = 'backoffice.insurance.create',
    BACKOFFICE_INSURANCE_READ = 'backoffice.insurance.read',
    BACKOFFICE_INSURANCE_UPDATE = 'backoffice.insurance.update',
    BACKOFFICE_INSURANCE_DELETE = 'backoffice.insurance.delete',
    BACKOFFICE_SENSITIVITIES_CREATE = 'backoffice.sensitivities.create',
    BACKOFFICE_SENSITIVITIES_READ = 'backoffice.sensitivities.read',
    BACKOFFICE_SENSITIVITIES_UPDATE = 'backoffice.sensitivities.update',
    BACKOFFICE_SENSITIVITIES_DELETE = 'backoffice.sensitivities.delete',
    BACKOFFICE_SURGERIES_CREATE = 'backoffice.surgeries.create',
    BACKOFFICE_SURGERIES_READ = 'backoffice.surgeries.read',
    BACKOFFICE_SURGERIES_UPDATE = 'backoffice.surgeries.update',
    BACKOFFICE_SURGERIES_DELETE = 'backoffice.surgeries.delete',

    // LAB
    MANAGE_LAB_ORDERS = 'manage-lab-orders',
    VIEW_LAB_ORDERS = 'view-lab-orders',

    // Billing Management
    MANAGE_BILLING = 'manage-billing',
    BILLING_INVOICES_CREATE = 'billing.invoices.create',
    BILLING_INVOICES_READ = 'billing.invoices.read',
    BILLING_INVOICES_UPDATE = 'billing.invoices.update',
    BILLING_INVOICES_DELETE = 'billing.invoices.delete',
    BILLING_INVOICES_PRINT = 'billing.invoices.print',
    BILLING_PAYMENTS_CREATE = 'billing.payments.create',
    BILLING_PAYMENTS_READ = 'billing.payments.read',
    BILLING_PAYMENTS_UPDATE = 'billing.payments.update',
    BILLING_PAYMENTS_DELETE = 'billing.payments.delete',
    BILLING_PAYMENTS_REVERT = 'billing.payments.revert',
    BILLING_INSTALLMENTS_CREATE_PLAN = 'billing.installments.create_plan',
    BILLING_INSTALLMENTS_READ = 'billing.installments.read',
    BILLING_INSTALLMENTS_PAY = 'billing.installments.pay',
    BILLING_INSTALLMENTS_OVERDUE = 'billing.installments.overdue',
    BILLING_INSTALLMENTS_APPLY_PENALTY = 'billing.installments.apply_penalty',
    BILLING_REPORTS_PATIENT = 'billing.reports.patient',
    BILLING_REPORTS_OUTSTANDING = 'billing.reports.outstanding',

    // System Administration
    SYSTEM_ADMIN = 'system.admin',
    SYSTEM_LOGS = 'system.logs',
    SYSTEM_SETTINGS = 'system.settings',

    // Treatment Plans
    MANAGE_TREATMENT_PLANS = 'manage-treatment-plans'
}
export { AuthRepository, authRepository } from './auth.repository'
export { CrudRepository } from './crud.repository'
export { AppointmentsRepository, appointmentsRepository } from './appointments.repository'
export { ClinicsRepository, clinicsRepository } from './clinics.repository'
export { DoctorsRepository, doctorsRepository } from './doctors.repository'
export { PatientsRepository, patientsRepository } from './patients.repository'
export { VisitsRepository, visitsRepository } from './visits.repository'
export { SecurityRepository, securityRepository } from './security.repository'
export { LabOrdersRepository, labOrdersRepository } from './labOrders.repository'
export { TreatmentPlansRepository, treatmentPlansRepository } from './treatmentPlans.repository'
export * from './hr'

// Export types for easier importing
export type { TreatmentPlan, TreatmentPlanDoctor, TreatmentPlanProcedure, TreatmentPlanSession } from '@/types'

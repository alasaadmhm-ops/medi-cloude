export interface Staff {
  id: number
  first_name: string
  last_name: string
  age: number
  gender: 'M' | 'F'
  marital_status: string
  job_title: string
  join_date: string
  national_id: string
  salary: number
  annual_leave_balance: number
  email: string
  phone: string
  address: string
  active_status: boolean
  user_id?: number
  created_at?: string
  updated_at?: string
}

export interface CreateStaffData {
  first_name: string
  last_name: string
  age: number
  gender: 'M' | 'F'
  marital_status: string
  job_title: string
  join_date: string
  national_id: string
  salary: number
  annual_leave_balance: number
  email: string
  phone: string
  address: string
  active_status: boolean
}

export interface UpdateStaffData extends Partial<CreateStaffData> {}

export interface Certificate {
  id: number
  title: string
  link: string
  notes?: string
  staff_id: number
  created_at?: string
  updated_at?: string
}

export interface CreateCertificateData {
  title: string
  link: string
  notes?: string
}

export interface LinkUserData {
  user_id: number
}

export interface Leave {
  id: number
  staff_id: number
  leave_type_id: number
  start_date: string
  end_date: string
  notes?: string
  status: 'pending' | 'approved' | 'rejected'
  created_at?: string
  updated_at?: string
  staff?: Staff
  leave_type?: {
    id: number
    name: string
  }
}

export interface CreateLeaveData {
  leave_type_id: number
  start_date: string
  end_date: string
  notes?: string
}

export interface LeaveStatusUpdate {
  status: 'approved' | 'rejected'
  notes?: string
}

export interface Payroll {
  id: number
  staff_id: number
  month: number
  year: number
  basic_salary: number
  base_salary?: number // For backward compatibility
  overtime_amount: number
  deductions: number
  bonuses: number
  leave_deductions: number
  net_salary: number
  total_amount?: number // For backward compatibility
  status: 'draft' | 'generated' | 'paid'
  payment_date?: string
  created_at?: string
  updated_at?: string
  staff?: Staff
  transactions?: PayrollTransaction[]
}

export interface GeneratePayrollData {
  month: number
  year: number
}

export interface PayrollTransaction {
  id: number
  payroll_id: number
  type: 'bonus' | 'deduction' | 'penalty'
  amount: number
  description: string
  created_at?: string
  updated_at?: string
}

export interface CreatePayrollTransactionData {
  type: 'bonus' | 'deduction' | 'penalty'
  amount: number
  description: string
}

export interface MarkPayrollAsPaidData {
  payment_date: string
}

export interface LeaveType {
  id: number
  name: string
  description?: string
  max_days?: number
  is_paid?: boolean
  created_at?: string
  updated_at?: string
}

export interface StaffLeaveBalance {
  used_annual_leave: number
  annual_leave_balance: number
  used_sick_leave: number
  sick_leave_balance: number
  used_personal_leave: number
  personal_leave_balance: number
}
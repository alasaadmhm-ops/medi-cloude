// Example: How to use the CRUD component for different scenarios

import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'

// ========================================
// 1. SIMPLE USER MANAGEMENT EXAMPLE
// ========================================

const userSchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  age: yup.number().min(0, 'Age must be positive').required('Age is required'),
  isActive: yup.boolean(),
})

const userFieldConfigs = [
  {
    name: 'name',
    label: 'Full Name',
    type: 'text' as const,
    placeholder: 'Enter full name',
    required: true,
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'text' as const,
    placeholder: 'Enter email address',
    required: true,
  },
  {
    name: 'age',
    label: 'Age',
    type: 'number' as const,
    placeholder: 'Enter age',
    min: 0,
    max: 120,
    required: true,
  },
  {
    name: 'isActive',
    label: 'Active Status',
    type: 'boolean' as const,
    description: 'Enable or disable user access',
  },
]

export function UsersPage() {
  return (
    <CRUD
      resourceEndpoint="/api/users"
      schema={userSchema}
      fieldConfigs={userFieldConfigs}
      title="Users Management"
      createButtonText="Add New User"
      hasPagination={true}
    />
  )
}

// ========================================
// 2. INVOICE WITH PATIENT SELECT EXAMPLE
// ========================================

const invoiceSchema = yup.object({
  patientId: yup.string().required('Patient is required'),
  amount: yup.number().min(0, 'Amount must be positive').required('Amount is required'),
  description: yup.string().required('Description is required'),
  status: yup.string().oneOf(['pending', 'paid', 'overdue']).required('Status is required'),
  notes: yup.string(),
})

const invoiceFieldConfigs = [
  {
    name: 'patientId',
    label: 'Patient',
    type: 'patient-select' as const,
    placeholder: 'Select a patient',
    required: true,
  },
  {
    name: 'amount',
    label: 'Amount ($)',
    type: 'number' as const,
    placeholder: 'Enter amount',
    min: 0,
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'text' as const,
    placeholder: 'Enter invoice description',
    required: true,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: [
      { label: 'Pending', value: 'pending' },
      { label: 'Paid', value: 'paid' },
      { label: 'Overdue', value: 'overdue' },
    ],
    required: true,
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Additional notes (optional)',
    rows: 3,
  },
]

export function InvoicesPage() {
  return (
    <CRUD
      resourceEndpoint="/api/invoices"
      schema={invoiceSchema}
      fieldConfigs={invoiceFieldConfigs}
      title="Invoices Management"
      createButtonText="Create Invoice"
    />
  )
}

// ========================================
// 3. APPOINTMENTS WITH CUSTOM COLUMNS
// ========================================

import { ColumnDef } from '@tanstack/react-table'

const appointmentSchema = yup.object({
  patientId: yup.string().required('Patient is required'),
  appointmentDate: yup.date().required('Date is required'),
  appointmentTime: yup.string().required('Time is required'),
  treatmentType: yup.string().required('Treatment type is required'),
  status: yup.string().oneOf(['scheduled', 'completed', 'cancelled']).required(),
  notes: yup.string(),
})

const appointmentFieldConfigs = [
  {
    name: 'patientId',
    label: 'Patient',
    type: 'patient-select' as const,
    required: true,
  },
  {
    name: 'appointmentDate',
    label: 'Date',
    type: 'text' as const, // You might want to create a date picker field type
    placeholder: 'YYYY-MM-DD',
    required: true,
  },
  {
    name: 'appointmentTime',
    label: 'Time',
    type: 'text' as const,
    placeholder: 'HH:MM',
    required: true,
  },
  {
    name: 'treatmentType',
    label: 'Treatment Type',
    type: 'select' as const,
    options: [
      { label: 'Laser Treatment', value: 'laser' },
      { label: 'Skin Care', value: 'skincare' },
      { label: 'Consultation', value: 'consultation' },
    ],
    required: true,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: [
      { label: 'Scheduled', value: 'scheduled' },
      { label: 'Completed', value: 'completed' },
      { label: 'Cancelled', value: 'cancelled' },
    ],
    required: true,
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Additional notes',
    rows: 2,
  },
]

// Custom columns for appointments table
const appointmentColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'patientName',
    header: 'Patient',
  },
  {
    accessorKey: 'appointmentDate',
    header: 'Date',
    cell: ({ getValue }) => {
      return new Date(getValue() as string).toLocaleDateString()
    },
  },
  {
    accessorKey: 'appointmentTime',
    header: 'Time',
  },
  {
    accessorKey: 'treatmentType',
    header: 'Treatment',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ getValue }) => {
      const status = getValue() as string
      const statusColors = {
        scheduled: 'bg-blue-100 text-blue-800',
        completed: 'bg-green-100 text-green-800',
        cancelled: 'bg-red-100 text-red-800',
      }
      return (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[status as keyof typeof statusColors]}`}>
          {status?.charAt(0).toUpperCase() + status?.slice(1)}
        </span>
      )
    },
  },
]

export function AppointmentsPage() {
  return (
    <CRUD
      resourceEndpoint="/api/appointments"
      schema={appointmentSchema}
      fieldConfigs={appointmentFieldConfigs}
      tableColumns={appointmentColumns}
      title="Appointments Management"
      createButtonText="Schedule Appointment"
    />
  )
}

// ========================================
// 4. MATERIALS/INVENTORY EXAMPLE
// ========================================

const materialSchema = yup.object({
  name: yup.string().required('Material name is required'),
  category: yup.string().required('Category is required'),
  quantity: yup.number().min(0, 'Quantity cannot be negative').required('Quantity is required'),
  unit: yup.string().required('Unit is required'),
  minStock: yup.number().min(0, 'Minimum stock cannot be negative').required('Minimum stock is required'),
  price: yup.number().min(0, 'Price cannot be negative').required('Price is required'),
  description: yup.string(),
  isActive: yup.boolean(),
})

const materialFieldConfigs = [
  {
    name: 'name',
    label: 'Material Name',
    type: 'text' as const,
    placeholder: 'Enter material name',
    required: true,
  },
  {
    name: 'category',
    label: 'Category',
    type: 'select' as const,
    options: [
      { label: 'Laser Equipment', value: 'laser_equipment' },
      { label: 'Skincare Products', value: 'skincare_products' },
      { label: 'Medical Supplies', value: 'medical_supplies' },
      { label: 'Consumables', value: 'consumables' },
    ],
    required: true,
  },
  {
    name: 'quantity',
    label: 'Current Stock',
    type: 'number' as const,
    placeholder: 'Enter current quantity',
    min: 0,
    required: true,
  },
  {
    name: 'unit',
    label: 'Unit of Measure',
    type: 'select' as const,
    options: [
      { label: 'Pieces', value: 'pieces' },
      { label: 'Boxes', value: 'boxes' },
      { label: 'Bottles', value: 'bottles' },
      { label: 'Liters', value: 'liters' },
      { label: 'Kilograms', value: 'kg' },
    ],
    required: true,
  },
  {
    name: 'minStock',
    label: 'Minimum Stock Level',
    type: 'number' as const,
    placeholder: 'Enter minimum stock alert level',
    min: 0,
    required: true,
  },
  {
    name: 'price',
    label: 'Unit Price ($)',
    type: 'number' as const,
    placeholder: 'Enter price per unit',
    min: 0,
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Material description (optional)',
    rows: 3,
  },
  {
    name: 'isActive',
    label: 'Active Material',
    type: 'boolean' as const,
    description: 'Uncheck to disable this material from being used',
  },
]

export function MaterialsPage() {
  return (
    <CRUD
      resourceEndpoint="/api/materials"
      schema={materialSchema}
      fieldConfigs={materialFieldConfigs}
      title="Materials & Inventory"
      createButtonText="Add Material"
    />
  )
}

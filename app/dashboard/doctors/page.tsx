'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { DoctorsRepository } from '@/lib/repositories/doctors.repository'
import { usePageHeader } from '@/hooks/use-page-header'
import { Users } from 'lucide-react'
import { useTranslations } from 'next-intl'

// Define the validation schema for doctor data
const formSchema = yup.object({
  first_name: yup.string().required('First name is required'),
  last_name: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  phone_number: yup.string().required('Phone number is required'),
  license_number: yup.string().required('License number is required'),
  specialization: yup.string().required('Specialization is required'),
  address: yup.string().required('Address is required'),
  consultation_fee: yup.number().min(0, 'Consultation fee must be positive').required('Consultation fee is required'),
  status: yup.string().required('Status is required'),
  notes: yup.string(),
  clinic_ids: yup.array().of(yup.number()).default([]),
  medical_specialty_ids: yup.array().of(yup.number()).required('At least one medical specialty is required').min(1, 'At least one medical specialty is required'),
})

// Define the field configurations for the form
const formFieldsConfig = [
  // Personal Information
  {
    name: 'first_name',
    label: 'First Name',
    type: 'text' as const,
    placeholder: 'Enter first name',
    required: true,
  },
  {
    name: 'last_name',
    label: 'Last Name',
    type: 'text' as const,
    placeholder: 'Enter last name',
    required: true,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'text' as const,
    placeholder: 'Enter email address',
    required: true,
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password' as const,
    placeholder: 'Enter password',
    required: true,
  },
  {
    name: 'phone_number',
    label: 'Phone Number',
    type: 'text' as const,
    placeholder: 'Enter phone number',
    required: true,
  },
  
  // Professional Information
  {
    name: 'license_number',
    label: 'License Number',
    type: 'text' as const,
    placeholder: 'Enter license number',
    required: true,
  },
  {
    name: 'specialization',
    label: 'Specialization',
    type: 'text' as const,
    placeholder: 'Enter specialization',
    required: true,
  },
  {
    name: 'consultation_fee',
    label: 'Consultation Fee',
    type: 'number' as const,
    placeholder: 'Enter consultation fee',
    required: true,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    placeholder: 'Select status',
    required: true,
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
      { value: 'on_leave', label: 'On Leave' },
      { value: 'suspended', label: 'Suspended' },
    ],
  },
  
  // Contact Information
  {
    name: 'address',
    label: 'Address',
    type: 'textarea' as const,
    placeholder: 'Enter address',
    rows: 3,
    required: true,
  },
  
  // Additional Information
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter doctor notes (optional)',
    rows: 4,
  },
  
  // Related Entities
  {
    name: 'clinic_ids',
    label: 'Clinics',
    type: 'clinic-multi-select' as const,
    placeholder: 'Select clinics',
    required: false,
  },
  {
    name: 'medical_specialty_ids',
    label: 'Medical Specialties',
    type: 'medical-specialty-multi-select' as const,
    placeholder: 'Select medical specialties',
    required: true,
  },
]

// Define the field configurations for the form
const viewFieldsConfig = [
  // Personal Information
  {
    name: 'first_name',
    label: 'First Name',
    type: 'text' as const,
    placeholder: 'Enter first name',
    required: true,
  },
  {
    name: 'last_name',
    label: 'Last Name',
    type: 'text' as const,
    placeholder: 'Enter last name',
    required: true,
  },
  {
    name: 'phone_number',
    label: 'Phone Number',
    type: 'text' as const,
    placeholder: 'Enter phone number',
    required: true,
  },
  
  // Professional Information
  {
    name: 'license_number',
    label: 'License Number',
    type: 'text' as const,
    placeholder: 'Enter license number',
    required: true,
  },
  {
    name: 'specialization',
    label: 'Specialization',
    type: 'text' as const,
    placeholder: 'Enter specialization',
    required: true,
  },
  {
    name: 'consultation_fee',
    label: 'Consultation Fee',
    type: 'number' as const,
    placeholder: 'Enter consultation fee',
    required: true,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    placeholder: 'Select status',
    required: true,
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
      { value: 'on_leave', label: 'On Leave' },
      { value: 'suspended', label: 'Suspended' },
    ],
  },
  
  // Contact Information
  {
    name: 'address',
    label: 'Address',
    type: 'textarea' as const,
    placeholder: 'Enter address',
    rows: 3,
    required: true,
  },
  
  // Additional Information
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter doctor notes (optional)',
    rows: 4,
  },
  
  // Related Entities
  {
    name: 'clinics',
    label: 'Clinics',
    type: 'clinic-multi-select' as const,
    placeholder: 'Select clinics',
    required: false
  },
  {
    name: 'medical_specialties',
    label: 'Medical Specialties',
    type: 'medical-specialty-multi-select' as const,
    placeholder: 'Select medical specialties',
    required: true
  },
]

// Define custom table columns for doctors
const tableColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'first_name',
    header: 'First Name',
  },
  {
    accessorKey: 'last_name',
    header: 'Last Name',
  },
  {
    accessorKey: 'phone_number',
    header: 'Phone',
  },
  {
    accessorKey: 'license_number',
    header: 'License Number',
  },
  {
    accessorKey: 'specialization',
    header: 'Specialization',
  },
  {
    accessorKey: 'consultation_fee',
    header: 'Fee',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `$${value}` : '-'
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ getValue }) => {
      const value = getValue()
      const statusColors = {
        active: 'text-green-600',
        inactive: 'text-red-600',
        on_leave: 'text-yellow-600',
        suspended: 'text-red-800',
      }
      const statusLabels = {
        active: 'Active',
        inactive: 'Inactive',
        on_leave: 'On Leave',
        suspended: 'Suspended',
      }
      return (
        <span className={statusColors[value as keyof typeof statusColors] || ''}>
          {statusLabels[value as keyof typeof statusLabels] || value}
        </span>
      )
    },
  }
]

export default function Doctors() {
  const t = useTranslations('pages');
  usePageHeader(Users, t('doctors'));

  return (
    <CRUD
      resourceEndpoint="doctors"
      schema={formSchema}
      fieldConfigs={formFieldsConfig}
      viewFieldConfigs={viewFieldsConfig}
      tableColumns={tableColumns}
      title="Doctors Management"
      createButtonText="Add New Doctor"
      hasPagination={true}
      useRepo={() => new DoctorsRepository()}
      hasSearch={false}
      searchPlaceholder="Search doctors by name, email, or license number..."
      mapItemData={(item) => ({
        ...item,
        clinic_ids: item.clinics.map((clinic: any) => clinic.id),
        medical_specialty_ids: item.medical_specialties.map((specialty: any) => specialty.id),
      })}
    />
  )
}

'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Link, Unlink, UserCheck } from 'lucide-react'
import { usePageHeader } from '@/hooks/use-page-header'
import { useTranslations } from 'next-intl'
import CRUD from '@/components/widgets/crud'
import { staffRepository } from '@/lib/repositories'
import { Staff } from '@/types'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import StaffLinkUserDialog from '@/components/hr/StaffLinkUserDialog'

// Define the validation schema for staff data
const staffSchema = yup.object({
  first_name: yup.string().required('First name is required'),
  last_name: yup.string().required('Last name is required'),
  age: yup.number().min(18, 'Age must be at least 18').max(100, 'Age must be less than 100').required('Age is required'),
  gender: yup.string().oneOf(['M', 'F'], 'Gender must be M or F').required('Gender is required'),
  marital_status: yup.string().required('Marital status is required'),
  job_title: yup.string().required('Job title is required'),
  join_date: yup.string().required('Join date is required'),
  national_id: yup.string().required('National ID is required'),
  salary: yup.number().min(0, 'Salary must be positive').required('Salary is required'),
  annual_leave_balance: yup.number().min(0, 'Annual leave balance must be positive').required('Annual leave balance is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().required('Phone is required'),
  address: yup.string().required('Address is required'),
  active_status: yup.boolean().default(true),
})

// Define the field configurations for the form
const staffFieldConfigs = [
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
    name: 'age',
    label: 'Age',
    type: 'number' as const,
    placeholder: 'Enter age',
    required: true,
  },
  {
    name: 'gender',
    label: 'Gender',
    type: 'select' as const,
    placeholder: 'Select gender',
    required: true,
    options: [
      { value: 'M', label: 'Male' },
      { value: 'F', label: 'Female' }
    ]
  },
  {
    name: 'marital_status',
    label: 'Marital Status',
    type: 'select' as const,
    placeholder: 'Select marital status',
    required: true,
    options: [
      { value: 'single', label: 'Single' },
      { value: 'married', label: 'Married' },
      { value: 'divorced', label: 'Divorced' },
      { value: 'widowed', label: 'Widowed' }
    ]
  },
  {
    name: 'national_id',
    label: 'National ID',
    type: 'text' as const,
    placeholder: 'Enter national ID',
    required: true,
  },
  
  // Contact Information
  {
    name: 'email',
    label: 'Email',
    type: 'text' as const,
    placeholder: 'Enter email address',
    required: true,
  },
  {
    name: 'phone',
    label: 'Phone',
    type: 'text' as const,
    placeholder: 'Enter phone number',
    required: true,
  },
  {
    name: 'address',
    label: 'Address',
    type: 'textarea' as const,
    placeholder: 'Enter address',
    rows: 3,
    required: true,
  },
  
  // Job Information
  {
    name: 'job_title',
    label: 'Job Title',
    type: 'text' as const,
    placeholder: 'Enter job title',
    required: true,
  },
  {
    name: 'join_date',
    label: 'Join Date',
    type: 'date' as const,
    placeholder: 'Select join date',
    required: true,
  },
  {
    name: 'salary',
    label: 'Salary',
    type: 'number' as const,
    placeholder: 'Enter salary',
    required: true,
  },
  {
    name: 'annual_leave_balance',
    label: 'Annual Leave Balance',
    type: 'number' as const,
    placeholder: 'Enter annual leave balance',
    required: true,
  },
  {
    name: 'active_status',
    label: 'Active Status',
    type: 'boolean' as const,
    description: 'Mark if staff member is currently active',
  },
]

// Define custom table columns for staff
const staffColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'first_name',
    header: 'First Name',
  },
  {
    accessorKey: 'last_name',
    header: 'Last Name',
  },
  {
    accessorKey: 'job_title',
    header: 'Job Title',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
  },
  {
    accessorKey: 'gender',
    header: 'Gender',
    cell: ({ getValue }) => {
      const value = getValue()
      return value === 'M' ? 'Male' : value === 'F' ? 'Female' : '-'
    },
  },
  {
    accessorKey: 'join_date',
    header: 'Join Date',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? new Date(value).toLocaleDateString() : '-'
    },
  },
  {
    accessorKey: 'user_id',
    header: 'User Link',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? (
        <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Linked
        </span>
      ) : (
        <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
          Not Linked
        </span>
      )
    },
  },
  {
    accessorKey: 'active_status',
    header: 'Status',
    cell: ({ getValue }) => {
      const value = getValue()
      return (
        <span className={`px-2 py-1 rounded-full text-xs ${
          value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      )
    },
  },
]

export default function StaffManagement() {
  const router = useRouter()
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(UserCheck, t('hr_staff'))
  
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null)

  const handleViewStaff = (staff: Staff) => {
    router.push(`/dashboard/hr/staff/${staff.id}`)
  }

  const handleLinkSuccess = () => {
    // The CRUD component will automatically refresh the data
    setLinkDialogOpen(false)
    setSelectedStaff(null)
  }

  return (
    <>
      <CRUD
        resourceEndpoint="hr/staff"
        schema={staffSchema}
        fieldConfigs={staffFieldConfigs}
        tableColumns={staffColumns}
        title="Staff Management"
        createButtonText="Add New Staff Member"
        hasPagination
        hasSearch={false}
        useRepo={() => staffRepository}
        onView={handleViewStaff}
        preventDefaultOnView
      />
      
      <StaffLinkUserDialog
        open={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
        staff={selectedStaff}
        onSuccess={handleLinkSuccess}
      />
    </>
  )
}

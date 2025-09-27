'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Calendar } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'

// Define the validation schema for staff data
const schema = yup.object({
  name: yup.string().required('Name is required'),
  is_paid: yup.boolean().default(false),
})

// Define the field configurations for the form
const fieldConfig = [
  // Personal Information
  {
    name: 'name',
    label: 'Name',
    type: 'text' as const,
    placeholder: 'Enter type name',
    required: true,
  },
  {
    name: 'is_paid',
    label: 'Paid',
    type: 'boolean' as const,
    description: 'Mark if leave type is paid',
  },
]

// Define custom table columns for staff
const tableColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'is_paid',
    header: 'Paid',
    cell: ({ getValue }) => {
      const value = getValue()
      return (
        <span className={`px-2 py-1 rounded-full text-xs ${
          value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value ? 'Paid' : 'Unpaid'}
        </span>
      )
    },
  },
]

export default function LeaveTypes() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(Calendar, t('hr_leave_types'))

  return (
    <CRUD
      resourceEndpoint="hr/leave-types"
      schema={schema}
      fieldConfigs={fieldConfig}
      tableColumns={tableColumns}
      title="Leave Types"
      createButtonText="Add New Leave Type"
      hasPagination
      hasSearch={false}
    />
  )
}

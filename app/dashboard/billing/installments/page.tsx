'use client'

import React from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Calendar } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types/permissions.enum'
import { installmentsRepository } from '@/lib/repositories'
import { Installment } from '@/types/billing'
import { ColumnDef } from '@tanstack/react-table'

const installmentSchema = yup.object({
  installment_plan_id: yup.number().required('Installment plan is required'),
  installment_number: yup.number().positive('Installment number must be positive').required('Installment number is required'),
  amount: yup.number().positive('Amount must be positive').required('Amount is required'),
  due_date: yup.date().required('Due date is required'),
  status: yup.string().oneOf(['pending', 'paid', 'overdue']).required('Status is required'),
})

const installmentFieldConfigs: CrudFieldProps[] = [
  {
    name: 'installment_plan_id',
    label: 'Installment Plan',
    type: 'select' as const,
    placeholder: 'Select installment plan',
    required: true,
    endpoint: 'billing/installment-plans',
    displayField: 'plan_name',
    valueField: 'id',
    searchable: true,
  },
  {
    name: 'installment_number',
    label: 'Installment Number',
    type: 'number' as const,
    placeholder: 'Enter installment number',
    required: true,
    min: 1
  },
  {
    name: 'amount',
    label: 'Amount',
    type: 'number' as const,
    placeholder: 'Enter installment amount',
    required: true,
    step: '0.01'
  },
  {
    name: 'due_date',
    label: 'Due Date',
    type: 'date' as const,
    placeholder: 'Select due date',
    required: true
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    placeholder: 'Select status',
    required: true,
    options: [
      { value: 'pending', label: 'Pending' },
      { value: 'paid', label: 'Paid' },
      { value: 'overdue', label: 'Overdue' }
    ]
  }
]

const viewFieldConfigs = [
  {
    name: 'installment_number',
    label: 'Installment Number',
    type: 'number' as const,
  },
  {
    name: 'installment_plan',
    label: 'Installment Plan',
    type: 'text' as const,
  },
  {
    name: 'amount',
    label: 'Amount',
    type: 'number' as const,
  },
  {
    name: 'paid_amount',
    label: 'Paid Amount',
    type: 'number' as const,
  },
  {
    name: 'remaining_amount',
    label: 'Remaining Amount',
    type: 'number' as const,
  },
  {
    name: 'due_date',
    label: 'Due Date',
    type: 'date' as const,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'text' as const,
  },
  {
    name: 'created_at',
    label: 'Created Date',
    type: 'date' as const,
  }
]

const columns: ColumnDef<Installment>[] = [
  {
    accessorKey: 'installment_number',
    header: 'Installment #',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `#${value}` : '-'
    }
  },
  {
    accessorKey: 'installment_plan',
    header: 'Plan',
    cell: ({ getValue }) => {
      const plan = getValue()
      return plan?.plan_name || '-'
    }
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `$${Number(value).toFixed(2)}` : '-'
    }
  },
  {
    accessorKey: 'paid_amount',
    header: 'Paid',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `$${Number(value).toFixed(2)}` : '$0.00'
    }
  },
  {
    accessorKey: 'remaining_amount',
    header: 'Remaining',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `$${Number(value).toFixed(2)}` : '-'
    }
  },
  {
    accessorKey: 'due_date',
    header: 'Due Date',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? new Date(value).toLocaleDateString() : '-'
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? value.charAt(0).toUpperCase() + value.slice(1) : '-'
    }
  },
  {
    accessorKey: 'created_at',
    header: 'Created Date',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? new Date(value).toLocaleDateString() : '-'
    }
  }
]

export default function InstallmentsPage() {
  const t = useTranslations('pages')
  
  usePageHeader(Calendar, 'Installments Management')

  return (
    <CRUD
      resourceEndpoint="billing/installments"
      schema={installmentSchema}
      fieldConfigs={installmentFieldConfigs}
      viewFieldConfigs={viewFieldConfigs}
      tableColumns={columns}
      title="Installments"
      description="Manage installment payments and schedules"
      createButtonText="Create Installment"
      hasPagination={true}
      hasSearch={true}
      searchPlaceholder="Search by installment number, plan name, or status..."
      useRepo={() => installmentsRepository}
      createPermission={UserPermission.BILLING_INSTALLMENTS_CREATE}
      updatePermission={UserPermission.BILLING_INSTALLMENTS_UPDATE}
      deletePermission={UserPermission.BILLING_INSTALLMENTS_DELETE}
      viewPermission={UserPermission.BILLING_INSTALLMENTS_READ}
    />
  )
}

'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { CreditCard } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types/permissions.enum'
import { paymentsRepository } from '@/lib/repositories'
import { Payment } from '@/types/billing'
import { ColumnDef } from '@tanstack/react-table'

const paymentSchema = yup.object({
  invoice_id: yup.number().required('Invoice is required'),
  amount: yup.number().positive('Amount must be positive').required('Amount is required'),
  payment_method: yup.string().oneOf(['cash', 'card', 'bank_transfer']).required('Payment method is required'),
  clinic_id: yup.number().required('Clinic is required'),
  notes: yup.string(),
})

const paymentFieldConfigs = [
  {
    name: 'invoice_id',
    label: 'Invoice',
    type: 'select' as const,
    placeholder: 'Select invoice',
    required: true,
    endpoint: 'billing/invoices',
    displayField: 'number',
    valueField: 'id',
    searchable: true,
  },
  {
    name: 'amount',
    label: 'Amount',
    type: 'number' as const,
    placeholder: 'Enter payment amount',
    required: true,
    step: '0.01'
  },
  {
    name: 'payment_method',
    label: 'Payment Method',
    type: 'select' as const,
    placeholder: 'Select payment method',
    required: true,
    options: [
      { value: 'cash', label: 'Cash' },
      { value: 'card', label: 'Card' },
      { value: 'bank_transfer', label: 'Bank Transfer' }
    ]
  },
  {
    name: 'clinic_id',
    label: 'Clinic',
    type: 'select' as const,
    placeholder: 'Select clinic',
    required: true,
    endpoint: 'clinics',
    displayField: 'name',
    valueField: 'id',
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter payment notes',
    rows: 3,
  }
]

const viewFieldConfigs = [
  {
    name: 'invoice',
    label: 'Invoice',
    type: 'text' as const,
  },
  {
    name: 'amount',
    label: 'Amount',
    type: 'number' as const,
  },
  {
    name: 'payment_method',
    label: 'Payment Method',
    type: 'text' as const,
  },
  {
    name: 'clinic_id',
    label: 'Clinic',
    type: 'text' as const,
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'text' as const,
  },
  {
    name: 'created_at',
    label: 'Payment Date',
    type: 'date' as const,
  }
]

const columns: ColumnDef<Payment>[] = [
  {
    accessorKey: 'invoice',
    header: 'Invoice',
    cell: ({ getValue }) => {
      const invoice = getValue()
      return invoice ? `#${invoice.number}` : 'N/A'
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
    accessorKey: 'payment_method',
    header: 'Payment Method',
    cell: ({ getValue }) => {
      const value = getValue()
      const methods = {
        'cash': 'Cash',
        'card': 'Card',
        'bank_transfer': 'Bank Transfer'
      }
      return methods[value as keyof typeof methods] || value || '-'
    }
  },
  {
    accessorKey: 'clinic',
    header: 'Clinic',
    cell: ({ getValue }) => {
      const clinic = getValue()
      return clinic?.name || '-'
    }
  },
  {
    accessorKey: 'notes',
    header: 'Notes',
    cell: ({ getValue }) => {
      const value = getValue()
      return value || '-'
    }
  },
  {
    accessorKey: 'created_at',
    header: 'Payment Date',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? new Date(value).toLocaleDateString() : '-'
    }
  }
]

export default function PaymentsPage() {
  const t = useTranslations('pages')
  
  usePageHeader(CreditCard, 'Payments Management')

  return (
    <CRUD
      resourceEndpoint="billing/payments"
      schema={paymentSchema}
      fieldConfigs={paymentFieldConfigs}
      viewFieldConfigs={viewFieldConfigs}
      tableColumns={columns}
      title="Payments"
      description="Track and manage payment transactions"
      createButtonText="Record Payment"
      hasPagination={true}
      hasSearch={true}
      searchPlaceholder="Search by invoice number, payment method, or notes..."
      useRepo={() => paymentsRepository}
      createPermission={UserPermission.BILLING_PAYMENTS_CREATE}
      updatePermission={UserPermission.BILLING_PAYMENTS_UPDATE}
      deletePermission={UserPermission.BILLING_PAYMENTS_DELETE}
      viewPermission={UserPermission.BILLING_PAYMENTS_READ}
    />
  )
}

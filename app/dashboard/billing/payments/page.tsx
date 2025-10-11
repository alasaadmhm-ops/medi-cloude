'use client'

import React, { useMemo } from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { CreditCard } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types/permissions.enum'
import { paymentsRepository } from '@/lib/repositories'
import { Payment } from '@/types/billing'
import { ColumnDef } from '@tanstack/react-table'
import { useCurrency } from '@/hooks/use-currency'
import PaymentMethodSelector from '@/components/billing/PaymentMethodSelector'
import moment from '@/lib/moment'

const paymentSchema = yup.object({
  invoice_id: yup.number().required('Invoice is required'),
  amount: yup.number().positive('Amount must be positive').required('Amount is required'),
  payment_method: yup.string().oneOf(['cash', 'online', 'tabby', 'card']).required('Payment method is required'),
  notes: yup.string(),
})

const paymentFieldConfigs: CrudFieldProps[] = [
  {
    name: 'invoice_id',
    label: 'Invoice',
    type: 'invoice-select' as const,
    placeholder: 'Select invoice',
    required: true
  },
  {
    name: 'amount',
    label: 'Amount',
    type: 'money' as const,
    placeholder: 'Enter payment amount',
    required: true
  },
  {
    name: 'payment_method',
    label: 'Payment Method',
    type: 'custom' as const,
    required: true,
    component: PaymentMethodSelector
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter payment notes',
    rows: 3,
  }
]

const viewFieldConfigs: CrudFieldProps[] = [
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

export default function PaymentsPage() {
  const t = useTranslations('pages')
  const { formatCurrency } = useCurrency()
  
  usePageHeader(CreditCard, 'Payments Management')

  const columns: ColumnDef<Payment>[] = useMemo(() => [
    {
      accessorKey: 'invoice',
      header: 'Invoice',
      cell: ({ getValue }) => {
        const invoice = getValue() as any
        return invoice ? `#${invoice.number}` : 'N/A'
      }
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return value ? formatCurrency(value) : '-'
      }
    },
    {
      accessorKey: 'payment_method',
      header: 'Payment Method',
      cell: ({ getValue }) => {
        const value = getValue() as any
        const methods = {
          'cash': 'Cash',
          'online': 'Online',
          'tabby': 'Tabby',
          'card': 'Card'
        }
        return methods[value as keyof typeof methods] || value || '-'
      }
    },
    {
      accessorKey: 'clinic',
      header: 'Clinic',
      cell: ({ getValue }) => {
        const clinic = getValue() as any
        return clinic?.name || '-'
      }
    },
    {
      accessorKey: 'notes',
      header: 'Notes',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return value || '-'
      }
    },
    {
      accessorKey: 'created_at',
      header: 'Payment Date',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return moment(value).isValid() ? moment(value).format('DD/MM/YYYY') : '-'
      }
    }
  ], [formatCurrency])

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
      // createPermission={UserPermission.BILLING_PAYMENTS_CREATE}
      // updatePermission={UserPermission.BILLING_PAYMENTS_UPDATE}
      // deletePermission={UserPermission.BILLING_PAYMENTS_DELETE}
      viewPermission={UserPermission.BILLING_PAYMENTS_READ}
    />
  )
}

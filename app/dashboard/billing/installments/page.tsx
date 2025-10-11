'use client'

import React, { useMemo } from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Calendar } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types/permissions.enum'
import { installmentsRepository } from '@/lib/repositories'
import { Installment } from '@/types/billing'
import { ColumnDef } from '@tanstack/react-table'
import { useCurrency } from '@/hooks/use-currency'
import { Badge } from '@/components/ui/badge'
import moment from '@/lib/moment'

// Empty schema since we don't allow create/update
const installmentSchema = yup.object({})

// Empty field configs since we don't allow create/update
const installmentFieldConfigs: CrudFieldProps[] = []

const viewFieldConfigs: CrudFieldProps[] = [
  {
    name: 'id',
    label: 'Installment ID',
    type: 'number' as const,
  },
  {
    name: 'installment_plan.invoice_number',
    label: 'Invoice',
    type: 'text' as const,
  },
  {
    name: 'due_date',
    label: 'Due Date',
    type: 'date' as const,
  },
  {
    name: 'amount_due',
    label: 'Amount Due',
    type: 'number' as const,
  },
  {
    name: 'penalty_amount',
    label: 'Penalty Amount',
    type: 'number' as const,
  },
  {
    name: 'total_amount_due',
    label: 'Total Due (inc. Penalty)',
    type: 'number' as const,
  },
  {
    name: 'amount_paid',
    label: 'Amount Paid',
    type: 'number' as const,
  },
  {
    name: 'remaining_amount',
    label: 'Remaining',
    type: 'number' as const,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'text' as const,
  },
  {
    name: 'paid_at',
    label: 'Paid At',
    type: 'date' as const,
  }
]

export default function InstallmentsPage() {
  const t = useTranslations('pages')
  const { formatCurrency } = useCurrency()
  
  usePageHeader(Calendar, 'Installments Management')

  const getStatusBadge = (status: string, isOverdue: boolean) => {
    if (status === 'done') {
      return <Badge variant="default" className="bg-green-500">Done</Badge>
    }
    if (status === 'delayed' || isOverdue) {
      return <Badge variant="destructive">Overdue</Badge>
    }
    return <Badge variant="secondary">Pending</Badge>
  }

  const columns: ColumnDef<Installment>[] = useMemo(() => [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ getValue }) => {
        const value = getValue()
        return `#${value}`
      }
    },
    {
      accessorKey: 'installment_plan',
      header: 'Invoice',
      cell: ({ getValue }) => {
        const plan = getValue() as any
        return plan?.invoice_number ? `${plan.invoice_number}` : '-'
      }
    },
    {
      accessorKey: 'due_date',
      header: 'Due Date',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return moment(value).isValid() ? moment(value).format('DD/MM/YYYY') : '-'
      }
    },
    {
      accessorKey: 'amount_due',
      header: 'Amount Due',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return formatCurrency(value || 0)
      }
    },
    {
      accessorKey: 'penalty_amount',
      header: 'Penalty',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return value > 0 ? (
          <span className="text-red-600 font-medium">{formatCurrency(value)}</span>
        ) : (
          <span className="text-muted-foreground">-</span>
        )
      }
    },
    {
      accessorKey: 'total_amount_due',
      header: 'Total Due',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return <span className="font-medium">{formatCurrency(value || 0)}</span>
      }
    },
    {
      accessorKey: 'amount_paid',
      header: 'Paid',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return formatCurrency(value || 0)
      }
    },
    {
      accessorKey: 'remaining_amount',
      header: 'Remaining',
      cell: ({ getValue }) => {
        const value = getValue() as any
        return value > 0 ? (
          <span className="text-orange-600 font-medium">{formatCurrency(value)}</span>
        ) : (
          <span className="text-green-600">Paid</span>
        )
      }
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        const isOverdue = (row.original as any).is_overdue
        return getStatusBadge(status, isOverdue)
      }
    }
  ], [formatCurrency])

  return (
    <CRUD
      resourceEndpoint="billing/installments"
      schema={installmentSchema}
      fieldConfigs={installmentFieldConfigs}
      viewFieldConfigs={viewFieldConfigs}
      tableColumns={columns}
      title="Installments"
      description="View and track installment payment schedules. Installments are automatically created with invoice installment plans."
      hasPagination={true}
      hasSearch={true}
      searchPlaceholder="Search by invoice number or status..."
      useRepo={() => installmentsRepository}
      viewPermission={UserPermission.BILLING_INSTALLMENTS_READ}
      // Installments are created automatically, so no create/edit/delete
      disableCreate={true}
      disableUpdate={true}
      disableDelete={true}
    />
  )
}

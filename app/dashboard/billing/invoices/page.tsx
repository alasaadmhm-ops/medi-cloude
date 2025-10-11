'use client'

import React, { useState, useMemo } from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Receipt, FileText, FileCode } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types/permissions.enum'
import { invoicesRepository } from '@/lib/repositories'
import { Invoice } from '@/types/billing'
import { ColumnDef } from '@tanstack/react-table'
import { money } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import Cookies from 'js-cookie'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const invoiceSchema = yup.object({
  patient_id: yup.number().required('Patient is required'),
  clinic_id: yup.number().required('Clinic is required'),
  payment_type: yup.string().oneOf(['cash', 'installment']).required('Payment type is required'),
  total_amount: yup.number().positive('Total amount must be positive').required('Total amount is required'),
})

const invoiceFieldConfigs: CrudFieldProps[] = [
  {
    name: 'patient_id',
    label: 'Patient',
    type: 'patient-select' as const,
    placeholder: 'Select patient',
    required: true
  },
  {
    name: 'clinic_id',
    label: 'Clinic',
    type: 'clinic-select' as const,
    placeholder: 'Select clinic',
    required: true
  },
  {
    name: 'payment_type',
    label: 'Payment Type',
    type: 'select' as const,
    placeholder: 'Select payment type',
    required: true,
    options: [
      { value: 'cash', label: 'Cash Payment' },
      { value: 'installment', label: 'Installment Plan' }
    ]
  },
  {
    name: 'total_amount',
    label: 'Total Amount',
    type: 'number' as const,
    placeholder: 'Enter total amount',
    required: true
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    placeholder: 'Select status',
    options: [
      { value: 'open', label: 'Open' },
      { value: 'paid', label: 'Paid' },
      { value: 'overdue', label: 'Overdue' },
      { value: 'cancelled', label: 'Cancelled' }
    ]
  }
]

const viewFieldConfigs: CrudFieldProps[] = [
  {
    name: 'number',
    label: 'Invoice Number',
    type: 'text' as const,
  },
  {
    name: 'payment_type',
    label: 'Payment Type',
    type: 'text' as const,
  },
  {
    name: 'total_amount',
    label: 'Total Amount',
    type: 'custom' as const,
    component: ({ value }) => {
      return <div className='text-right'>{money(value.amounts.final_amount)}</div>
    },
  },
  {
    name: 'paid_amount',
    label: 'Paid Amount',
    type: 'custom' as const,
    component: ({ value }) => {
      return <div className='text-right'>{money(value.amounts.paid_amount)}</div>
    },
  },
  {
    name: 'remaining_amount',
    label: 'Remaining Amount',
    type: 'custom' as const,
    component: ({ value }) => {
      return <div className='text-right'>{money(value.amounts.outstanding_balance)}</div>
    },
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

const columns: ColumnDef<Invoice>[] = [
  {
    accessorKey: 'number',
    header: 'Invoice #',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `#${value}` : '-'
    }
  },
  {
    accessorKey: 'patient',
    header: 'Patient',
    cell: ({ getValue }) => {
      const patient = getValue() as any
      return patient ? patient.name : 'N/A'
    }
  },
  {
    accessorKey: 'clinic',
    header: 'Clinic',
    cell: ({ getValue }) => {
      const clinic = getValue() as any
      return clinic?.name || 'N/A'
    }
  },
  {
    accessorKey: 'payment_type',
    header: 'Payment Type',
    cell: ({ getValue }) => {
      const value = getValue()
      return value === 'cash' ? 'Cash' : value === 'installment' ? 'Installment' : value
    }
  },
  {
    accessorKey: 'amounts.final_amount',
    header: 'Total Amount',
    cell: ({ getValue }) => {
      const value = getValue() as any
      return money(value)
    }
  },
  {
    accessorKey: 'amounts.paid_amount',
    header: 'Paid Amount',
    cell: ({ getValue }) => {
      const value = getValue() as any
      return money(value)
    }
  },
  {
    accessorKey: 'amounts.outstanding_balance',
    header: 'Remaining',
    cell: ({ getValue }) => {
      const value = getValue() as any
      return value ? money(value) : '-'
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ getValue }) => {
      const value = getValue() as any
      return value ? value.charAt(0).toUpperCase() + value.slice(1) : '-'
    }
  },
  {
    accessorKey: 'created_at',
    header: 'Created Date',
    cell: ({ getValue }) => {
      const value = getValue() as any
      return value ? new Date(value).toLocaleDateString() : '-'
    }
  }
]


export default function InvoicesPage() {
  const t = useTranslations('pages')
  const [isDownloading, setIsDownloading] = useState(false)
  const [paymentTypeFilter, setPaymentTypeFilter] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  
  usePageHeader(Receipt, 'Invoices Management')

  // Compute filters object based on selected filters
  const filters = useMemo(() => {
    const filterObj: Record<string, string> = {}
    if (paymentTypeFilter) filterObj.payment_type = paymentTypeFilter
    if (statusFilter) filterObj.status = statusFilter
    return filterObj
  }, [paymentTypeFilter, statusFilter])

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    return paymentTypeFilter || statusFilter
  }, [paymentTypeFilter, statusFilter])

  // Clear all filters
  const clearAllFilters = () => {
    setPaymentTypeFilter('')
    setStatusFilter('')
  }

  // Filters component to render next to search
  const filtersComponent = useMemo(() => (
    <>
      <div className="sm:w-48">
        <Select
          value={paymentTypeFilter || 'all'}
          onValueChange={(value) => setPaymentTypeFilter(value === 'all' ? '' : value)}
        >
          <SelectTrigger className='w-full'>
            <SelectValue placeholder="Payment Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="direct">Direct</SelectItem>
            <SelectItem value="installment">Installment</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="sm:w-48">
        <Select
          value={statusFilter || 'all'}
          onValueChange={(value) => setStatusFilter(value === 'all' ? '' : value)}
        >
          <SelectTrigger className='w-full'>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearAllFilters}
          className="whitespace-nowrap"
        >
          Clear Filters
        </Button>
      )}
    </>
  ), [paymentTypeFilter, statusFilter, hasActiveFilters])

  const handleDownload = async (invoiceId: number, format: 'pdf' | 'html') => {
    setIsDownloading(true)
    
    try {
      const baseURL = process.env.NEXT_PUBLIC_API_URL || '/api'
      const url = `${baseURL}/billing/invoices/${invoiceId}/download?format=${format}`
      const token = Cookies.get('auth_token')
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        }
      })

      if (response.ok) {        
        const blob = await response.blob()
        
        let filename = `invoice_${invoiceId}.${format}`
        const contentDisposition = response.headers.get('Content-Disposition')
        if (contentDisposition) {
          const filenameMatch = contentDisposition.match(/filename="?(.+?)"?$/i)
          if (filenameMatch && filenameMatch[1]) {
            filename = filenameMatch[1]
          }
        }
        
        const a = document.createElement('a')
        const objectUrl = URL.createObjectURL(blob)
        a.href = objectUrl
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(objectUrl)
        
        toast.success('Invoice downloaded successfully!')
      } else {
        let errorMessage = 'Failed to download invoice'
        try {
          const errorData = await response.json()
          errorMessage = errorData.message || errorMessage
        } catch {
          errorMessage = response.statusText || errorMessage
        }
        toast.error(errorMessage)
      }
    } catch (error) {
      console.error('Download error:', error)
      toast.error('An unexpected error occurred during download')
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <CRUD
      resourceEndpoint="billing/invoices"
      schema={invoiceSchema}
      fieldConfigs={invoiceFieldConfigs}
      viewFieldConfigs={viewFieldConfigs}
      tableColumns={columns}
      title="Invoices"
      description="Manage patient invoices, payments, and billing records"
      createButtonText="Create Invoice"
      hasPagination={true}
      hasSearch={true}
      searchPlaceholder="Search by Invoice ID or patient name..."
      filters={filters}
      filtersComponent={filtersComponent}
      useRepo={() => invoicesRepository}
      createPermission={UserPermission.BILLING_INVOICES_CREATE}
      updatePermission={UserPermission.BILLING_INVOICES_UPDATE}
      deletePermission={UserPermission.BILLING_INVOICES_DELETE}
      viewPermission={UserPermission.BILLING_INVOICES_READ}
      customActions={(invoice) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDownload(invoice.id, 'pdf')}
            disabled={isDownloading}
            className="h-8 w-8 p-0"
            title="Download PDF"
          >
            <FileText className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDownload(invoice.id, 'html')}
            disabled={isDownloading}
            className="h-8 w-8 p-0"
            title="Download HTML"
          >
            <FileCode className="h-4 w-4" />
          </Button>
        </>
      )}
    />
  )
}

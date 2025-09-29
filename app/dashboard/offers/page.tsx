'use client'

import React from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Percent } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { Switch } from '@/components/ui/switch'
import { offersRepository } from '@/lib/repositories/offers.repository'
import { UserPermission } from '@/types'

// Define the validation schema for offer data
const offerSchema = yup.object({
  name: yup.string().required('Name is required'),
  percentage: yup.number()
    .min(0, 'Percentage must be at least 0')
    .max(100, 'Percentage must be at most 100')
    .nullable(),
  flat: yup.number()
    .min(0, 'Flat amount must be at least 0')
    .nullable(),
  from_date: yup.string().required('From date is required'),
  to_date: yup.string()
    .required('To date is required')
    .test('is-after-from', 'To date must be after from date', function(value) {
      const { from_date } = this.parent
      if (!value || !from_date) return true
      return new Date(value) >= new Date(from_date)
    }),
  procedure_id: yup.string().nullable(),
  items_category_id: yup.number().nullable(),
  item_id: yup.number().nullable(),
}).test('percentage-or-flat', 'Either percentage or flat amount must be provided', function(value) {
  const { percentage, flat } = value
  return (percentage !== null && percentage !== undefined && percentage > 0) || (flat !== null && flat !== undefined && flat > 0)
})

// Define the field configurations for the form
const offerFieldConfigs: CrudFieldProps[] = [
  {
    name: 'name',
    label: 'Offer Name',
    type: 'text' as const,
    placeholder: 'Enter offer name',
    required: true,
  },
  {
    name: 'percentage',
    label: 'Percentage (%)',
    type: 'number' as const,
    placeholder: 'Enter percentage (1-100)',
    min: 1,
    max: 100,
    required: false,
    defaultValue: null,
  },
  {
    name: 'flat',
    label: 'Flat Amount',
    type: 'number' as const,
    placeholder: 'Enter flat amount',
    min: 0,
    required: false,
    defaultValue: null,
  },
  {
    name: 'from_date',
    label: 'From Date',
    type: 'date' as const,
    placeholder: 'Select start date',
    required: true,
  },
  {
    name: 'to_date',
    label: 'To Date',
    type: 'date' as const,
    placeholder: 'Select end date',
    required: true,
  },
  {
    name: 'procedure_id',
    label: 'Procedure',
    type: 'procedure-select' as const,
    placeholder: 'Select procedure (optional)',
    required: false,
  },
  {
    name: 'items_category_id',
    label: 'Item Category',
    type: 'items-category-select' as const,
    placeholder: 'Select item category (optional)',
    required: false,
  },
  {
    name: 'item_id',
    label: 'Item',
    type: 'items-select' as const,
    placeholder: 'Select item (optional)',
    required: false,
  },
]

// Define custom table columns for offers
const offerColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Offer Name',
  },
  {
    accessorKey: 'percentage',
    header: 'Percentage (%)',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `${value}%` : '-'
    },
  },
  {
    accessorKey: 'flat',
    header: 'Flat Amount',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? `$${value}` : '-'
    },
  },
  {
    accessorKey: 'from_date',
    header: 'From Date',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? new Date(value).toLocaleDateString() : '-'
    },
  },
  {
    accessorKey: 'to_date',
    header: 'To Date',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? new Date(value).toLocaleDateString() : '-'
    },
  },
  {
    accessorKey: 'active',
    header: 'Status',
    cell: ({ getValue, row }) => {
      const value = getValue()
      const offer = row.original
      
      return (
        <div className="flex items-center space-x-2">
          <Switch
            checked={value}
            onCheckedChange={(checked) => {
              offersRepository.toggleOfferStatus(offer.id, checked)
                .then(() => {
                  // Refresh the table data
                  window.location.reload()
                })
                .catch((error) => {
                  console.error('Failed to toggle offer status:', error)
                })
            }}
          />
          <span className="text-sm text-muted-foreground">
            {value ? 'Active' : 'Inactive'}
          </span>
        </div>
      )
    },
  },
]

export default function Offers() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(Percent, t('offers'))
  
  return (
    <CRUD
      resourceEndpoint="offers"
      schema={offerSchema}
      fieldConfigs={offerFieldConfigs}
      tableColumns={offerColumns}
      title="Offers Management"
      createButtonText="Add New Offer"
      hasPagination={true}
      hasSearch={true}
      searchPlaceholder="Search offers by name..."
      createPermission={UserPermission.BACKOFFICE_DISEASES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_DISEASES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_DISEASES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_DISEASES_READ}
    />
  )
}

'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Package } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { unitsRepository } from '@/lib/repositories'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  symbol: yup.string().required('Symbol is required'),
  description: yup.string().optional(),
})

const fieldConfig = [
  {
    name: 'name',
    label: 'Name',
    type: 'text' as const,
    placeholder: 'Enter unit name (e.g., Pieces, Boxes)',
    required: true,
  },
  {
    name: 'symbol',
    label: 'Symbol',
    type: 'text' as const,
    placeholder: 'Enter unit symbol (e.g., pcs, box)',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter unit description',
    required: false,
  },
]

const tableColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'symbol',
    header: 'Symbol',
  },
  {
    accessorKey: 'description',
    header: 'Description',
    cell: ({ getValue }) => {
      const value = getValue()
      return value || '-'
    },
  },
]

export default function UnitsPage() {
  const t = useTranslations('pages')
  
  usePageHeader(Package, 'Units Management')

  return (
    <CRUD
      resourceEndpoint="backoffice/units"
      schema={schema}
      fieldConfigs={fieldConfig}
      tableColumns={tableColumns}
      title="Units"
      createButtonText="Add New Unit"
      hasPagination
      hasSearch={false}
      useRepo={() => unitsRepository}
    />
  )
}

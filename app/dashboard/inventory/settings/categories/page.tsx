'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Tag } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { itemCategoriesRepository } from '@/lib/repositories'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string().optional(),
})

const fieldConfig = [
  {
    name: 'name',
    label: 'Name',
    type: 'text' as const,
    placeholder: 'Enter category name (e.g., Medical Supplies, Office Supplies)',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter category description',
    required: false,
  },
]

const tableColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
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

export default function ItemCategoriesPage() {
  const t = useTranslations('pages')
  
  usePageHeader(Tag, 'Item Categories Management')

  return (
    <CRUD
      resourceEndpoint="backoffice/items-categories"
      schema={schema}
      fieldConfigs={fieldConfig}
      tableColumns={tableColumns}
      title="Item Categories"
      createButtonText="Add New Category"
      hasPagination
      hasSearch={false}
      useRepo={() => itemCategoriesRepository}
    />
  )
}

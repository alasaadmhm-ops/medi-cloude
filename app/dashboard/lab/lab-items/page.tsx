'use client'

import React from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { FlaskConical } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'
import { ColumnDef } from '@tanstack/react-table'

const labItemSchema = yup.object({
  name: yup.string().required('Name is required'),
  lab_item_category_id: yup.number().required('Category is required'),
  default_cost: yup.number().positive('Cost must be positive').required('Cost is required'),
  unit_id: yup.number().required('Unit is required'),
  description: yup.string().optional(),
})

const labItemFieldConfigs: CrudFieldProps[] = [
  {
    name: 'name',
    label: 'Lab Name',
    type: 'text' as const,
    placeholder: 'Enter lab name',
    required: true,
  },
  {
    name: 'lab_item_category_id',
    label: 'Lab Item Category',
    type: 'lab-category-select' as const,
    placeholder: 'Select lab item category',
    required: true,
  },
  {
    name: 'default_cost',
    label: 'Default Cost',
    type: 'money' as const,
    placeholder: 'Enter default cost',
    required: true,
  },
  {
    name: 'unit_id',
    label: 'Unit',
    type: 'unit-select' as const,
    placeholder: 'Select Unit',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter email address',
    required: false,
  },
]

const columns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'category',
    header: 'Lab Item Category',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? value.name : '-'
    },
  },
  {
    accessorKey: 'default_cost',
    header: 'Default Cost',
  },
  {
    accessorKey: 'unit',
    header: 'Unit',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? value.name : '-'
    },
  },
  {
    accessorKey: 'description',
    header: 'Description'
  }
]

export default function LabItemsPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(FlaskConical, t('lab_items'))

  return (
    <>
      <CRUD
        resourceEndpoint="backoffice/lab-items"
        schema={labItemSchema}
        tableColumns={columns}
        fieldConfigs={labItemFieldConfigs}
        title="Lab Items Management"
        createButtonText="Add New Lab Item"
        hasPagination={true}
        // createPermission={UserPermission.BACKOFFICE_LAB_ITEMS_CREATE}
        // updatePermission={UserPermission.BACKOFFICE_LAB_ITEMS_UPDATE}
        // deletePermission={UserPermission.BACKOFFICE_LAB_ITEMS_DELETE}
        // viewPermission={UserPermission.BACKOFFICE_LAB_ITEMS_READ}
      />
    </>
  )
}

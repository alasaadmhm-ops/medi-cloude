'use client'

import React from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Truck } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { suppliersRepository } from '@/lib/repositories'

const schema = yup.object({
  name: yup.string().required('Name is required'),
  contact_info: yup.string().optional(),
  address: yup.string().optional(),
  email: yup.string().email('Invalid email format').optional(),
  phone: yup.string().optional(),
  status: yup.string().oneOf(['active', 'inactive']).required('Status is required'),
})

const fieldConfig: CrudFieldProps[] = [
  {
    name: 'name',
    label: 'Name',
    type: 'text' as const,
    placeholder: 'Enter supplier name',
    required: true,
  },
  {
    name: 'contact_info',
    label: 'Contact Info',
    type: 'text' as const,
    placeholder: 'Enter contact person and title',
    required: false,
  },
  {
    name: 'address',
    label: 'Address',
    type: 'textarea' as const,
    placeholder: 'Enter supplier address',
    required: false,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'text' as const,
    placeholder: 'Enter supplier email',
    required: false,
  },
  {
    name: 'phone',
    label: 'Phone',
    type: 'text' as const,
    placeholder: 'Enter supplier phone number',
    required: false,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: [
      { value: 'active', label: 'Active' },
      { value: 'inactive', label: 'Inactive' },
    ],
    required: true,
  },
]

const tableColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'contact_info',
    header: 'Contact Info',
    cell: ({ getValue }) => {
      const value = getValue()
      return value || '-'
    },
  },
  {
    accessorKey: 'email',
    header: 'Email',
    cell: ({ getValue }) => {
      const value = getValue()
      return value || '-'
    },
  },
  {
    accessorKey: 'phone',
    header: 'Phone',
    cell: ({ getValue }) => {
      const value = getValue()
      return value || '-'
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ getValue }) => {
      const value = getValue()
      return (
        <span className={`px-2 py-1 rounded-full text-xs ${
          value === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value === 'active' ? 'Active' : 'Inactive'}
        </span>
      )
    },
  },
]

export default function SuppliersPage() {
  const t = useTranslations('pages')
  
  usePageHeader(Truck, 'Suppliers Management')

  return (
    <CRUD
      resourceEndpoint="backoffice/suppliers"
      schema={schema}
      fieldConfigs={fieldConfig}
      tableColumns={tableColumns}
      title="Suppliers"
      createButtonText="Add New Supplier"
      hasPagination
      hasSearch={false}
      useRepo={() => suppliersRepository}
    />
  )
}

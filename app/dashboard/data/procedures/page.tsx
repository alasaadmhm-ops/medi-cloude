'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Check, Stethoscope, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'
import { ColumnDef } from '@tanstack/react-table'

const procedureSchema = yup.object({
  name: yup.string().required('Name is required'),
  status: yup.string().required('Status is required'),
  code: yup.string().required('Code is required'),
  est_cost: yup.number().required('Estimated cost is required').min(0, 'Cost must be positive'),
  est_sessions_num: yup.number().required('Estimated sessions number is required').min(1, 'Sessions must be at least 1'),
  procedure_type_id: yup.number().required('Procedure type is required'),
})

const procedureFieldConfigs = [
  {
    name: 'name',
    label: 'Procedure Name',
    type: 'text' as const,
    placeholder: 'Enter procedure name',
    required: true,
  },
  {
    name: 'status',
    label: 'Status',
    type: 'select' as const,
    options: [
      { label: 'Active', value: 'active' },
      { label: 'Inactive', value: 'inactive' },
    ],
    placeholder: 'Select status',
    required: true,
  },
  {
    name: 'code',
    label: 'Procedure Code',
    type: 'text' as const,
    placeholder: 'Enter procedure code',
    required: true,
  },
  {
    name: 'est_cost',
    label: 'Estimated Cost',
    type: 'number' as const,
    placeholder: 'Enter estimated cost',
    min: 0,
    required: true,
  },
  {
    name: 'est_sessions_num',
    label: 'Estimated Sessions Number',
    type: 'number' as const,
    placeholder: 'Enter estimated sessions number',
    min: 1,
    required: true,
  },
  {
    name: 'procedure_type_id',
    label: 'Procedure Type',
    type: 'procedure-type-select' as const,
    placeholder: 'Select procedure type',
    required: true,
  },
]

const columnConfigs: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Procedure Name',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ getValue }) => {
      const value = getValue()
      return value === 'active' ? <Check className='size-4' /> : <X className='size-4' />
    },
  },
  {
    accessorKey: 'code',
    header: 'Procedure Code',
  },
  {
    accessorKey: 'est_cost',
    header: 'Estimated Cost',
  },
  {
    accessorKey: 'est_sessions_num',
    header: 'Estimated Sessions Number',
  },
  {
    accessorKey: 'procedure_type_id',
    header: 'Procedure Type',
  }
]

export default function ProceduresPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(Stethoscope, t('data_procedures'))

  return (
    <CRUD
      resourceEndpoint="backoffice/procedures"
      tableColumns={columnConfigs}
      schema={procedureSchema}
      fieldConfigs={procedureFieldConfigs}
      title="Procedures Management"
      createButtonText="Add New Procedure"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_PROCEDURES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_PROCEDURES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_PROCEDURES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_PROCEDURES_READ}
    />
  )
}

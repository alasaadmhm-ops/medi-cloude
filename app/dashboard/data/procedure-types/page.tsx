'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const procedureTypeSchema = yup.object({
  title: yup.string().required('Title is required'),
  desc: yup.string().required('Description is required'),
})

const procedureTypeFieldConfigs = [
  {
    name: 'title',
    label: 'Procedure Type Title',
    type: 'text' as const,
    placeholder: 'Enter procedure type title',
    required: true,
  },
  {
    name: 'desc',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter procedure type description',
    rows: 3,
    required: true,
  },
]

export default function ProcedureTypesPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/procedure-types"
      schema={procedureTypeSchema}
      fieldConfigs={procedureTypeFieldConfigs}
      title="Procedure Types Management"
      createButtonText="Add New Procedure Type"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_PROCEDURES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_PROCEDURES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_PROCEDURES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_PROCEDURES_READ}
    />
  )
}

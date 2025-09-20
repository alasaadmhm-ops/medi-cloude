'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const sensitivityTypeSchema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string().required('Description is required'),
})

const sensitivityTypeFieldConfigs = [
  {
    name: 'name',
    label: 'Sensitivity Type Name',
    type: 'text' as const,
    placeholder: 'Enter sensitivity type name',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter sensitivity type description',
    rows: 3,
    required: true,
  },
]

export default function SensitivityTypesPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/sensitivity-types"
      schema={sensitivityTypeSchema}
      fieldConfigs={sensitivityTypeFieldConfigs}
      title="Sensitivity Types Management"
      createButtonText="Add New Sensitivity Type"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_SENSITIVITIES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_SENSITIVITIES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_SENSITIVITIES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_SENSITIVITIES_READ}
    />
  )
}

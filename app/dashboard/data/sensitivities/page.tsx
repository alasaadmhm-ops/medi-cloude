'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const sensitivitySchema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string().required('Description is required'),
  // sensitivity_type_id: yup.number().required('Sensitivity Type ID is required'), // REFERENCE FIELD - LEFT EMPTY
})

const sensitivityFieldConfigs = [
  {
    name: 'name',
    label: 'Sensitivity Name',
    type: 'text' as const,
    placeholder: 'Enter sensitivity name',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter sensitivity description',
    rows: 3,
    required: true,
  },
  // {
  //   name: 'sensitivity_type_id',
  //   label: 'Sensitivity Type ID',
  //   type: 'number' as const,
  //   placeholder: 'Enter sensitivity type ID',
  //   required: true,
  // }, // REFERENCE FIELD - LEFT EMPTY
]

export default function SensitivitiesPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/sensitivities"
      schema={sensitivitySchema}
      fieldConfigs={sensitivityFieldConfigs}
      title="Sensitivities Management"
      createButtonText="Add New Sensitivity"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_SENSITIVITIES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_SENSITIVITIES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_SENSITIVITIES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_SENSITIVITIES_READ}
    />
  )
}

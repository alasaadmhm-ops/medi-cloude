'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { UserPermission } from '@/types'

// Move static configurations outside component to prevent re-creation
const surgerySchema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string().required('Description is required'),
})

const surgeryFieldConfigs = [
  {
    name: 'name',
    label: 'Surgery Name',
    type: 'text' as const,
    placeholder: 'Enter surgery name',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter surgery description',
    rows: 3,
    required: true,
  },
]

export default function SurgeriesPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/surgeries"
      schema={surgerySchema}
      fieldConfigs={surgeryFieldConfigs}
      title="Surgeries Management"
      createButtonText="Add New Surgery"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_SURGERIES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_SURGERIES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_SURGERIES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_SURGERIES_READ}
    />
  )
}

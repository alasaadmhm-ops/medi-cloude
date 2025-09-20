'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const medicalSpecialtySchema = yup.object({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
})

const medicalSpecialtyFieldConfigs = [
  {
    name: 'title',
    label: 'Specialty Title',
    type: 'text' as const,
    placeholder: 'Enter specialty title',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter specialty description',
    rows: 3,
    required: true,
  },
]

export default function MedicalSpecialtiesPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/medical-specialties"
      schema={medicalSpecialtySchema}
      fieldConfigs={medicalSpecialtyFieldConfigs}
      title="Medical Specialties Management"
      createButtonText="Add New Medical Specialty"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_SPECIALTIES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_SPECIALTIES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_SPECIALTIES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_SPECIALTIES_READ}
    />
  )
}

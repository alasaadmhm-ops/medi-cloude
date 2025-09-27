'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Pill } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const medicineSchema = yup.object({
  name: yup.string().required('Name is required'),
  brand: yup.string().required('Brand is required'),
  description: yup.string().required('Description is required'),
  strength: yup.number().required('Strength is required').positive('Strength must be positive'),
})

const medicineFieldConfigs = [
  {
    name: 'name',
    label: 'Medicine Name',
    type: 'text' as const,
    placeholder: 'Enter medicine name',
    required: true,
  },
  {
    name: 'brand',
    label: 'Brand',
    type: 'text' as const,
    placeholder: 'Enter brand name',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter medicine description',
    rows: 3,
    required: true,
  },
  {
    name: 'strength',
    label: 'Strength',
    type: 'number' as const,
    placeholder: 'Enter strength',
    required: true,
  },
]

export default function MedicinesPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(Pill, t('data_medicines'))

  return (
    <CRUD
      resourceEndpoint="backoffice/medicines"
      schema={medicineSchema}
      fieldConfigs={medicineFieldConfigs}
      title="Medicines Management"
      createButtonText="Add New Medicine"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_MEDICINES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_MEDICINES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_MEDICINES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_MEDICINES_READ}
    />
  )
}

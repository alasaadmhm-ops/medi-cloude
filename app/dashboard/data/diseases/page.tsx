'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Heart } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const diseaseSchema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string().required('Description is required'),
  icd_code: yup.string().required('ICD Code is required'),
  endemic_flag: yup.boolean().required('Endemic flag is required'),
})

const diseaseFieldConfigs = [
  {
    name: 'name',
    label: 'Disease Name',
    type: 'text' as const,
    placeholder: 'Enter disease name',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter disease description',
    rows: 3,
    required: true,
  },
  {
    name: 'icd_code',
    label: 'ICD Code',
    type: 'text' as const,
    placeholder: 'Enter ICD code',
    required: true,
  },
  {
    name: 'endemic_flag',
    label: 'Endemic Flag',
    type: 'boolean' as const,
    required: true,
  },
]

export default function DiseasesPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(Heart, t('data_diseases'))

  return (
    <CRUD
      resourceEndpoint="backoffice/diseases"
      schema={diseaseSchema}
      fieldConfigs={diseaseFieldConfigs}
      title="Diseases Management"
      createButtonText="Add New Disease"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_DISEASES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_DISEASES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_DISEASES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_DISEASES_READ}
    />
  )
}

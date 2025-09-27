'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Building } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const clinicSchema = yup.object({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  address: yup.string().required('Address is required'),
  phone: yup.string().required('Phone is required'),
})

const clinicFieldConfigs = [
  {
    name: 'title',
    label: 'Clinic Title',
    type: 'text' as const,
    placeholder: 'Enter clinic title',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter clinic description',
    rows: 3,
    required: true,
  },
  {
    name: 'address',
    label: 'Address',
    type: 'text' as const,
    placeholder: 'Enter clinic address',
    required: true,
  },
  {
    name: 'phone',
    label: 'Phone Number',
    type: 'text' as const,
    placeholder: 'Enter phone number',
    required: true,
  },
]

export default function ClinicsPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(Building, t('data_clinics'))

  return (
    <>
      <CRUD
        resourceEndpoint="backoffice/clinics"
        schema={clinicSchema}
        fieldConfigs={clinicFieldConfigs}
        title="Clinics Management"
        createButtonText="Add New Clinic"
        hasPagination={true}
        createPermission={UserPermission.BACKOFFICE_CLINICS_CREATE}
        updatePermission={UserPermission.BACKOFFICE_CLINICS_UPDATE}
        deletePermission={UserPermission.BACKOFFICE_CLINICS_DELETE}
        viewPermission={UserPermission.BACKOFFICE_CLINICS_READ}
      />
    </>
  )
}

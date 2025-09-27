'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { FlaskConical } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const labSchema = yup.object({
  name: yup.string().required('Name is required'),
  address: yup.string().required('Address is required'),
  phone: yup.string().required('Phone is required'),
  email: yup.string().email('Invalid email format').required('Email is required'),
})

const labFieldConfigs = [
  {
    name: 'name',
    label: 'Lab Name',
    type: 'text' as const,
    placeholder: 'Enter lab name',
    required: true,
  },
  {
    name: 'address',
    label: 'Address',
    type: 'text' as const,
    placeholder: 'Enter lab address',
    required: true,
  },
  {
    name: 'phone',
    label: 'Phone Number',
    type: 'text' as const,
    placeholder: 'Enter phone number',
    required: true,
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'text' as const,
    placeholder: 'Enter email address',
    required: true,
  },
]

export default function LabsPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(FlaskConical, t('labs'))

  return (
    <>
      <CRUD
        resourceEndpoint="backoffice/labs"
        schema={labSchema}
        fieldConfigs={labFieldConfigs}
        title="Labs Management"
        createButtonText="Add New Lab"
        hasPagination={true}
      />
    </>
  )
}

'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const insuranceCompanySchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().required('Phone is required'),
  status: yup.string().required('Status is required'),
  website: yup.string().url('Invalid URL').required('Website is required'),
})

const insuranceCompanyFieldConfigs = [
  {
    name: 'name',
    label: 'Company Name',
    type: 'text' as const,
    placeholder: 'Enter company name',
    required: true,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'text' as const,
    placeholder: 'Enter email address',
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
    name: 'status',
    label: 'Status',
    type: 'text' as const,
    placeholder: 'Enter status (e.g., active, inactive)',
    required: true,
  },
  {
    name: 'website',
    label: 'Website',
    type: 'text' as const,
    placeholder: 'Enter website URL',
    required: true,
  },
]

export default function InsuranceCompaniesPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/insurance-companies"
      schema={insuranceCompanySchema}
      fieldConfigs={insuranceCompanyFieldConfigs}
      title="Insurance Companies Management"
      createButtonText="Add New Insurance Company"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_READ}
    />
  )
}

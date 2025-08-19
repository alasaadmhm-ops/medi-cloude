'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'

const documentSchema = yup.object({
  name: yup.string().required('Name is required'),
  url: yup.string().url('Invalid URL').required('URL is required'),
  // document_type_id: yup.number().required('Document Type ID is required'), // REFERENCE FIELD - LEFT EMPTY
  // patient_id: yup.number().required('Patient ID is required'), // REFERENCE FIELD - LEFT EMPTY
})

const documentFieldConfigs = [
  {
    name: 'name',
    label: 'Document Name',
    type: 'text' as const,
    placeholder: 'Enter document name',
    required: true,
  },
  {
    name: 'url',
    label: 'Document URL',
    type: 'text' as const,
    placeholder: 'Enter document URL',
    required: true,
  },
  // {
  //   name: 'document_type_id',
  //   label: 'Document Type ID',
  //   type: 'number' as const,
  //   placeholder: 'Enter document type ID',
  //   required: true,
  // }, // REFERENCE FIELD - LEFT EMPTY
  // {
  //   name: 'patient_id',
  //   label: 'Patient ID',
  //   type: 'number' as const,
  //   placeholder: 'Enter patient ID',
  //   required: true,
  // }, // REFERENCE FIELD - LEFT EMPTY
]

export default function DocumentsPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/documents"
      schema={documentSchema}
      fieldConfigs={documentFieldConfigs}
      title="Documents Management"
      createButtonText="Add New Document"
      hasPagination={true}
    />
  )
}

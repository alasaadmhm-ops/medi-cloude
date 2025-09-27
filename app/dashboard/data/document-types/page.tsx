'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { FileType } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const documentTypeSchema = yup.object({
  name: yup.string().required('Name is required'),
  notes: yup.string().required('Notes is required'),
})

const documentTypeFieldConfigs = [
  {
    name: 'name',
    label: 'Document Type Name',
    type: 'text' as const,
    placeholder: 'Enter document type name',
    required: true,
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter notes',
    rows: 3,
    required: true,
  },
]

export default function DocumentTypesPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/document-types"
      schema={documentTypeSchema}
      fieldConfigs={documentTypeFieldConfigs}
      title="Document Types Management"
      createButtonText="Add New Document Type"
      hasPagination={true}
      createPermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_CREATE}
      updatePermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_UPDATE}
      deletePermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_DELETE}
      viewPermission={UserPermission.BACKOFFICE_DOCUMENT_TYPES_READ}
    />
  )
}

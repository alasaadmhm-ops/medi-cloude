'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { FlaskConical } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const labItemSchema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string().required('Description is required'),
  price: yup.number().positive('Price must be positive').required('Price is required'),
  lab_id: yup.number().required('Lab is required'),
  lab_item_category_id: yup.number().required('Category is required'),
})

const labItemFieldConfigs = [
  {
    name: 'name',
    label: 'Item Name',
    type: 'text' as const,
    placeholder: 'Enter item name',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter item description',
    rows: 3,
    required: true,
  },
  {
    name: 'price',
    label: 'Price',
    type: 'number' as const,
    placeholder: 'Enter price',
    required: true,
  },
  {
    name: 'lab_id',
    label: 'Lab',
    type: 'lab-select' as const,
    placeholder: 'Select lab',
    required: true,
  },
  {
    name: 'lab_item_category_id',
    label: 'Category',
    type: 'lab-category-select' as const,
    placeholder: 'Select category',
    required: true,
  },
]

export default function LabItemsPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(FlaskConical, t('lab_items'))

  return (
    <>
      <CRUD
        resourceEndpoint="backoffice/lab-items"
        schema={labItemSchema}
        fieldConfigs={labItemFieldConfigs}
        title="Lab Items Management"
        createButtonText="Add New Lab Item"
        hasPagination={true}
        // createPermission={UserPermission.BACKOFFICE_LAB_ITEMS_CREATE}
        // updatePermission={UserPermission.BACKOFFICE_LAB_ITEMS_UPDATE}
        // deletePermission={UserPermission.BACKOFFICE_LAB_ITEMS_DELETE}
        // viewPermission={UserPermission.BACKOFFICE_LAB_ITEMS_READ}
      />
    </>
  )
}

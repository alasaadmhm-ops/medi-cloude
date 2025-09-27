'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { FlaskConical } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const labItemCategorySchema = yup.object({
  name: yup.string().required('Name is required'),
  description: yup.string().required('Description is required'),
})

const labItemCategoryFieldConfigs = [
  {
    name: 'name',
    label: 'Category Name',
    type: 'text' as const,
    placeholder: 'Enter category name',
    required: true,
  },
  {
    name: 'description',
    label: 'Description',
    type: 'textarea' as const,
    placeholder: 'Enter category description',
    rows: 3,
    required: true,
  },
]

export default function LabItemCategoriesPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(FlaskConical, t('lab_item_categories'))

  return (
    <>
      <CRUD
        resourceEndpoint="backoffice/lab-item-categories"
        schema={labItemCategorySchema}
        fieldConfigs={labItemCategoryFieldConfigs}
        title="Lab Item Categories Management"
        createButtonText="Add New Category"
        hasPagination={true}
        // createPermission={UserPermission.BACKOFFICE_LAB_ITEM_CATEGORIES_CREATE}
        // updatePermission={UserPermission.BACKOFFICE_LAB_ITEM_CATEGORIES_UPDATE}
        // deletePermission={UserPermission.BACKOFFICE_LAB_ITEM_CATEGORIES_DELETE}
        // viewPermission={UserPermission.BACKOFFICE_LAB_ITEM_CATEGORIES_READ}
      />
    </>
  )
}

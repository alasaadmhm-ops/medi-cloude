'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import * as yup from 'yup'
import { UserPermission } from '@/types'

const referralSchema = yup.object({
  name: yup.string().required('Name is required'),
  notes: yup.string().required('Notes is required'),
})

const referralFieldConfigs = [
  {
    name: 'name',
    label: 'Referral Name',
    type: 'text' as const,
    placeholder: 'Enter referral name',
    required: true,
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea' as const,
    placeholder: 'Enter referral notes',
    rows: 3,
    required: true,
  },
]

export default function ReferralsPage() {
  return (
    <CRUD
      resourceEndpoint="backoffice/referrals"
      schema={referralSchema}
      fieldConfigs={referralFieldConfigs}
      title="Referrals Management"
      createButtonText="Add New Referral"
      hasPagination={true}
    />
  )
}

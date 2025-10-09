'use client'

import React from 'react'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import { usePageHeader } from '@/hooks/use-page-header'
import { Users as UsersIcon } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { useRolePermissions } from '@/hooks/use-role-permissions'
import Forbidden from '@/components/errors/Forbidden'

const userSchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string(),
  password_confirmation: yup.string()
    .oneOf([yup.ref('password')], 'Passwords must match'),
  role_ids: yup.array().of(yup.number().required()).required('At least one role is required'),
})

const userFieldConfigs: CrudFieldProps[] = [
  {
    name: 'name',
    label: 'Name',
    type: 'text' as const,
    placeholder: 'Enter full name',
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
    name: 'password',
    label: 'Password',
    type: 'password' as const,
    placeholder: 'Enter password',
    required: false,
  },
  {
    name: 'password_confirmation',
    label: 'Confirm Password',
    type: 'password' as const,
    placeholder: 'Confirm password',
    required: false,
  },
  {
    name: 'role_ids',
    label: 'Roles',
    type: 'roles-multi-select' as const,
    placeholder: 'Select roles',
    required: true,
  },
]

const viewUserFieldConfigs = [
  {
    name: 'name',
    label: 'Name',
    type: 'text' as const,
    placeholder: 'Enter full name',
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
    name: 'roles',
    label: 'Roles',
    type: 'roles-multi-select' as const,
    placeholder: 'Select roles',
    required: true,
  },
]

const userColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'roles',
    header: 'Roles',
    cell: ({ getValue }) => {
      const roles = getValue()
      return roles && roles.length > 0 ? roles.map((role: any) => role.display_name).join(', ') : '-'
    },
  },
]

export default function Users() {
  const { canAccessUserManagement } = useRolePermissions()
  const t = useTranslations('pages')
  
  usePageHeader(UsersIcon, t('users'))

  const canAccess = canAccessUserManagement()

  if (!canAccessUserManagement()) {
    return (
      <Forbidden />
    )
  }

  return (
    <CRUD
      resourceEndpoint="users"
      schema={userSchema}
      fieldConfigs={userFieldConfigs}
      viewFieldConfigs={viewUserFieldConfigs}
      tableColumns={userColumns}
      title="Users Management"
      createButtonText="Add New User"
      hasPagination={true}
      hasSearch={true}
      mapItemData={(item) => ({
        ...item,
        role_ids: item.roles.map((role: any) => role.id),
      })}
      searchPlaceholder="Search users by name or email..."
    />
  )
}

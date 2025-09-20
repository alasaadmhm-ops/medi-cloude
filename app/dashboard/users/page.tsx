'use client'

import React from 'react'
import CRUD from '@/components/widgets/crud'
import { useAuthStore } from '@/providers/AuthProvider'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { UserRole } from '@/types'

// Define the validation schema for user data
const userSchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string(),
  password_confirmation: yup.string()
    .oneOf([yup.ref('password')], 'Passwords must match'),
  role_ids: yup.array().of(yup.number().required()).required('At least one role is required'),
})

// Define the field configurations for the form
const userFieldConfigs = [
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

// Define custom table columns for users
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
      return roles ? roles.map((role: any) => role.display_name).join(', ') : '-'
    },
  },
]

export default function Users() {
  const hasRole = useAuthStore(state => state.hasRole)
  const isAdmin = hasRole(UserRole.ADMIN)

  if (!isAdmin) {
    return <div>You do not have permission to view this page.</div>
  }

  return (
    <CRUD
      resourceEndpoint="users"
      schema={userSchema}
      fieldConfigs={userFieldConfigs}
      tableColumns={userColumns}
      title="Users Management"
      createButtonText="Add New User"
      hasPagination={true}
      hasSearch={true}
      viewFieldConfigs={viewUserFieldConfigs}
      searchPlaceholder="Search users by name or email..."
    />
  )
}

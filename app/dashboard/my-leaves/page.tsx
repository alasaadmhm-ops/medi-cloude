'use client'

import React, { useMemo, useCallback } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Button } from '@/components/ui/button'
import { Eye } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import CRUD from '@/components/widgets/crud'
import { staffLeavesRepository } from '@/lib/repositories/hr/staff-leaves.repository'
import { Leave } from '@/types'
import LeaveTypeSelect from '@/components/form/leaveTypeSelect'
import StatusBadge from '@/components/hr/leaves/StatusBadge'
import LeaveBalance from '@/components/hr/leaves/LeavesBalance'

const staffLeaveSchema = yup.object({
  leave_type_id: yup.number().required('Leave type is required'),
  start_date: yup.date().required('Start date is required'),
  end_date: yup.date().required('End date is required'),
  notes: yup.string().optional(),
  attachment: yup.string().optional(),
})

export default function MyLeavesPage() {
  const t = useTranslations('hr.my_leaves')


  const calculateDays = useCallback((startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  }, [])

  const customActions = useCallback((leave: Leave) => (
    <Button variant="ghost" size="sm" onClick={() => {}}>
      <Eye className="h-4 w-4" />
    </Button>
  ), [])

  const columns: ColumnDef<Leave>[] = useMemo(() => [
    {
      accessorFn: (row) => row.leave_type?.name,
      header: 'Leave Type',
    },
    {
      accessorKey: 'start_date',
      header: 'Start Date',
      cell: ({ row }) => new Date(row.original.start_date).toLocaleDateString(),
    },
    {
      accessorKey: 'end_date',
      header: 'End Date',
      cell: ({ row }) => new Date(row.original.end_date).toLocaleDateString(),
    },
    {
      id: 'duration',
      header: 'Duration',
      cell: ({ row }) => {
        const days = calculateDays(row.original.start_date, row.original.end_date)
        return `${days} day${days !== 1 ? 's' : ''}`
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'created_at',
      header: 'Requested On',
      cell: ({ row }) => new Date(row.original.created_at || '').toLocaleDateString(),
    },
  ], [calculateDays])

  const fieldConfigs = useMemo(() => [
    {
      name: 'leave_type_id',
      label: 'Leave Type',
      type: 'custom' as const,
      component: ({ value, onChange }: any) => (
        <LeaveTypeSelect
          value={value?.toString()}
          onChange={(newValue) => onChange(parseInt(newValue))}
        />
      ),
    },
    {
      name: 'start_date',
      label: 'Start Date',
      type: 'date' as const,
    },
    {
      name: 'end_date',
      label: 'End Date',
      type: 'date' as const,
    },
    {
      name: 'notes',
      label: 'Notes',
      type: 'textarea' as const,
      placeholder: 'Please provide additional details for your leave request...',
    },
    {
      name: 'attachment',
      label: 'Attachment (Optional)',
      type: 'text' as const,
      placeholder: 'Upload supporting documents if needed...',
    },
  ], [])


  return (
    <div className="space-y-6">
      {/* Leave Balance Cards */}
      <LeaveBalance />

      {/* CRUD Component */}
      <CRUD
        resourceEndpoint="staff-leaves"
        schema={staffLeaveSchema}
        fieldConfigs={fieldConfigs}
        tableColumns={columns}
        title={t('title')}
        description={t('description')}
        createButtonText={t('request_leave')}
        hasPagination={true}
        hasSearch={true}
        searchPlaceholder={t('search_placeholder')}
        useRepo={() => staffLeavesRepository}
        customActions={customActions}
        disableUpdate={true}
        disableDelete={true}
      />
    </div>
  )
}

'use client'

import React, { useState, useMemo, useCallback } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Check, Eye, X, Calendar } from 'lucide-react'
import { usePageHeader } from '@/hooks/use-page-header'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import * as yup from 'yup'
import CRUD from '@/components/widgets/crud'
import { LeaveApprovalDialog } from '@/components/hr'
import { leavesRepository } from '@/lib/repositories/hr/leaves.repository'
import { Leave } from '@/types'
import StaffSelect from '@/components/form/staffSelect'
import LeaveTypeSelect from '@/components/form/leaveTypeSelect'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const leaveSchema = yup.object({
  staff_id: yup.number().required('Staff member is required'),
  leave_type_id: yup.number().required('Leave type is required'),
  start_date: yup.date().required('Start date is required'),
  end_date: yup.date().required('End date is required'),
  notes: yup.string().optional(),
})

export default function LeavesPage() {
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(Calendar, t('hr_leaves'))
  
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null)
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false)

  const handleViewLeave = useCallback((leave: Leave) => {
    setSelectedLeave(leave)
    setApprovalDialogOpen(true)
  }, [])

  const handleQuickApprove = useCallback(async (leave: Leave) => {
    try {
      await leavesRepository.updateLeaveStatus(leave.id, {
        status: 'approved',
        notes: 'Quick approved by HR manager'
      })
      toast.success('Leave request approved successfully')
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve leave request')
    }
  }, [])

  const handleQuickReject = useCallback(async (leave: Leave) => {
    try {
      await leavesRepository.updateLeaveStatus(leave.id, {
        status: 'rejected',
        notes: 'Quick rejected by HR manager'
      })
      toast.success('Leave request rejected successfully')
    } catch (error: any) {
      toast.error(error.message || 'Failed to reject leave request')
    }
  }, [])

  const calculateDays = useCallback((startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  }, [])

  const getStatusBadge = useCallback((status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>
      case 'approved':
        return <Badge variant="default">Approved</Badge>
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }, [])

  const customActions = useCallback((leave: Leave) => (
    <>
      <Button variant="ghost" onClick={() => handleViewLeave(leave)} size="sm">
        <Eye></Eye>
      </Button>
      {leave.status === 'pending' && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleQuickApprove(leave)}
          >
            <Check className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleQuickReject(leave)}
          >
            <X className="h-4 w-4" />
          </Button>
        </>
      )}
    </>
  ), [handleViewLeave, handleQuickApprove, handleQuickReject])

  const columns: ColumnDef<Leave>[] = useMemo(() => [
    {
      accessorFn: (row) => `${row.staff?.first_name} ${row.staff?.last_name || ''}`,
      header: 'Staff Member',
      cell: ({ row }) => (
        <div className="font-medium">
          {row.original.staff?.first_name} {row.original.staff?.last_name || ''}
        </div>
      ),
    },
    {
      accessorFn: (row) => row.staff?.job_title,
      header: 'Job Title',
      cell: ({ row }) => row.original.staff?.job_title || 'N/A',
    },
    {
      accessorFn: (row) => row.leave_type?.name,
      header: 'Leave Type',
      cell: ({ row }) => (
        <Badge variant="outline">
          {row.original.leave_type?.name || 'N/A'}
        </Badge>
      ),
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
      cell: ({ row }) => getStatusBadge(row.original.status),
    },
  ], [calculateDays, getStatusBadge])

  const fieldConfigs = useMemo(() => [
    {
      name: 'staff_id',
      label: 'Staff Member',
      type: 'custom' as const,
      component: ({ value, onChange }: any) => (
        <StaffSelect
          value={value?.toString()}
          onChange={(newValue) => onChange(parseInt(newValue))}
        />
      ),
    },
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
    },
  ], [])

  const handleApprovalSuccess = useCallback(() => {
    setSelectedLeave(null)
    // The CRUD component will automatically refresh the data
  }, [])

  return (
    <>
      {/* CRUD Component */}
      <CRUD
        resourceEndpoint="leaves"
        schema={leaveSchema}
        fieldConfigs={fieldConfigs}
        tableColumns={columns}
        title="Leaves"
        createButtonText="Add Leave Request"
        hasPagination={true}
        useRepo={() => leavesRepository}
        customActions={customActions}
      />

      {/* Leave Approval Dialog */}
      <LeaveApprovalDialog
        open={approvalDialogOpen}
        onOpenChange={setApprovalDialogOpen}
        leave={selectedLeave}
        onSuccess={handleApprovalSuccess}
      />
    </>
  )
}
'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Calendar, User, Clock } from 'lucide-react'
import { toast } from 'sonner'
import { leavesRepository } from '@/lib/repositories/hr/leaves.repository'
import { Leave } from '@/types'

interface LeaveApprovalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  leave: Leave | null
  onSuccess: () => void
}

export default function LeaveApprovalDialog({
  open,
  onOpenChange,
  leave,
  onSuccess,
}: LeaveApprovalDialogProps) {
  const [loading, setLoading] = useState(false)
  const [notes, setNotes] = useState('')

  const handleApprove = async () => {
    if (!leave) return

    setLoading(true)
    try {
      await leavesRepository.updateLeaveStatus(leave.id, { 
        status: 'approved',
        notes: notes || 'Approved by HR manager'
      })
      toast.success('Leave request approved successfully')
      onSuccess()
      onOpenChange(false)
      setNotes('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve leave request')
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async () => {
    if (!leave) return

    setLoading(true)
    try {
      await leavesRepository.updateLeaveStatus(leave.id, { 
        status: 'rejected',
        notes: notes || 'Rejected by HR manager'
      })
      toast.success('Leave request rejected successfully')
      onSuccess()
      onOpenChange(false)
      setNotes('')
    } catch (error: any) {
      toast.error(error.message || 'Failed to reject leave request')
    } finally {
      setLoading(false)
    }
  }

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  }

  if (!leave) return null

  const totalDays = calculateDays(leave.start_date, leave.end_date)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Review Leave Request</DialogTitle>
          <DialogDescription>
            Review and approve or reject this leave request
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Staff Information */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">
              {leave.staff?.first_name} {leave.staff?.last_name}
            </span>
            <Badge variant="secondary">{leave.staff?.job_title}</Badge>
          </div>

          {/* Leave Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Start Date</span>
              </div>
              <p className="text-sm">{new Date(leave.start_date).toLocaleDateString()}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">End Date</span>
              </div>
              <p className="text-sm">{new Date(leave.end_date).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Duration</span>
            </div>
            <p className="text-sm">{totalDays} day{totalDays !== 1 ? 's' : ''}</p>
          </div>

          {/* Leave Type */}
          {leave.leave_type && (
            <div>
              <span className="text-sm font-medium me-2">Leave Type</span>
              <Badge variant="outline">{leave.leave_type.name}</Badge>
            </div>
          )}

          {/* Employee Notes */}
          {leave.notes && (
            <div className="space-y-2">
              <span className="text-sm font-medium">Employee Notes</span>
              <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                {leave.notes}
              </p>
            </div>
          )}

          {/* HR Notes */}
          <div className="space-y-2">
            <Label htmlFor="hr-notes" className="text-sm font-medium">HR Notes</Label>
            <Textarea
              id="hr-notes"
              placeholder="Add notes for approval/rejection..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[80px]"
            />
          </div>

          {/* Current Status */}
          <div>
            <span className="text-sm font-medium me-2">Current Status</span>
            <Badge 
              variant={leave.status === 'pending' ? 'secondary' : 
                      leave.status === 'approved' ? 'default' : 'destructive'}
            >
              {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
            </Badge>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false)
              setNotes('')
            }}
            disabled={loading}
          >
            Close
          </Button>
          {leave.status === 'pending' && (
            <>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Reject'}
              </Button>
              <Button
                onClick={handleApprove}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Approve'}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

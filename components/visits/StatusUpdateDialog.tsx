import React, { memo } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Visit } from '@/types/visits'
import { getAvailableStatusTransitions, getStatusDisplayName } from '@/lib/utils/visit-utils'

interface StatusUpdateDialogProps {
  visit: Visit
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedStatus: string
  setSelectedStatus: (status: string) => void
  statusNotes: string
  setStatusNotes: (notes: string) => void
  updatingStatus: boolean
  onStatusUpdate: () => void
  onCancel: () => void
}

export const StatusUpdateDialog = memo(({
  visit,
  open,
  onOpenChange,
  selectedStatus,
  setSelectedStatus,
  statusNotes,
  setStatusNotes,
  updatingStatus,
  onStatusUpdate,
  onCancel
}: StatusUpdateDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Update Visit Status</DialogTitle>
          <DialogDescription>
            Change the status of this visit. Current status: {getStatusDisplayName(visit.status)}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="status">New Status</Label>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select new status" />
              </SelectTrigger>
              <SelectContent>
                {getAvailableStatusTransitions(visit.status).map((status) => (
                  <SelectItem key={status} value={status}>
                    {getStatusDisplayName(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes about this status change..."
              value={statusNotes}
              onChange={(e) => setStatusNotes(e.target.value)}
              rows={3}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={onStatusUpdate}
            disabled={!selectedStatus || updatingStatus}
          >
            {updatingStatus ? 'Updating...' : 'Update Status'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
})

StatusUpdateDialog.displayName = 'StatusUpdateDialog'

import { useState, useCallback } from 'react'
import { visitsRepository } from '@/lib/repositories'
import { Visit, UpdateVisitStatusData } from '@/types/visits'

export const useVisitStatus = (visitId: string, onVisitUpdate: (visit: Visit) => void) => {
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [statusNotes, setStatusNotes] = useState<string>('')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const handleStatusUpdate = useCallback(async (newStatus?: string) => {
    const statusToUpdate = newStatus || selectedStatus
    if (!statusToUpdate) return

    try {
      setUpdatingStatus(true)
      const updateData: UpdateVisitStatusData = {
        status: statusToUpdate as any,
        notes: statusNotes.trim() || undefined
      }
      
      const updatedVisit = await visitsRepository.updateVisitStatus(visitId, updateData)
      onVisitUpdate(updatedVisit)
      setStatusDialogOpen(false)
      setSelectedStatus('')
      setStatusNotes('')
    } catch (err) {
      throw err
    } finally {
      setUpdatingStatus(false)
    }
  }, [visitId, selectedStatus, statusNotes, onVisitUpdate])

  const resetStatusDialog = useCallback(() => {
    setStatusDialogOpen(false)
    setSelectedStatus('')
    setStatusNotes('')
  }, [])

  return {
    statusDialogOpen,
    setStatusDialogOpen,
    selectedStatus,
    setSelectedStatus,
    statusNotes,
    setStatusNotes,
    updatingStatus,
    handleStatusUpdate,
    resetStatusDialog
  }
}

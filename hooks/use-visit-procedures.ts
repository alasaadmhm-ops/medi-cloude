import { useState, useCallback } from 'react'
import { visitsRepository } from '@/lib/repositories'
import { Visit, AddProcedureData, RemoveProcedureData } from '@/types/visits'

export const useVisitProcedures = (visitId: string, onVisitUpdate: (visit: Visit) => void) => {
  const [addProcedureDialogOpen, setAddProcedureDialogOpen] = useState(false)
  const [selectedProcedures, setSelectedProcedures] = useState<any[]>([])
  const [addingProcedures, setAddingProcedures] = useState(false)
  const [removingProcedure, setRemovingProcedure] = useState<number | null>(null)

  const handleAddProcedures = useCallback(async (visit: Visit) => {
    if (selectedProcedures.length === 0) return

    try {
      setAddingProcedures(true)
      const addData: AddProcedureData = {
        patient_id: visit.patient_id,
        visit_id: visit.id,
        procedures: selectedProcedures.map(procedure => ({
          procedure_id: procedure.id
        }))
      }
      
      await visitsRepository.addProcedures(addData)
      
      // Refresh visit data
      const updatedVisit = await visitsRepository.getVisitById(visitId)
      onVisitUpdate(updatedVisit)
      
      setAddProcedureDialogOpen(false)
      setSelectedProcedures([])
    } catch (err) {
      throw err
    } finally {
      setAddingProcedures(false)
    }
  }, [visitId, selectedProcedures, onVisitUpdate])

  const handleRemoveProcedure = useCallback(async (procedureId: number, visit: Visit) => {
    try {
      setRemovingProcedure(procedureId)
      const removeData: RemoveProcedureData = {
        visit_id: visit.id,
        procedure_id: procedureId,
        patient_id: visit.patient_id
      }
      
      await visitsRepository.removeProcedure(removeData)
      
      // Refresh visit data
      const updatedVisit = await visitsRepository.getVisitById(visitId)
      onVisitUpdate(updatedVisit)
    } catch (err) {
      throw err
    } finally {
      setRemovingProcedure(null)
    }
  }, [visitId, onVisitUpdate])

  const resetProcedureDialog = useCallback(() => {
    setAddProcedureDialogOpen(false)
    setSelectedProcedures([])
  }, [])

  return {
    addProcedureDialogOpen,
    setAddProcedureDialogOpen,
    selectedProcedures,
    setSelectedProcedures,
    addingProcedures,
    removingProcedure,
    handleAddProcedures,
    handleRemoveProcedure,
    resetProcedureDialog
  }
}

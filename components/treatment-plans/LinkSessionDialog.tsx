'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Check, X } from 'lucide-react'
import { treatmentPlansRepository } from '@/lib/repositories'
import { TreatmentPlan, TreatmentPlanProcedure } from '@/types'
import { toast } from 'sonner'

interface LinkSessionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  visitId: number
  patientId: number
  onSuccess?: () => void
}

export default function LinkSessionDialog({
  open,
  onOpenChange,
  visitId,
  patientId,
  onSuccess
}: LinkSessionDialogProps) {
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedSession, setSelectedSession] = useState<{
    procedureId: number
    sessionNumber: number
  } | null>(null)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open && patientId) {
      fetchTreatmentPlans()
    }
  }, [open, patientId])

  const fetchTreatmentPlans = async () => {
    setLoading(true)
    try {
      const plans = await treatmentPlansRepository.getTreatmentPlansByPatient(patientId)
      setTreatmentPlans(plans)
    } catch (error) {
      console.error('Failed to fetch treatment plans:', error)
      toast.error('Failed to load treatment plans')
    } finally {
      setLoading(false)
    }
  }

  const isSessionLinked = (procedure: TreatmentPlanProcedure, sessionNumber: number): boolean => {
    return procedure.sessions?.some(s => s.session_number === sessionNumber && s.visit_id) || false
  }

  const handleSessionClick = (procedureId: number, sessionNumber: number, procedure: TreatmentPlanProcedure) => {
    // Don't allow selecting already linked sessions
    if (isSessionLinked(procedure, sessionNumber)) {
      return
    }
    setSelectedSession({ procedureId, sessionNumber })
    setNotes('')
  }

  const handleSubmit = async () => {
    if (!selectedSession) return

    setSubmitting(true)
    try {
      await treatmentPlansRepository.linkSessionToVisit({
        treatment_plan_procedure_id: selectedSession.procedureId,
        session_number: selectedSession.sessionNumber,
        visit_id: visitId,
        notes: notes || undefined
      })
      toast.success('Session linked to visit successfully')
      onSuccess?.()
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to link session:', error)
      toast.error('Failed to link session to visit')
    } finally {
      setSubmitting(false)
    }
  }

  const hasAnyProcedures = treatmentPlans.some(plan => plan.procedures && plan.procedures.length > 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Link Treatment Session to Visit</DialogTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Select a session box below to link it to this visit. Sessions already linked to other visits are marked with a checkmark.
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : !hasAnyProcedures ? (
            <div className="text-center py-12">
              <X className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No treatment plans with procedures found for this patient</p>
            </div>
          ) : (
            <>
              {treatmentPlans.map((plan) => (
                plan.procedures && plan.procedures.length > 0 && (
                  <div key={plan.id} className="space-y-3">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-sm font-medium">{plan.name}</span>
                      <Badge variant="outline" className="font-medium">
                        {plan.plan_number || `Plan #${plan.id}`}
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      {plan.procedures.map((procedure) => (
                        <Card key={procedure.id}>
                          <CardContent className="px-4">
                            <div className="space-y-3">
                              <div>
                                <h4 className="font-medium">{procedure.procedure_name}</h4>
                                {procedure.tooth_site && (
                                  <p className="text-sm text-muted-foreground">
                                    Tooth: {procedure.tooth_site}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap gap-2">
                                {Array.from({ length: procedure.required_sessions }, (_, i) => i + 1).map((sessionNum) => {
                                  const isLinked = isSessionLinked(procedure, sessionNum)
                                  const isSelected = selectedSession?.procedureId === procedure.id && 
                                                    selectedSession?.sessionNumber === sessionNum

                                  return (
                                    <button
                                      key={sessionNum}
                                      onClick={() => handleSessionClick(procedure.id, sessionNum, procedure)}
                                      disabled={isLinked}
                                      className={`
                                        relative w-16 h-16 rounded-lg border-2 transition-all
                                        flex items-center justify-center font-medium
                                        ${isLinked 
                                          ? 'border-green-500 bg-green-50 cursor-not-allowed opacity-75'
                                          : isSelected 
                                            ? 'border-primary bg-primary/10 shadow-md scale-105 cursor-pointer' 
                                            : 'border-muted hover:border-primary/50 hover:bg-muted/50 cursor-pointer'
                                        }
                                      `}
                                    >
                                      {isLinked ? (
                                        <Check className="h-6 w-6 text-green-600" />
                                      ) : (
                                        <span className="text-lg">{sessionNum}</span>
                                      )}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )
              ))}

              {selectedSession && (
                <div className="space-y-2 pt-4 border-t">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any notes for this session..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={!selectedSession || submitting}
          >
            {submitting ? 'Linking...' : 'Link Session'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

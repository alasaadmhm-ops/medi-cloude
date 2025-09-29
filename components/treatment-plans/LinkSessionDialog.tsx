'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Calendar, Link, CheckCircle, Clock, User } from 'lucide-react'
import { treatmentPlansRepository } from '@/lib/repositories'
import { TreatmentPlanSession } from '@/types'

interface LinkSessionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  visitId: number
  patientId: number
  onSuccess?: () => void
}

interface AvailableSession extends TreatmentPlanSession {
  procedure?: {
    id: number
    procedure_name: string
    treatment_plan: {
      id: number
      description: string
    }
  }
}

export default function LinkSessionDialog({
  open,
  onOpenChange,
  visitId,
  patientId,
  onSuccess
}: LinkSessionDialogProps) {
  const [availableSessions, setAvailableSessions] = useState<AvailableSession[]>([])
  const [loading, setLoading] = useState(false)
  const [linking, setLinking] = useState<number | null>(null)

  useEffect(() => {
    if (open && patientId) {
      fetchAvailableSessions()
    }
  }, [open, patientId])

  const fetchAvailableSessions = async () => {
    setLoading(true)
    try {
      // Get treatment plans for patient
      const treatmentPlans = await treatmentPlansRepository.getTreatmentPlansByPatient(patientId)
      
      // Extract unlinked sessions
      const sessions: AvailableSession[] = []
      treatmentPlans.forEach(plan => {
        plan.procedures?.forEach(procedure => {
          procedure.sessions?.forEach(session => {
            // Only include sessions that are not already linked to a visit
            if (!session.visit_id && (session.status === 'planned' || session.status === 'scheduled' || session.status === 'in_progress')) {
              sessions.push({
                ...session,
                procedure: {
                  id: procedure.id,
                  procedure_name: procedure.procedure_name,
                  treatment_plan: {
                    id: plan.id,
                    description: plan.description
                  }
                }
              })
            }
          })
        })
      })
      
      setAvailableSessions(sessions)
    } catch (error) {
      console.error('Failed to fetch available sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const linkSession = async (sessionId: number) => {
    setLinking(sessionId)
    try {
      await treatmentPlansRepository.linkSessionToVisit(sessionId, { visit_id: visitId })
      onSuccess?.()
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to link session:', error)
    } finally {
      setLinking(null)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not scheduled'
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link className="h-5 w-5" />
            Link Treatment Session to Visit
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-24 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : availableSessions.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <p className="text-muted-foreground">No unlinked treatment sessions available for this patient</p>
              <p className="text-sm text-muted-foreground mt-2">
                All sessions are either completed or already linked to other visits
              </p>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Select a treatment session to link to this visit. Only unlinked sessions are shown.
              </p>
              
              <div className="space-y-3">
                {availableSessions.map((session) => (
                  <Card key={session.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 space-y-2">
                          <div>
                            <h4 className="font-medium text-lg">
                              {session.procedure?.procedure_name}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              {session.procedure?.treatment_plan.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <User className="h-4 w-4" />
                              <span>Session {session.session_number}</span>
                            </div>
                            
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{formatDate(session.planned_date)}</span>
                            </div>
                            
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{session.duration || 60} minutes</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Badge 
                              variant={
                                session.status === 'planned' ? 'default' : 
                                session.status === 'scheduled' ? 'secondary' :
                                session.status === 'in_progress' ? 'destructive' : 'outline'
                              }
                            >
                              {session.status}
                            </Badge>
                            <Badge variant="outline">
                              Plan #{session.procedure?.treatment_plan.id}
                            </Badge>
                          </div>

                          {session.notes && (
                            <p className="text-sm text-muted-foreground bg-muted/30 p-2 rounded">
                              {session.notes}
                            </p>
                          )}
                        </div>

                        <div className="ml-4">
                          <Button
                            onClick={() => linkSession(session.id)}
                            disabled={linking !== null}
                            size="sm"
                          >
                            {linking === session.id ? (
                              'Linking...'
                            ) : (
                              <>
                                <Link className="h-4 w-4 mr-2" />
                                Link to Visit
                              </>
                            )} 
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="border-t pt-4">
          <div className="flex items-center justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

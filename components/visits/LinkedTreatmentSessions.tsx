'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, FileText, CheckCircle, Clock, ExternalLink } from 'lucide-react'
import { treatmentPlansRepository } from '@/lib/repositories'
import { TreatmentPlan } from '@/types'

interface LinkedTreatmentSessionsProps {
  visitId: number
  patientId: number
}

interface LinkedSession {
  id: number
  session_number: number
  status: string
  planned_date?: string
  duration?: number
  notes?: string
  procedure: {
    id: number
    procedure_name: string
    tooth_site?: string
    treatment_plan: {
      id: number
      description: string
      status: string
    }
  }
}

export default function LinkedTreatmentSessions({
  visitId,
  patientId
}: LinkedTreatmentSessionsProps) {
  const [linkedSessions, setLinkedSessions] = useState<LinkedSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLinkedSessions()
  }, [visitId, patientId])

  const fetchLinkedSessions = async () => {
    setLoading(true)
    try {
      // Get treatment plans for patient
      const treatmentPlans = await treatmentPlansRepository.getTreatmentPlansByPatient(patientId)
      
      // Extract sessions linked to this visit
      const sessions: LinkedSession[] = []
      treatmentPlans.forEach(plan => {
        plan.procedures?.forEach(procedure => {
          procedure.sessions?.forEach(session => {
            if (session.visit_id === visitId) {
              sessions.push({
                id: session.id,
                session_number: session.session_number,
                status: session.status,
                planned_date: session.planned_date,
                duration: session.duration,
                notes: session.notes,
                procedure: {
                  id: procedure.id,
                  procedure_name: procedure.procedure_name,
                  tooth_site: procedure.tooth_site,
                  treatment_plan: {
                    id: plan.id,
                    description: plan.description,
                    status: plan.status
                  }
                }
              })
            }
          })
        })
      })
      
      setLinkedSessions(sessions)
    } catch (error) {
      console.error('Failed to fetch linked sessions:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not scheduled'
    return new Date(dateString).toLocaleDateString()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planned': return 'bg-blue-500'
      case 'scheduled': return 'bg-purple-500'
      case 'in_progress': return 'bg-yellow-500' 
      case 'completed': return 'bg-green-500'
      case 'cancelled': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-8 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <FileText className="h-5 w-5" />
          Linked Treatment Sessions ({linkedSessions.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        {linkedSessions.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No treatment sessions linked to this visit
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {linkedSessions.map((session) => (
              <div key={session.id} className="border rounded-lg p-4 bg-muted/20">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="font-medium">{session.procedure.procedure_name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {session.procedure.treatment_plan.description}
                    </p>
                    {session.procedure.tooth_site && (
                      <p className="text-xs text-muted-foreground">
                        Tooth: {session.procedure.tooth_site}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={`${getStatusColor(session.status)} text-white`}>
                      {session.status}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      Plan #{session.procedure.treatment_plan.id}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-muted-foreground mb-3">
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" />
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

                {session.notes && (
                  <div className="text-sm bg-muted/40 p-2 rounded mb-3">
                    <strong>Notes:</strong> {session.notes}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <Badge 
                    variant={session.procedure.treatment_plan.status === 'active' ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    Plan Status: {session.procedure.treatment_plan.status}
                  </Badge>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // TODO: Navigate to treatment plan details
                      console.log('View treatment plan:', session.procedure.treatment_plan.id)
                    }}
                  >
                    <ExternalLink className="h-4 w-4 mr-1" />
                    View Plan
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

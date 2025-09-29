'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ChevronDown, ChevronRight, Clock, Calendar, Users, FileText, Link, Plus } from 'lucide-react'
import { treatmentPlansRepository } from '@/lib/repositories'
import { TreatmentPlan } from '@/types'
import { format } from 'date-fns'
import LinkSessionDialog from '@/components/treatment-plans/LinkSessionDialog'
import CreateTreatmentPlanFromVisitModal from '@/components/treatment-plans/CreateTreatmentPlanFromVisitModal'
import CreateSessionDialog from '@/components/treatment-plans/CreateSessionDialog'

interface TreatmentPlansTabProps {
  patientId: number
  visitId?: number
}

const statusColors = {
  draft: 'bg-gray-500',
  active: 'bg-blue-500',
  completed: 'bg-green-500',
  cancelled: 'bg-red-500',
  closed: 'bg-purple-500',
}

const statusLabels = {
  draft: 'Draft',
  active: 'Active',
  completed: 'Completed',
  cancelled: 'Cancelled',
  closed: 'Closed',
}

const procedureStatusColors = {
  not_started: 'bg-gray-500',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  cancelled: 'bg-red-500',
}

const procedureStatusLabels = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export function TreatmentPlansTab({ patientId, visitId }: TreatmentPlansTabProps) {
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedPlans, setExpandedPlans] = useState<Set<number>>(new Set())
  const [linkSessionOpen, setLinkSessionOpen] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [createSessionOpen, setCreateSessionOpen] = useState(false)
  const [selectedProcedure, setSelectedProcedure] = useState<{
    id: number
    requiredSessions: number
    existingSessionNumbers: number[]
  } | null>(null)

  useEffect(() => {
    const fetchTreatmentPlans = async () => {
      if (!patientId) return
      
      setLoading(true)
      setError(null)
      
      try {
        const plans = await treatmentPlansRepository.getTreatmentPlansByPatient(patientId)
        setTreatmentPlans(plans)
      } catch (err) {
        console.error('Failed to fetch treatment plans:', err)
        setError('Failed to load treatment plans')
      } finally {
        setLoading(false)
      }
    }

    fetchTreatmentPlans()
  }, [patientId])

  const togglePlanExpansion = (planId: number) => {
    setExpandedPlans(prev => {
      const newSet = new Set(prev)
      if (newSet.has(planId)) {
        newSet.delete(planId)
      } else {
        newSet.add(planId)
      }
      return newSet
    })
  }

  const handleCreateSuccess = () => {
    const fetchTreatmentPlans = async () => {
      try {
        const plans = await treatmentPlansRepository.getTreatmentPlansByPatient(patientId)
        setTreatmentPlans(plans)
      } catch (err) {
        console.error('Failed to refresh treatment plans:', err)
      }
    }
    fetchTreatmentPlans()
  }

  const handleCreateSession = (procedure: { id: number; required_sessions: number; sessions?: any[] }) => {
    const existingSessionNumbers = procedure.sessions?.map(s => s.session_number) || []
    setSelectedProcedure({
      id: procedure.id,
      requiredSessions: procedure.required_sessions,
      existingSessionNumbers
    })
    setCreateSessionOpen(true)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-2 w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded mb-4 w-1/2"></div>
                <div className="h-2 bg-gray-200 rounded w-full"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (treatmentPlans.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No treatment plans found for this patient</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Treatment Plans ({treatmentPlans.length})</h3>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Treatment Plan
          </Button>
          {visitId && (
            <Button
              variant="outline"
              onClick={() => setLinkSessionOpen(true)}
              className="flex items-center gap-2"
            >
              <Link className="h-4 w-4" />
              Link Session to Visit
            </Button>
          )}
        </div>
      </div>

      {/* Link Session Dialog */}
      {visitId && (
        <LinkSessionDialog
          open={linkSessionOpen}
          onOpenChange={setLinkSessionOpen}
          visitId={visitId}
          patientId={patientId}
          onSuccess={() => {
            // Refresh treatment plans to show updated session links
            const fetchTreatmentPlans = async () => {
              try {
                const plans = await treatmentPlansRepository.getTreatmentPlansByPatient(patientId)
                setTreatmentPlans(plans)
              } catch (err) {
                console.error('Failed to refresh treatment plans:', err)
              }
            }
            fetchTreatmentPlans()
          }}
        />
      )}

      {/* Create Treatment Plan Modal */}
      <CreateTreatmentPlanFromVisitModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={handleCreateSuccess}
        patientId={patientId}
      />

      {/* Create Session Dialog */}
      {selectedProcedure && (
        <CreateSessionDialog
          open={createSessionOpen}
          onOpenChange={setCreateSessionOpen}
          onSuccess={handleCreateSuccess}
          treatmentPlanProcedureId={selectedProcedure.id}
          requiredSessions={3}
          existingSessionNumbers={selectedProcedure.existingSessionNumbers}
        />
      )}

      {treatmentPlans.map((plan) => {
        const isExpanded = expandedPlans.has(plan.id)
        const completionPercentage = plan.completeness.percentage || 0

        return (
          <Card key={plan.id}>
            <Collapsible>
              <CollapsibleTrigger 
                className="w-full"
                onClick={() => togglePlanExpansion(plan.id)}
              >
                <CardHeader className="hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                      <div className="text-left">
                        <CardTitle className="text-base">{plan.description}</CardTitle>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={`${statusColors[plan.status]} text-white text-xs`}>
                            {statusLabels[plan.status]}
                          </Badge>
                          {plan.main_doctor && (
                            <span className="text-sm text-muted-foreground">
                              Dr. {plan.main_doctor.first_name} {plan.main_doctor.last_name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm font-medium">{completionPercentage}%</div>
                        <Progress value={completionPercentage} className="w-16 h-2" />
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {plan.procedures?.length || 0} procedures
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="space-y-6">
                    {/* Plan Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-sm font-medium">Start Date</div>
                          <div className="text-sm text-muted-foreground">
                            {format(new Date(plan.start_date), 'MMM d, yyyy')}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="text-sm font-medium">End Date</div>
                          <div className="text-sm text-muted-foreground">
                            {format(new Date(plan.end_date), 'MMM d, yyyy')}
                          </div>
                        </div>
                      </div>
                      {plan.insurance_company && (
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="text-sm font-medium">Insurance</div>
                            <div className="text-sm text-muted-foreground">
                              {plan.insurance_company}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Doctors */}
                    {plan.doctors && plan.doctors.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Assigned Doctors
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {plan.doctors.map((doctor) => (
                            <div key={doctor.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div>
                                <div className="font-medium">
                                  Dr. {doctor.doctor?.first_name} {doctor.doctor?.last_name}
                                </div>
                                {doctor.doctor?.specialty && (
                                  <div className="text-sm text-muted-foreground">
                                    {doctor.doctor.specialty.name}
                                  </div>
                                )}
                              </div>
                              <Badge variant="outline" className="capitalize">
                                {doctor.role}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Procedures */}
                    {plan.procedures && plan.procedures.length > 0 && (
                      <div>
                        <h4 className="text-sm font-medium mb-3">Procedures ({plan.procedures.length})</h4>
                        <div className="space-y-3">
                          {plan.procedures.map((procedure) => (
                            <div key={procedure.id} className="border rounded-lg p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <h5 className="font-medium">{procedure.procedure_name}</h5>
                                  {procedure.tooth_site && (
                                    <p className="text-sm text-muted-foreground">
                                      Tooth: {procedure.tooth_site}
                                    </p>
                                  )}
                                  {procedure.notes && (
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {procedure.notes}
                                    </p>
                                  )}
                                </div>
                                <Badge className={`${procedureStatusColors[procedure.status]} text-white`}>
                                  {procedureStatusLabels[procedure.status]}
                                </Badge>
                              </div>
                              
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="font-medium">Sessions:</span>
                                  <span className="ml-1">{procedure.required_sessions}</span>
                                </div>
                                <div>
                                  <span className="font-medium">Cost:</span>
                                  <span className="ml-1">${procedure.estimated_cost}</span>
                                </div>
                                <div>
                                  <span className="font-medium">Insurance:</span>
                                  <span className="ml-1">{procedure.covered_by_insurance ? 'Yes' : 'No'}</span>
                                </div>
                                {procedure.insurance_coverage_percentage && (
                                  <div>
                                    <span className="font-medium">Coverage:</span>
                                    <span className="ml-1">{procedure.insurance_coverage_percentage}%</span>
                                  </div>
                                )}
                              </div>

                              {/* Sessions */}
                              <div className="mt-3 pt-3 border-t">
                                <div className="flex items-center justify-between mb-2">
                                  <h6 className="text-sm font-medium">
                                    Sessions ({procedure.sessions?.length || 0}/{procedure.required_sessions})
                                  </h6>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCreateSession(procedure)}
                                    disabled={(procedure.sessions?.length || 0) >= procedure.required_sessions}
                                    className="h-7 text-xs"
                                  >
                                    <Plus className="h-3 w-3 mr-1" />
                                    Create Session
                                  </Button>
                                </div>
                                
                                {procedure.sessions && procedure.sessions.length > 0 ? (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                    {procedure.sessions.map((session) => (
                                      <div key={session.id} className="flex items-center justify-between p-2 bg-muted/30 rounded">
                                        <span>Session {session.session_number}</span>
                                        <Badge variant="outline" className="text-xs">
                                          {session.status}
                                        </Badge>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-sm text-muted-foreground">
                                    No sessions created yet. Click "Create Session" to add the first session.
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        )
      })}
    </div>
  )
}

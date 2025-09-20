import { Badge } from '@/components/ui/badge'
import { FileText, DollarSign, Calendar, Shield } from 'lucide-react'
import { TreatmentPlanProcedure } from '@/types'

interface TreatmentPlanProceduresViewFieldProps {
  value?: TreatmentPlanProcedure[]
  label: string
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

export default function TreatmentPlanProceduresViewField({
  value,
  label
}: TreatmentPlanProceduresViewFieldProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <FileText className="h-4 w-4 text-muted-foreground" />
        <label className="text-sm font-medium text-muted-foreground">{label}</label>
      </div>
      <div>
        {value && value.length > 0 ? (
          <div className="space-y-4">
            {value.map((procedure) => (
              <div key={procedure.id} className="border rounded-lg p-4 bg-muted/20">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h5 className="font-medium text-base">{procedure.procedure_name}</h5>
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
                  <Badge 
                    className={`${procedureStatusColors[procedure.status]} text-white`}
                  >
                    {procedureStatusLabels[procedure.status]}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <span className="font-medium">Sessions:</span>
                      <span className="ml-1">{procedure.required_sessions}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <span className="font-medium">Cost:</span>
                      <span className="ml-1">${procedure.estimated_cost}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <span className="font-medium">Insurance:</span>
                      <span className="ml-1">{procedure.covered_by_insurance ? 'Covered' : 'Not Covered'}</span>
                    </div>
                  </div>
                  {procedure.insurance_coverage_percentage && (
                    <div>
                      <span className="font-medium">Coverage:</span>
                      <span className="ml-1">{procedure.insurance_coverage_percentage}%</span>
                    </div>
                  )}
                </div>

                {procedure.insurance_covered_amount && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-sm">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="font-medium text-green-800">Insurance Covers:</span>
                        <span className="ml-1 text-green-700">${procedure.insurance_covered_amount}</span>
                      </div>
                      <div>
                        <span className="font-medium text-green-800">Patient Pays:</span>
                        <span className="ml-1 text-green-700">${procedure.patient_expected_amount || 0}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sessions Summary */}
                {procedure.sessions && procedure.sessions.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <h6 className="text-sm font-medium mb-2 flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Sessions ({procedure.sessions.length})
                    </h6>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      {procedure.sessions.map((session) => (
                        <div key={session.id} className="flex items-center justify-between p-2 bg-muted/40 rounded">
                          <span>Session {session.session_number}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              {session.status}
                            </Badge>
                            {session.visit_id && (
                              <span className="text-xs text-blue-600">Visit #{session.visit_id}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">No procedures defined</span>
        )}
      </div>
    </div>
  )
}

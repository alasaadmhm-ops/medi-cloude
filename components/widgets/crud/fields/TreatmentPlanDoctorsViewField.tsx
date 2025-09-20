import { Badge } from '@/components/ui/badge'
import { Users } from 'lucide-react'
import { TreatmentPlanDoctor } from '@/types'

interface TreatmentPlanDoctorsViewFieldProps {
  value?: TreatmentPlanDoctor[]
  label: string
}

const roleColors = {
  lead: 'bg-blue-600',
  consultant: 'bg-green-600',
  assistant: 'bg-orange-600',
}

const roleLabels = {
  lead: 'Lead Doctor',
  consultant: 'Consultant', 
  assistant: 'Assistant',
}

export default function TreatmentPlanDoctorsViewField({
  value,
  label
}: TreatmentPlanDoctorsViewFieldProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Users className="h-4 w-4 text-muted-foreground" />
        <label className="text-sm font-medium text-muted-foreground">{label}</label>
      </div>
      <div>
        {value && value.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {value.map((doctorAssignment) => (
              <div key={doctorAssignment.id} className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
                <div>
                  <div className="font-medium">
                    Dr. {doctorAssignment.doctor?.first_name} {doctorAssignment.doctor?.last_name}
                  </div>
                  {doctorAssignment.doctor?.specialty && (
                    <div className="text-sm text-muted-foreground">
                      {doctorAssignment.doctor.specialty.name}
                    </div>
                  )}
                </div>
                <Badge 
                  className={`${roleColors[doctorAssignment.role as keyof typeof roleColors] || 'bg-gray-500'} text-white`}
                >
                  {roleLabels[doctorAssignment.role as keyof typeof roleLabels] || doctorAssignment.role}
                </Badge>
              </div>
            ))}
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">No doctors assigned</span>
        )}
      </div>
    </div>
  )
}

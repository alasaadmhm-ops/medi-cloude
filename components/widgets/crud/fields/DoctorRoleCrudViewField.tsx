import { Badge } from '@/components/ui/badge'

interface DoctorRoleCrudViewFieldProps {
  value?: string
  label: string
}

const roleLabels = {
  lead: 'Lead Doctor',
  consultant: 'Consultant',
  assistant: 'Assistant',
}

const roleColors = {
  lead: 'bg-blue-600',
  consultant: 'bg-green-600',
  assistant: 'bg-orange-600',
}

export default function DoctorRoleCrudViewField({
  value,
  label
}: DoctorRoleCrudViewFieldProps) {
  const displayValue = value && roleLabels[value as keyof typeof roleLabels] ? roleLabels[value as keyof typeof roleLabels] : value
  const colorClass = value && roleColors[value as keyof typeof roleColors] ? roleColors[value as keyof typeof roleColors] : 'bg-gray-500'

  return (
    <div className="space-y-1">
      <label className="text-sm font-medium text-muted-foreground">{label}</label>
      <div>
        {displayValue ? (
          <Badge className={`${colorClass} text-white`}>
            {displayValue}
          </Badge>
        ) : (
          <span className="text-sm text-muted-foreground">-</span>
        )}
      </div>
    </div>
  )
}

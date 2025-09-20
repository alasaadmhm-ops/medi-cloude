import { Badge } from '@/components/ui/badge'

interface TreatmentPlanStatusCrudViewFieldProps {
  value?: string
  label: string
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

export default function TreatmentPlanStatusCrudViewField({
  value,
  label
}: TreatmentPlanStatusCrudViewFieldProps) {
  const displayValue = value && statusLabels[value as keyof typeof statusLabels] ? statusLabels[value as keyof typeof statusLabels] : value
  const colorClass = value && statusColors[value as keyof typeof statusColors] ? statusColors[value as keyof typeof statusColors] : 'bg-gray-500'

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

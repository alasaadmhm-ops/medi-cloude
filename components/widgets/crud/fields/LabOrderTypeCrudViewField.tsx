interface LabOrderTypeCrudViewFieldProps {
  label: string
  value?: string
}

const LAB_ORDER_TYPE_LABELS: Record<string, string> = {
  prosthetic: 'Prosthetic',
  implant: 'Implant',
  orthodontic: 'Orthodontic',
  lab_service: 'Lab Service',
  other: 'Other',
}

export function LabOrderTypeCrudViewField({ label, value }: LabOrderTypeCrudViewFieldProps) {
  const displayValue = value ? LAB_ORDER_TYPE_LABELS[value] || value : '-'
  
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {displayValue}
      </div>
    </div>
  )
}

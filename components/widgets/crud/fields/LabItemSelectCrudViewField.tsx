interface LabItemSelectCrudViewFieldProps {
  label: string
  value?: string
  labItem?: {
    id: number
    name: string
    description?: string
  }
}

export function LabItemSelectCrudViewField({ label, value, labItem }: LabItemSelectCrudViewFieldProps) {
  const displayValue = labItem ? `${labItem.name}${labItem.description ? ` - ${labItem.description}` : ''}` : value || '-'
  
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {displayValue}
      </div>
    </div>
  )
}

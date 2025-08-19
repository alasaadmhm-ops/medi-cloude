interface SocialStatusSelectCrudViewFieldProps {
  label: string
  value?: string
}

export function SocialStatusSelectCrudViewField({ label, value }: SocialStatusSelectCrudViewFieldProps) {
  const getStatusDisplay = () => {
    switch (value) {
      case 'single': return 'Single'
      case 'married': return 'Married'
      case 'divorced': return 'Divorced'
      case 'widowed': return 'Widowed'
      case 'separated': return 'Separated'
      default: return value || '-'
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {getStatusDisplay()}
      </div>
    </div>
  )
}

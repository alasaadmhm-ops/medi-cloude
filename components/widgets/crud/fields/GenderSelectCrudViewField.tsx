interface GenderSelectCrudViewFieldProps {
  label: string
  value?: boolean
}

export function GenderSelectCrudViewField({ label, value }: GenderSelectCrudViewFieldProps) {
  const getGenderDisplay = () => {
    if (value === true) return 'Male'
    if (value === false) return 'Female'
    return '-'
  }

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {getGenderDisplay()}
      </div>
    </div>
  )
}

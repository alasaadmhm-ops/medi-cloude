interface SelectOption {
  label: string
  value: string
}

interface SelectCrudViewFieldProps {
  label: string
  value?: string
  options: SelectOption[]
}

export function SelectCrudViewField({ label, value, options }: SelectCrudViewFieldProps) {
  const selectedOption = options.find(option => option.value === value)
  
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {selectedOption?.label || value || '-'}
      </div>
    </div>
  )
}

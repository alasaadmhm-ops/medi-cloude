interface NumberCrudViewFieldProps {
  label: string
  value?: number
}

export function NumberCrudViewField({ label, value }: NumberCrudViewFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {value !== undefined && value !== null ? value : '-'}
      </div>
    </div>
  )
}

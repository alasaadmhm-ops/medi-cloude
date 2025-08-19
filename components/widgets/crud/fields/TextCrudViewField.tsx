interface TextCrudViewFieldProps {
  label: string
  value?: string
}

export function TextCrudViewField({ label, value }: TextCrudViewFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {value || '-'}
      </div>
    </div>
  )
}

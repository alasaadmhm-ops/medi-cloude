interface TextareaCrudViewFieldProps {
  label: string
  value?: string
}

export function TextareaCrudViewField({ label, value }: TextareaCrudViewFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[80px] whitespace-pre-wrap">
        {value || '-'}
      </div>
    </div>
  )
}

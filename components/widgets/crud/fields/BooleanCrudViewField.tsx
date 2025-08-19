import { Check, X } from 'lucide-react'

interface BooleanCrudViewFieldProps {
  label: string
  value?: boolean
  description?: string
}

export function BooleanCrudViewField({ label, value, description }: BooleanCrudViewFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center gap-2">
        {value ? (
          <>
            <Check className="h-4 w-4 text-green-600" />
            <span>Yes</span>
          </>
        ) : (
          <>
            <X className="h-4 w-4 text-red-600" />
            <span>No</span>
          </>
        )}
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  )
}

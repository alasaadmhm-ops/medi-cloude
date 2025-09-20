import { Badge } from "@/components/ui/badge"

interface BadgesCrudViewFieldProps {
  label: string
  value?: any[]
  labelKey?: string
}

export function BadgesCrudViewField({ label, value, labelKey = 'display_name' }: BadgesCrudViewFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="flex flex-row gap-2 flex-wrap bg-muted/50 rounded-md p-3">
        {value?.map((item: any, index) => (
          <Badge key={item.id || index}>{item[labelKey]}</Badge>
        ))}
      </div>
    </div>
  )
}

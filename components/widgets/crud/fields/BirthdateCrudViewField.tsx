interface BirthdateCrudViewFieldProps {
  label: string
  value?: string
}

export function BirthdateCrudViewField({ label, value }: BirthdateCrudViewFieldProps) {
  const formatBirthdate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      const now = new Date()
      
      const age = now.getFullYear() - date.getFullYear() - 
        (now.getMonth() < date.getMonth() || 
         (now.getMonth() === date.getMonth() && now.getDate() < date.getDate()) ? 1 : 0)
      
      return `${date.toLocaleDateString()} (${age} years old)`
    } catch {
      return dateString
    }
  }

  return (
    <div className="grid grid-cols-3 items-center gap-4 py-2">
      <label className="text-sm font-medium">{label}</label>
      <div className="col-span-2 text-sm">
        {value ? formatBirthdate(value) : '-'}
      </div>
    </div>
  )
}

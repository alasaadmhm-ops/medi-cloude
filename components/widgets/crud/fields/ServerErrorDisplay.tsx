interface ServerErrorDisplayProps {
  serverError?: string
}

export function ServerErrorDisplay({ serverError }: ServerErrorDisplayProps) {
  if (!serverError) return null
  
  return (
    <div className="text-sm font-medium text-destructive">
      {serverError}
    </div>
  )
}

import { useState, useEffect } from 'react'
import { CrudRepository } from '@/lib/repositories/crud.repository'

interface RelatedEntity {
  id: number
  name: string
}

interface RelatedEntityCrudViewFieldProps {
  label: string
  value?: string | number
  endpoint: string
  nameKey?: string
}

export function RelatedEntityCrudViewField({ label, value, endpoint, nameKey = 'name' }: RelatedEntityCrudViewFieldProps) {
  const [entityName, setEntityName] = useState<string>('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!value) {
      setEntityName('-')
      return
    }

    const fetchEntityName = async () => {
      try {
        setLoading(true)
        const repository = new CrudRepository<RelatedEntity>(endpoint)
        const entity = await repository.findOne(Number(value))
        setEntityName(entity[nameKey as keyof RelatedEntity] ? `${entity[nameKey as keyof RelatedEntity]}` : `ID: ${value}`)
      } catch (error) {
        console.error(`Failed to fetch entity from ${endpoint}:`, error)
        setEntityName(`ID: ${value}`)
      } finally {
        setLoading(false)
      }
    }

    fetchEntityName()
  }, [value, endpoint, nameKey])

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium leading-none">{label}</label>
      <div className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md min-h-[40px] flex items-center">
        {loading ? 'Loading...' : entityName}
      </div>
    </div>
  )
}

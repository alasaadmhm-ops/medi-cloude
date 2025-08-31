import { useEffect, useState, useCallback } from 'react'
import { visitsRepository } from '@/lib/repositories'
import { Visit } from '@/types/visits'

export const useVisitData = (visitId: string) => {
  const [visit, setVisit] = useState<Visit | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchVisit = useCallback(async () => {
    try {
      setLoading(true)
      const visitData = await visitsRepository.getVisitById(visitId)
      setVisit(visitData)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch visit')
    } finally {
      setLoading(false)
    }
  }, [visitId])

  const refreshVisit = useCallback(() => {
    fetchVisit()
  }, [fetchVisit])

  useEffect(() => {
    fetchVisit()
  }, [fetchVisit])

  return {
    visit,
    loading,
    error,
    refreshVisit,
    setVisit
  }
}

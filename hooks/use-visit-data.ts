import { useEffect, useState, useCallback } from 'react'
import { visitsRepository } from '@/lib/repositories'
import { Visit } from '@/types/visits'

export const useVisitData = (visitId: string) => {
  const [visit, setVisit] = useState<Visit | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchVisit = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true)
      }
      const visitData = await visitsRepository.getVisitById(visitId)
      setVisit(visitData)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch visit')
    } finally {
      if (!silent) {
        setLoading(false)
      }
    }
  }, [visitId])

  const refreshVisit = useCallback(() => {
    // Silent refresh - fetch data without showing loader
    fetchVisit(true)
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

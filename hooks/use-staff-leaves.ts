import { useState, useEffect, useCallback } from 'react'
import { staffLeavesRepository } from '@/lib/repositories/hr/staff-leaves.repository'
import { StaffLeaveBalance } from '@/types'

export function useStaffLeaves() {
  const [leaveBalance, setLeaveBalance] = useState<StaffLeaveBalance | null>(null)
  const [loadingBalance, setLoadingBalance] = useState(true)

  const loadLeaveBalance = useCallback(async () => {
    try {
      setLoadingBalance(true)
      const balance = await staffLeavesRepository.getLeaveBalance()
      console.log(balance)
      setLeaveBalance(balance)
    } catch (error: any) {
      console.error('Error loading leave balance:', error)
    } finally {
      setLoadingBalance(false)
    }
  }, [])

  useEffect(() => {
    loadLeaveBalance()
  }, [loadLeaveBalance])

  return {
    leaveBalance,
    loadingBalance,
    refreshLeaveBalance: loadLeaveBalance
  }
}

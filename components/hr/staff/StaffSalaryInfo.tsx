'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { DollarSign, TrendingUp, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'

import { staffRepository } from '@/lib/repositories'

interface StaffSalaryInfoProps {
  staffId: number
}

export default function StaffSalaryInfo({ staffId }: StaffSalaryInfoProps) {
  const [salaryData, setSalaryData] = useState<{ salary: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [showSalary, setShowSalary] = useState(false)

  const loadSalaryData = async () => {
    try {
      setLoading(true)
      const data = await staffRepository.getStaffSalary(staffId)
      setSalaryData(data)
    } catch (error: any) {
      toast.error('Failed to load salary information')
      console.error('Error loading salary:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSalaryData()
  }, [staffId, loadSalaryData])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatSalaryDisplay = (amount: number) => {
    return showSalary ? formatCurrency(amount) : '••••••'
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Salary Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!salaryData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Salary Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Unable to load salary information</p>
            <Button variant="outline" onClick={loadSalaryData} className="mt-4">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Salary Information
        </CardTitle>
        <CardDescription>
          Current salary details for this staff member
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Current Salary Display */}
          <div className="flex items-center justify-between p-6 bg-muted/50 rounded-lg">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Current Monthly Salary</p>
              <p className="text-2xl font-bold flex items-center gap-3">
                {formatSalaryDisplay(salaryData.salary)}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSalary(!showSalary)}
                  className="h-8 w-8 p-0"
                >
                  {showSalary ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Annual Equivalent</p>
              <p className="text-lg font-semibold">
                {formatSalaryDisplay(salaryData.salary * 12)}
              </p>
            </div>
          </div>

          {/* Salary Statistics */}
          {showSalary && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <p className="text-sm font-medium">Weekly</p>
                </div>
                <p className="text-lg font-semibold mt-1">
                  {formatCurrency(salaryData.salary / 4.33)}
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <p className="text-sm font-medium">Daily</p>
                </div>
                <p className="text-lg font-semibold mt-1">
                  {formatCurrency(salaryData.salary / 30)}
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-purple-600" />
                  <p className="text-sm font-medium">Hourly (8h/day)</p>
                </div>
                <p className="text-lg font-semibold mt-1">
                  {formatCurrency(salaryData.salary / (30 * 8))}
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t">
            <Button variant="outline" onClick={loadSalaryData}>
              Refresh
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

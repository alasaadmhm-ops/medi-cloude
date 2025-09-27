'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Plus,
  Receipt,
  CheckCircle,
  Clock,
  DollarSign,
  Calendar,
  MoreHorizontal
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { toast } from 'sonner'

import { payrollRepository } from '@/lib/repositories'
import { Payroll } from '@/types'
import PayrollGenerateDialog from '@/components/hr/PayrollGenerateDialog'
import PayrollTransactionDialog from '@/components/hr/PayrollTransactionDialog'

interface StaffPayrollListProps {
  staffId: number
}

export default function StaffPayrollList({ staffId }: StaffPayrollListProps) {
  const [payrolls, setPayrolls] = useState<Payroll[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [generateDialogOpen, setGenerateDialogOpen] = useState(false)
  const [transactionDialogOpen, setTransactionDialogOpen] = useState(false)
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null)

  const perPage = 10

  const loadPayrolls = async () => {
    try {
      setLoading(true)
      const result = await payrollRepository.getStaffPayroll(staffId,
        { page: currentPage, perPage }
      )
      setPayrolls(result.data)
      setTotal(result.total)
    } catch (error: any) {
      toast.error('Failed to load payroll data')
      console.error('Error loading payrolls:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPayrolls()
  }, [staffId, loadPayrolls, currentPage])

  const handleMarkAsPaid = async (payroll: Payroll) => {
    try {
      const paymentDate = new Date().toISOString().split('T')[0]
      await payrollRepository.markPayrollAsPaid(payroll.id, { payment_date: paymentDate })
      toast.success('Payroll marked as paid')
      loadPayrolls()
    } catch (error: any) {
      toast.error('Failed to mark payroll as paid')
      console.error('Error marking payroll as paid:', error)
    }
  }

  const handleAddTransaction = (payroll: Payroll) => {
    setSelectedPayroll(payroll)
    setTransactionDialogOpen(true)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge variant="default" className="bg-green-100 text-green-800">Paid</Badge>
      case 'generated':
        return <Badge variant="secondary">Generated</Badge>
      case 'draft':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">Draft</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getMonthName = (month: number) => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ]
    return months[month - 1] || month.toString()
  }

  if (loading && payrolls.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Payroll History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-16" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-3 w-12" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Payroll History
              </CardTitle>
              <CardDescription>
                Manage payroll records and transactions for this staff member
              </CardDescription>
            </div>
            <Button onClick={() => setGenerateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Generate Payroll
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {payrolls.length === 0 ? (
            <div className="text-center py-12">
              <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No payroll records</h3>
              <p className="text-muted-foreground mb-4">
                No payroll has been generated for this staff member yet.
              </p>
              <Button onClick={() => setGenerateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Generate First Payroll
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Basic Salary</TableHead>
                    <TableHead>Net Salary</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payrolls.map((payroll) => (
                    <TableRow key={payroll.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">
                            {getMonthName(payroll.month)} {payroll.year}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {formatCurrency(payroll.basic_salary || payroll.base_salary || 0)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-green-600">
                          {formatCurrency(payroll.net_salary || payroll.total_amount || payroll.basic_salary || payroll.base_salary || 0)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(payroll.status)}
                      </TableCell>
                      <TableCell>
                        {payroll.payment_date ? (
                          <span className="text-sm">
                            {formatDate(payroll.payment_date)}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleAddTransaction(payroll)}
                            >
                              <DollarSign className="h-4 w-4 mr-2" />
                              Add Transaction
                            </DropdownMenuItem>
                            {payroll.status !== 'paid' && (
                              <DropdownMenuItem
                                onClick={() => handleMarkAsPaid(payroll)}
                              >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark as Paid
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {total > perPage && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * perPage) + 1} to {Math.min(currentPage * perPage, total)} of {total} records
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage * perPage >= total}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <PayrollGenerateDialog
        open={generateDialogOpen}
        onOpenChange={setGenerateDialogOpen}
        preSelectedStaff={{ id: staffId } as any}
        onSuccess={loadPayrolls}
      />

      {selectedPayroll && (
        <PayrollTransactionDialog
          open={transactionDialogOpen}
          onOpenChange={setTransactionDialogOpen}
          payroll={selectedPayroll}
          onSuccess={loadPayrolls}
        />
      )}
    </>
  )
}

'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { usePageHeader } from '@/hooks/use-page-header'
import { Receipt, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { billingReportsRepository } from '@/lib/repositories'
import { useCurrency } from '@/hooks/use-currency'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { FormDatePicker } from '@/components/ui/form-date-picker'

interface PaymentReportItem {
  payment_id: number
  payment_number: string
  payment_date: string
  payment_method: string
  payment_amount: number
  patient_id: number
  patient_file_number: string
  patient_name: string
  invoice_id: number
  invoice_number: string
  invoice_date: string
  procedure_id: number
  procedure_name: string
  procedure_code: string
  unit_price: number
  quantity: number
  subtotal: number
  discount_amount: number
  discount_percentage: number
  total: number
  issued_by_id: number
  issued_by_name: string
}

export default function PaymentsReportPage() {
  const t = useTranslations('pages')
  const { formatCurrency } = useCurrency()
  const initRef = useRef(false)
  
  usePageHeader(Receipt, 'Payments Report')

  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  })
  
  const [reportData, setReportData] = useState<PaymentReportItem[]>([])
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
    from: null as number | null,
    to: null as number | null,
  })
  const [loading, setLoading] = useState(true)

  const loadReport = async (page: number = 1) => {
    try {
      setLoading(true)
      const result = await billingReportsRepository.getPaymentsReport({
        date_from: dateRange.from,
        date_to: dateRange.to,
        page,
        per_page: 15
      })
      
      setReportData(result.data)
      setPagination(result.pagination)
      initRef.current = true
    } catch (error) {
      console.error('Failed to load payments report:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReport()
  }, [])

  const handleDateRangeChange = () => {
    loadReport(1)
  }

  const handlePageChange = (newPage: number) => {
    loadReport(newPage)
  }

  const formatPaymentMethod = (method: string) => {
    const methods: Record<string, string> = {
      'cash': 'Cash',
      'insurance': 'Insurance',
      'bank': 'Bank Transfer',
      'card': 'Card'
    }
    return methods[method] || method
  }

  if (loading && reportData.length === 0 && !initRef.current) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payments Report</h1>
          <p className="text-muted-foreground">
            Detailed payment records with invoice line items
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Report Filters</CardTitle>
          <CardDescription>Select date range to view payment records</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="space-y-2">
              <Label htmlFor="dateFrom">From Date</Label>
              <FormDatePicker 
                value={new Date(dateRange.from)}
                onChange={(date) => setDateRange(prev => ({ ...prev, from: date?.toISOString() || '' }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateTo">To Date</Label>
              <FormDatePicker 
                value={new Date(dateRange.to)}
                onChange={(date) => setDateRange(prev => ({ ...prev, to: date?.toISOString() || '' }))}
              />
            </div>
            <Button onClick={handleDateRangeChange} disabled={loading}>
              {loading ? 'Loading...' : 'Apply Filters'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Records</CardTitle>
          <CardDescription>
            Showing {pagination.from || 0} to {pagination.to || 0} of {pagination.total} records
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reportData.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No payment records found for the selected date range
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient File #</TableHead>
                      <TableHead>Patient Name</TableHead>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Invoice Date</TableHead>
                      <TableHead>Procedure</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                      <TableHead className="text-right">Discount</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead>Issued By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reportData.map((item, index) => (
                      <TableRow key={`${item.payment_id}-${item.procedure_id}-${index}`}>
                        <TableCell className="font-medium">{item.patient_file_number}</TableCell>
                        <TableCell>{item.patient_name}</TableCell>
                        <TableCell>{item.invoice_number}</TableCell>
                        <TableCell>
                          {new Date(item.invoice_date).toLocaleDateString()} <br />
                          <span className="text-xs text-muted-foreground">
                            {new Date(item.invoice_date).toLocaleTimeString()}
                          </span>
                        </TableCell>
                        <TableCell>{item.procedure_name}</TableCell>
                        <TableCell className="font-mono text-sm">{item.procedure_code}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.unit_price)}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.subtotal)}</TableCell>
                        <TableCell className="text-right">
                          {item.discount_amount > 0 ? (
                            <>
                              {formatCurrency(item.discount_amount)}
                              {item.discount_percentage > 0 && (
                                <span className="text-xs text-muted-foreground ml-1">
                                  ({item.discount_percentage}%)
                                </span>
                              )}
                            </>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(item.total)}</TableCell>
                        <TableCell>{formatPaymentMethod(item.payment_method)}</TableCell>
                        <TableCell>{item.issued_by_name}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {pagination.last_page > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Page {pagination.current_page} of {pagination.last_page}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.current_page - 1)}
                      disabled={pagination.current_page === 1 || loading}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.current_page + 1)}
                      disabled={pagination.current_page === pagination.last_page || loading}
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


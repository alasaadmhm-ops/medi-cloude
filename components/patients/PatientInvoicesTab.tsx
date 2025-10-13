'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CreditCard, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react'
import moment from '@/lib/moment'
import { PatientInvoicesSummary } from '@/types'
import { useCurrency } from '@/hooks/use-currency'
import { useTranslations } from 'next-intl'

interface PatientInvoicesTabProps {
  patientId: number
  invoices: any[]
  summary: PatientInvoicesSummary
  onRefresh: () => void
}

export default function PatientInvoicesTab({ 
  patientId, 
  invoices, 
  summary, 
  onRefresh 
}: PatientInvoicesTabProps) {
  const { formatCurrency } = useCurrency()
  const t = useTranslations('patients.invoices_tab')
  const tCommon = useTranslations('common')
  
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">{t('status_paid')}</Badge>
      case 'overdue':
        return <Badge className="bg-red-100 text-red-800">{t('status_overdue')}</Badge>
      case 'open':
        return <Badge className="bg-yellow-100 text-yellow-800">{t('status_open')}</Badge>
      case 'cancelled':
        return <Badge className="bg-gray-100 text-gray-800">{t('status_cancelled')}</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>
    }
  }

  const getPaymentTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'cash':
        return 'bg-green-100 text-green-800'
      case 'installment':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('total_invoices')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('total_amount')}</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.total_amount)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('paid_amount')}</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(summary.paid_amount)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('outstanding')}</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(summary.outstanding_balance)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">{t('payment_summary')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('paid_invoices')}</span>
                <span className="font-medium">{summary.paid_count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('overdue_invoices')}</span>
                <span className="font-medium text-red-600">{summary.overdue_count}</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">{t('payment_progress')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('payment_rate')}</span>
                <span className="font-medium">
                  {summary.total_amount > 0 
                    ? `${((summary.paid_amount / summary.total_amount) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ 
                    width: `${summary.total_amount > 0 
                      ? (summary.paid_amount / summary.total_amount) * 100 
                      : 0
                    }%` 
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invoices List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Invoices</CardTitle>
              <CardDescription>
                {t('all_invoices')}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 me-2" />
              {tCommon('refresh')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="text-center py-8">
              <h3 className="text-lg font-medium">{t('no_invoices')}</h3>
              <p className="text-muted-foreground">{t('no_invoices_message')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {invoices.map((invoice) => (
                <div key={invoice.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{t('invoice_number')}{invoice.number}</h4>
                        {getStatusBadge(invoice.status)}
                        <Badge className={getPaymentTypeColor(invoice.payment_type)}>
                          {invoice.payment_type}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div>
                          <strong>{t('created')}</strong> {moment(invoice.created_at).format('MMM DD, YYYY')}
                        </div>
                        {invoice.clinic && (
                          <div>
                            <strong>{t('clinic')}</strong> {invoice.clinic.name}
                          </div>
                        )}
                      </div>

                      {invoice.details && invoice.details.length > 0 && (
                        <div className="text-sm">
                          <strong>{t('items')}</strong>
                          <ul className="list-disc list-inside ms-4 mt-1">
                            {invoice.details.map((detail: any, index: number) => (
                              <li key={index}>
                                {detail.description} - {formatCurrency(detail.amount)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {invoice.installment_plan && (
                        <div className="text-sm text-blue-600">
                          <strong>{t('installment_plan')}</strong> {invoice.installment_plan.name}
                        </div>
                      )}
                    </div>

                    <div className="text-end space-y-1">
                      <div className="text-lg font-bold">
                        {formatCurrency(invoice.total_amount)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {t('status_paid')}: {formatCurrency(invoice.paid_amount)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {t('remaining')} {formatCurrency(invoice.remaining_amount)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

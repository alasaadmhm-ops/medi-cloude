'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RefreshCw, Shield, CreditCard, AlertCircle, CheckCircle } from 'lucide-react'
import moment from '@/lib/moment'
import { Patient } from '@/types'

interface PatientInsuranceRecordsTabProps {
  patient: Patient
  onRefresh: () => void
}

export default function PatientInsuranceRecordsTab({ 
  patient, 
  onRefresh 
}: PatientInsuranceRecordsTabProps) {
  const formatDate = (dateString: string) => {
    return moment(dateString).format('MMM DD, YYYY')
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>
      case 'expired':
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
      case 'suspended':
        return <Badge className="bg-gray-100 text-gray-800">Suspended</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>
    }
  }

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600'
    if (percentage >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const isExpired = (expiredDate: string) => {
    return moment(expiredDate).isBefore(moment())
  }

  const getExpiryStatus = (expiredDate: string) => {
    const expiryDate = moment(expiredDate)
    const today = moment()
    const daysUntilExpiry = expiryDate.diff(today, 'days')
    
    if (daysUntilExpiry < 0) return { status: 'expired', days: Math.abs(daysUntilExpiry) }
    if (daysUntilExpiry <= 30) return { status: 'expiring', days: daysUntilExpiry }
    return { status: 'valid', days: daysUntilExpiry }
  }

  const totalRecords = patient.insurance_records?.length || 0
  const activeRecords = patient.insurance_records?.filter(record => 
    record.status.toLowerCase() === 'active' && !isExpired(record.expired_date)
  ).length || 0
  const expiredRecords = patient.insurance_records?.filter(record => 
    isExpired(record.expired_date)
  ).length || 0

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRecords}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{activeRecords}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{expiredRecords}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coverage Rate</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalRecords > 0 ? Math.round((activeRecords / totalRecords) * 100) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insurance Records List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Insurance Records
              </CardTitle>
              <CardDescription>
                All insurance coverage information
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!patient.insurance_records || patient.insurance_records.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No Insurance Records</h3>
              <p className="text-muted-foreground">No insurance information recorded for this patient.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {patient.insurance_records.map((record, index) => {
                const expiryStatus = getExpiryStatus(record.expired_date)
                
                return (
                  <div key={record.id || `${record.insurance_company_id}-${record.card_number}-${index}`} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">
                            {record.insurance_company?.name || 'Unknown Company'}
                          </h4>
                          {getStatusBadge(record.status)}
                          {expiryStatus.status === 'expired' && (
                            <Badge className="bg-red-100 text-red-800">
                              Expired {expiryStatus.days} days ago
                            </Badge>
                          )}
                          {expiryStatus.status === 'expiring' && (
                            <Badge className="bg-yellow-100 text-yellow-800">
                              Expires in {expiryStatus.days} days
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                          <div>
                            <strong>Card Number:</strong> {record.card_number}
                          </div>
                          <div>
                            <strong>Coverage:</strong> 
                            <span className={`ml-1 font-medium ${getPercentageColor(parseInt(record.percentage))}`}>
                              {record.percentage}%
                            </span>
                          </div>
                          <div>
                            <strong>Expiry Date:</strong> {formatDate(record.expired_date)}
                          </div>
                          {record.insurance_company?.email && (
                            <div>
                              <strong>Company Email:</strong> {record.insurance_company.email}
                            </div>
                          )}
                          {record.insurance_company?.phone && (
                            <div>
                              <strong>Company Phone:</strong> {record.insurance_company.phone}
                            </div>
                          )}
                          {record.insurance_company?.website && (
                            <div>
                              <strong>Website:</strong> 
                              <a 
                                href={record.insurance_company.website} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="ml-1 text-blue-600 hover:underline"
                              >
                                {record.insurance_company.website}
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div>
                            <strong>Recorded:</strong> {record.created_at ? formatDate(record.created_at) : 'Unknown'}
                          </div>
                          <div>
                            <strong>Last Updated:</strong> {record.updated_at ? formatDate(record.updated_at) : 'Unknown'}
                          </div>
                        </div>

                        {record.insurance_company?.status && (
                          <div className="text-sm">
                            <strong>Company Status:</strong> 
                            <Badge className={`ml-2 ${
                              record.insurance_company.status.toLowerCase() === 'active' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {record.insurance_company.status}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

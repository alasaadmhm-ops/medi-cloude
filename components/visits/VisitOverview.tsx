import React, { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { UserIcon, StethoscopeIcon } from 'lucide-react'
import { Visit } from '@/types/visits'
import { getStatusColor, getStatusDisplayName } from '@/lib/utils/visit-utils'
import moment from '@/lib/moment'

interface VisitOverviewProps {
  visit: Visit
}

export const VisitOverview = memo(({ visit }: VisitOverviewProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Visit Summary */}
      <Card>
        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
          <CardTitle className="text-lg">Visit Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-600">Status</p>
              <Badge className={getStatusColor(visit.status)}>
                {getStatusDisplayName(visit.status).toUpperCase()}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Visit Date</p>
              <p className="text-sm">{moment(visit.created_at).format('MMMM D, YYYY')}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Notes</p>
              <p className="text-sm text-gray-900">{visit.notes || 'No notes'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient Info */}
      <Card>
        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
          <UserIcon className="h-5 w-5 mr-2" />
          <CardTitle className="text-lg">Patient</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="font-medium">{visit.patient.first_name} {visit.patient.last_name}</p>
              <p className="text-sm text-gray-600">{visit.patient.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Phone</p>
              <p className="text-sm">{visit.patient.phone_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Birthdate</p>
              <p className="text-sm">{moment(visit.patient.birthdate).format('MMMM D, YYYY')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Doctor Info */}
      <Card>
        <CardHeader className="flex flex-row items-center space-y-0 pb-2">
          <StethoscopeIcon className="h-5 w-5 mr-2" />
          <CardTitle className="text-lg">Doctor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <p className="font-medium">{visit.doctor.first_name} {visit.doctor.last_name}</p>
              <p className="text-sm text-gray-600">{visit.doctor.specialization}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">License</p>
              <p className="text-sm">{visit.doctor.license_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Contact</p>
              <p className="text-sm">{visit.doctor.phone_number}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
})

VisitOverview.displayName = 'VisitOverview'

import React, { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { UserIcon } from 'lucide-react'
import { Visit } from '@/types/visits'
import moment from '@/lib/moment'

interface PatientTabProps {
  visit: Visit
}

export const PatientTab = memo(({ visit }: PatientTabProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <UserIcon className="h-5 w-5 mr-2" />
          Patient Information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Full Name</p>
              <p className="text-lg font-medium">{visit.patient.first_name} {visit.patient.last_name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Email</p>
              <p>{visit.patient.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Phone Number</p>
              <p>{visit.patient.phone_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Citizen Number</p>
              <p>{visit.patient.citizen_number}</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Birthdate</p>
              <p>{moment(visit.patient.birthdate).format('MMMM D, YYYY')}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Gender</p>
              <p>{visit.patient.gender === 1 ? 'Male' : 'Female'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Stress Flag</p>
              <Badge className={visit.patient.stress_flag ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                {visit.patient.stress_flag ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Patient Since</p>
              <p>{moment(visit.patient.created_at).format('MMMM D, YYYY')}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})

PatientTab.displayName = 'PatientTab'

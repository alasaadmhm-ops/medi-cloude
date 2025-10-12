import React, { memo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CalendarIcon, ClockIcon } from 'lucide-react'
import { Visit } from '@/types/visits'
import { getStatusColor, getStatusDisplayName } from '@/lib/utils/visit-utils'
import moment from '@/lib/moment'

interface AppointmentTabProps {
  visit: Visit
}

export const AppointmentTab = memo(({ visit }: AppointmentTabProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <CalendarIcon className="h-5 w-5 mr-2" />
          Appointment Details
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Appointment Date</p>
              <p className="text-lg font-medium flex items-center">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {moment(visit.appointment.appointment_date).format('MMMM D, YYYY')}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Time</p>
              <p className="flex items-center">
                <ClockIcon className="h-4 w-4 mr-2" />
                {moment(visit.appointment.start_time).format('HH:mm')} - {moment(visit.appointment.end_time).format('HH:mm')}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Type</p>
              <Badge>{visit.appointment.appointment_type.replace('_', ' ').toUpperCase()}</Badge>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600">Reason</p>
              <p>{visit.appointment.reason || 'No reason specified'}</p>
            </div>
            {/* <div>
              <p className="text-sm font-medium text-gray-600">Diagnosis</p>
              <p>{visit.appointment.diagnosis}</p>
            </div> */}
            {/* <div>
              <p className="text-sm font-medium text-gray-600">Treatment Plan</p>
              <p>{visit.appointment.treatment_plan}</p>
            </div> */}
            <div>
              <p className="text-sm font-medium text-gray-600">Notes</p>
              <p>{visit.appointment.notes || 'No notes'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Status</p>
              <Badge className={getStatusColor(visit.appointment.status)}>
                {getStatusDisplayName(visit.appointment.status).toUpperCase()}
              </Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})

AppointmentTab.displayName = 'AppointmentTab'

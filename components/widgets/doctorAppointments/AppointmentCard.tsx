'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, User } from 'lucide-react'
import { AppointmentApiResponse } from '@/types/appointments'
import moment from '@/lib/moment'
import { useTranslations } from 'next-intl'
import { getStatusColor } from '@/lib/utils/visit-utils'

interface AppointmentCardProps {
  appointment: AppointmentApiResponse
  onViewDetails: (visitId?: number) => void
}


export default function AppointmentCard({ appointment, onViewDetails }: AppointmentCardProps) {
  const t = useTranslations('appointments')

  const getStatusTranslation = (status: string) => {
    switch (status.toLowerCase()) {
      case 'scheduled':
        return t('status.scheduled', { default: 'Scheduled' })
      case 'confirmed':
        return t('status.confirmed', { default: 'Confirmed' })
      case 'in_progress':
        return t('status.in_progress', { default: 'In Progress' })
      case 'completed':
        return t('status.completed', { default: 'Completed' })
      case 'cancelled':
        return t('status.cancelled', { default: 'Cancelled' })
      case 'no_show':
        return t('status.no_show', { default: 'No Show' })
      default:
        return status
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          <div className="flex items-center gap-2 justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
              <Clock className="h-4 w-4 text-blue-600 inline me-1" />
                {moment(appointment.start_time).format('HH:mm')} - {moment(appointment.end_time).format('HH:mm')}
              </h3>
            </div>
            <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(appointment.status)}`}>
              {getStatusTranslation(appointment.status)}
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6">
        <div className="space-y-3">
          {/* Time as bold title */}

          {/* Patient name as subtitle */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <h4 className="text-base font-semibold">
              {appointment.patient.first_name} {appointment.patient.last_name}
            </h4>
          </div>

          {/* Reason as paragraph without label */}
          {appointment.reason && (
            <p className="text-sm leading-relaxed">
              {appointment.reason}
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter>
        {/* View Details Button at bottom */}
        {appointment.visit && (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => onViewDetails(appointment.visit?.id)}
          >
            View Details
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}

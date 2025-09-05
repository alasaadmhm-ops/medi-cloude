'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, User, MapPin } from 'lucide-react'
import { AppointmentApiResponse } from '@/types/appointments'
import { appointmentsRepository } from '@/lib/repositories/appointments.repository'
import moment from '@/lib/moment'

interface DoctorAppointmentsListProps {
  selectedDate?: Date
}

interface GroupedAppointments {
  [clinicId: string]: {
    clinic: AppointmentApiResponse['clinic']
    appointments: AppointmentApiResponse[]
  }
}

export default function DoctorAppointmentsList({ selectedDate = new Date() }: DoctorAppointmentsListProps) {
  const router = useRouter()
  const [appointments, setAppointments] = useState<AppointmentApiResponse[]>([])
  const [groupedAppointments, setGroupedAppointments] = useState<GroupedAppointments>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadAppointments = useCallback(async (date: Date) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const dateString = `${year}-${month}-${day}`

      const fetchedAppointments = await appointmentsRepository.getDoctorAppointmentsByDate(dateString)
      setAppointments(fetchedAppointments)
      
      const grouped = fetchedAppointments.reduce<GroupedAppointments>((acc, appointment) => {
        const clinicId = appointment.clinic_id.toString()
        if (!acc[clinicId]) {
          acc[clinicId] = {
            clinic: appointment.clinic,
            appointments: []
          }
        }
        acc[clinicId].appointments.push(appointment)
        return acc
      }, {})
      
      Object.values(grouped).forEach(group => {
        group.appointments.sort((a, b) => 
          moment(a.start_time).diff(moment(b.start_time))
        )
      })
      
      setGroupedAppointments(grouped)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load appointments')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAppointments(selectedDate)
  }, [selectedDate, loadAppointments])

  const handleAppointmentClick = (visitId?: number) => {
    if (!visitId) return
    router.push(`/dashboard/visits/${visitId}`)
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      case 'completed':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500">Loading appointments...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-red-500">Error: {error}</div>
      </div>
    )
  }

  if (Object.keys(groupedAppointments).length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-semibold text-gray-900">No appointments</h3>
          <p className="mt-1 text-sm text-gray-500">
            No appointments scheduled for {moment(selectedDate).format('MMMM D, YYYY')}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Appointments - {moment(selectedDate).format('MMMM D, YYYY')}
        </h2>
        <div className="text-sm text-gray-500">
          {appointments.length} appointment{appointments.length !== 1 ? 's' : ''}
        </div>
      </div>

      {Object.values(groupedAppointments).map(({ clinic, appointments }) => (
        <Card key={clinic.id} className="w-full max-w-lg mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-blue-500" />
              {clinic.title}
            </CardTitle>
            <p className="text-sm text-gray-500">{clinic.address}</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {appointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => handleAppointmentClick(appointment.visit?.id)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        {moment(appointment.start_time).format('HH:mm')} - {moment(appointment.end_time).format('HH:mm')}
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-600" />
                        <span className="font-medium">
                          {appointment.patient.first_name} {appointment.patient.last_name}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm text-gray-700">{appointment.reason}</p>
                      {appointment.appointment_type && (
                        <span className="inline-block mt-1 px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                          {appointment.appointment_type.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                  </div>
                  {appointment.visit && <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(appointment.status)}`}>
                      {appointment.status}
                    </span>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

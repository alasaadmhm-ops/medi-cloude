'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, MapPin } from 'lucide-react'
import { AppointmentApiResponse } from '@/types/appointments'
import { appointmentsRepository } from '@/lib/repositories/appointments.repository'
import moment from '@/lib/moment'
import AppointmentCard from './AppointmentCard'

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
  const [groupedAppointments, setGroupedAppointments] = useState<GroupedAppointments>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedClinicId, setSelectedClinicId] = useState<string>('')

  const loadAppointments = useCallback(async (date: Date) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const dateString = `${year}-${month}-${day}`

      const fetchedAppointments = await appointmentsRepository.getAppointmentsByDate(dateString)
      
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
      
      // Set the first clinic as selected by default
      const clinicIds = Object.keys(grouped)
      if (clinicIds.length > 0 && !selectedClinicId) {
        setSelectedClinicId(clinicIds[0])
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load appointments')
    } finally {
      setIsLoading(false)
    }
  }, [selectedClinicId])

  useEffect(() => {
    loadAppointments(selectedDate)
  }, [selectedDate, selectedClinicId])

  const handleAppointmentClick = (visitId?: number) => {
    if (!visitId) return
    router.push(`/dashboard/visits/${visitId}`)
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

  const clinicEntries = Object.entries(groupedAppointments)
  const defaultClinicId = clinicEntries.length > 0 ? clinicEntries[0][0] : ''

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Today's Appointments</h1>
        </div>
      </div>

      {clinicEntries.length > 0 ? (
        <Tabs value={selectedClinicId || defaultClinicId} onValueChange={setSelectedClinicId} className="w-full">
          <TabsList className="translate-z-0">
            {clinicEntries.map(([clinicId, { clinic }]) => (
              <TabsTrigger key={clinicId} value={clinicId} className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span className="truncate">{clinic.title}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {clinicEntries.map(([clinicId, { appointments }]) => (
            <TabsContent key={clinicId} value={clinicId}>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {appointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    onViewDetails={handleAppointmentClick}
                  />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      ) : null}
    </div>
  )
}

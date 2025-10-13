'use client'

import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, User, MapPin, RefreshCw } from 'lucide-react'
import moment from '@/lib/moment'
import { PatientAppointmentsSummary } from '@/types'
import { useTranslations } from 'next-intl'

interface PatientAppointmentsTabProps {
  patientId: number
  appointments: any[]
  summary: PatientAppointmentsSummary
  onRefresh: () => void
}

export default function PatientAppointmentsTab({ 
  patientId, 
  appointments, 
  summary, 
  onRefresh 
}: PatientAppointmentsTabProps) {
  const t = useTranslations('patients.appointments_tab')
  const tAppointments = useTranslations('appointmentSchedule')
  const tCommon = useTranslations('common')
  
  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">{t('completed')}</Badge>
      case 'cancelled':
        return <Badge className="bg-red-100 text-red-800">{t('cancelled')}</Badge>
      case 'upcoming':
      case 'scheduled':
        return <Badge className="bg-blue-100 text-blue-800">{t('upcoming')}</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>
    }
  }

  const getAppointmentTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'consultation':
        return 'bg-blue-100 text-blue-800'
      case 'follow_up':
        return 'bg-green-100 text-green-800'
      case 'emergency':
        return 'bg-red-100 text-red-800'
      case 'routine_checkup':
        return 'bg-purple-100 text-purple-800'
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
            <CardTitle className="text-sm font-medium">{t('total_appointments')}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('completed')}</CardTitle>
            <div className="h-4 w-4 rounded-full bg-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{summary.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('upcoming')}</CardTitle>
            <div className="h-4 w-4 rounded-full bg-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{summary.upcoming}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('cancelled')}</CardTitle>
            <div className="h-4 w-4 rounded-full bg-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{summary.cancelled}</div>
          </CardContent>
        </Card>
      </div>

      {/* Appointments List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Appointments</CardTitle>
              <CardDescription>
                {t('all_appointments')}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 me-2" />
              {tCommon('refresh')}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {appointments.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">{t('no_appointments')}</h3>
              <p className="text-muted-foreground">{t('no_appointments_message')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((appointment) => (
                <div key={appointment.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">
                          {appointment.appointment_type?.replace('_', ' ').toUpperCase() || 'APPOINTMENT'}
                        </h4>
                        {getStatusBadge(appointment.status)}
                        <Badge className={getAppointmentTypeColor(appointment.appointment_type)}>
                          {appointment.appointment_type?.replace('_', ' ')}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {moment(appointment.appointment_date).format('MMM DD, YYYY')}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {moment(appointment.start_time, 'HH:mm:ss').format('h:mm A')} - {moment(appointment.end_time, 'HH:mm:ss').format('h:mm A')}
                        </div>
                        {appointment.doctor && (
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            Dr. {appointment.doctor.first_name} {appointment.doctor.last_name}
                          </div>
                        )}
                        {appointment.clinic && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {appointment.clinic.title}
                          </div>
                        )}
                      </div>

                      {appointment.reason && (
                        <p className="text-sm text-muted-foreground">
                          <strong>{t('reason')}</strong> {appointment.reason}
                        </p>
                      )}

                      {appointment.notes && (
                        <p className="text-sm text-muted-foreground">
                          <strong>{tAppointments('notes')}:</strong> {appointment.notes}
                        </p>
                      )}

                      {appointment.diagnosis && (
                        <p className="text-sm text-muted-foreground">
                          <strong>{t('diagnosis')}</strong> {appointment.diagnosis}
                        </p>
                      )}

                      {appointment.cancellation_reason && (
                        <p className="text-sm text-red-600">
                          <strong>{t('cancellation_reason')}</strong> {appointment.cancellation_reason}
                        </p>
                      )}
                    </div>

                    <div className="text-end">
                      <p className="text-sm font-medium">
                        ${appointment.fee || 0}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {appointment.is_paid ? t('paid') : t('unpaid')}
                      </p>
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

'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, User, Calendar, DollarSign, Activity, Shield } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'

import { patientsRepository } from '@/lib/repositories'
import { Patient, PatientAppointmentsSummary, PatientInvoicesSummary } from '@/types'
import { usePageHeader } from '@/hooks/use-page-header'
import { useTranslations } from 'next-intl'
import moment from '@/lib/moment'

import PatientAppointmentsTab from '@/components/patients/PatientAppointmentsTab'
import PatientInvoicesTab from '@/components/patients/PatientInvoicesTab'
import PatientMedicalRecordsTab from '@/components/patients/PatientMedicalRecordsTab'
import PatientInsuranceRecordsTab from '@/components/patients/PatientInsuranceRecordsTab'

export default function PatientDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const patientId = parseInt(params.patientId as string)
  const t = useTranslations('pages')

  const [patient, setPatient] = useState<Patient | null>(null)
  const [appointments, setAppointments] = useState<any[]>([])
  const [invoices, setInvoices] = useState<any[]>([])
  const [appointmentsSummary, setAppointmentsSummary] = useState<PatientAppointmentsSummary>({
    total: 0,
    completed: 0,
    cancelled: 0,
    upcoming: 0
  })
  const [invoicesSummary, setInvoicesSummary] = useState<PatientInvoicesSummary>({
    total: 0,
    total_amount: 0,
    paid_amount: 0,
    outstanding_balance: 0,
    paid_count: 0,
    overdue_count: 0
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('appointments')

  // Set page header
  usePageHeader(User, t('patient_details'))

  const loadPatientData = async () => {
    try {
      setLoading(true)
      const patientDetails = await patientsRepository.getPatientDetails(patientId)
      setPatient(patientDetails.patient)
      setAppointments(patientDetails.appointments.data)
      setInvoices(patientDetails.invoices.data)
      setAppointmentsSummary(patientDetails.appointments.summary)
      setInvoicesSummary(patientDetails.invoices.summary)
    } catch (error: any) {
      toast.error('Failed to load patient details')
      console.error('Error loading patient:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatientData()
  }, [patientId])

  const handleRefresh = () => {
    loadPatientData()
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Patient Not Found</h1>
          <p className="text-gray-600 mb-6">The patient you're looking for doesn't exist.</p>
          <Button onClick={() => router.push('/dashboard/patients')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Patients
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{patient.first_name} {patient.last_name}</h1>
          <p className="text-muted-foreground">
            File Number: {patient.file_number}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard/patients')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Patients
          </Button>
        </div>
      </div>

      {/* Patient Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="h-5 w-5 mr-2" />
            Patient Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Email</p>
              <p className="text-lg">{patient.email || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Phone Number</p>
              <p className="text-lg">{patient.phone_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Gender</p>
              <p className="text-lg">{patient.gender === true ? 'Male' : patient.gender === false ? 'Female' : 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Birth Date</p>
              <p className="text-lg">{patient.birthdate ? moment(patient.birthdate).format('MMM DD, YYYY') : 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Nationality</p>
              <p className="text-lg">{patient.nationality || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Citizen Number</p>
              <p className="text-lg">{patient.citizen_number || 'Not provided'}</p>
            </div>
          </div>
          {patient.address && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-600">Address</p>
              <p className="text-lg">{patient.address}</p>
            </div>
          )}
          {patient.notes && (
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-600">Notes</p>
              <p className="text-lg whitespace-pre-wrap">{patient.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="appointments">
            <Calendar className="h-4 w-4 mr-2" />
            Appointments ({appointmentsSummary.total})
          </TabsTrigger>
          <TabsTrigger value="invoices">
            <DollarSign className="h-4 w-4 mr-2" />
            Invoices ({invoicesSummary.total})
          </TabsTrigger>
          <TabsTrigger value="medical-records">
            <Activity className="h-4 w-4 mr-2" />
            Medical Records
          </TabsTrigger>
          <TabsTrigger value="insurance-records">
            <Shield className="h-4 w-4 mr-2" />
            Insurance Records
          </TabsTrigger>
        </TabsList>

        <TabsContent value="appointments" className="mt-0">
          <PatientAppointmentsTab 
            patientId={patientId}
            appointments={appointments}
            summary={appointmentsSummary}
            onRefresh={handleRefresh}
          />
        </TabsContent>

        <TabsContent value="invoices" className="mt-0">
          <PatientInvoicesTab 
            patientId={patientId}
            invoices={invoices}
            summary={invoicesSummary}
            onRefresh={handleRefresh}
          />
        </TabsContent>

        <TabsContent value="medical-records" className="mt-0">
          <PatientMedicalRecordsTab 
            patient={patient}
            onRefresh={handleRefresh}
          />
        </TabsContent>

        <TabsContent value="insurance-records" className="mt-0">
          <PatientInsuranceRecordsTab 
            patient={patient}
            onRefresh={handleRefresh}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

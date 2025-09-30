'use client'

import { useCallback, useEffect, useState } from 'react'
import { patientsRepository } from '@/lib/repositories/patients.repository'
import { Patient } from '@/types'
import moment from '@/lib/moment'
import CrudDataTable from '../crud/CrudDataTable'
import { ColumnDef } from '@tanstack/react-table'
import CrudViewModal from '../crud/CrudViewModal'
import PatientDocumentsDialog from '../PatientDocumentsDialog'
import { usePageHeader } from '@/hooks/use-page-header'
import { Users } from 'lucide-react'

export default function DoctorPatientsList() {
  // Set page header
  usePageHeader(Users, 'My Patients')
  
  const [patients, setPatients] = useState<Patient[]>([])
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [viewingPatient, setViewingPatient] = useState<Patient | undefined>()
  const [documentsDialogOpen, setDocumentsDialogOpen] = useState(false)
  const [selectedPatientForDocuments, setSelectedPatientForDocuments] = useState<Patient | undefined>()

  const loadPatients = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const fetchedPatients = await patientsRepository.getDoctorPatients()
      setPatients(fetchedPatients)
      setFilteredPatients(fetchedPatients)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to load patients')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPatients()
  }, [loadPatients])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredPatients(patients)
      return
    }

    const query = searchQuery.toLowerCase()
    const filtered = patients.filter(patient =>
      patient.first_name?.toLowerCase().includes(query) ||
      patient.last_name?.toLowerCase().includes(query) ||
      patient.email?.toLowerCase().includes(query) ||
      patient.phone_number?.toLowerCase().includes(query) ||
      patient.citizen_number?.toLowerCase().includes(query)
    )
    setFilteredPatients(filtered)
  }, [searchQuery, patients])


  const handleViewDetails = useCallback((patient: Patient) => {
    setViewingPatient(patient)
  }, [])

  const handleViewDocuments = useCallback((patient: Patient) => {
    setSelectedPatientForDocuments(patient)
    setDocumentsDialogOpen(true)
  }, [])

  const handleCloseDocumentsDialog = useCallback(() => {
    setDocumentsDialogOpen(false)
    setSelectedPatientForDocuments(undefined)
  }, [])


  const patientColumns: ColumnDef<Patient, unknown>[] = [
    {
      accessorKey: 'first_name',
      header: 'First Name',
    },
    {
      accessorKey: 'last_name',
      header: 'Last Name',
    },
    {
      accessorKey: 'birthdate',
      header: 'Birth Date',
      cell: ({ getValue }) => {
        const value = getValue() as string
        return value ? moment(value).format('L') : '-'
      },
    },
    {
      accessorKey: 'gender',
      header: 'Gender',
      cell: ({ getValue }) => {
        const value = getValue()
        return value ? 'Male' : 'Female'
      },
    },
    {
      accessorKey: 'phone_number',
      header: 'Phone Number',
    },
    {
      accessorKey: 'citizen_number',
      header: 'Citizen Number',
    },
    {
      accessorKey: 'address',
      header: 'Address',
    },
    {
      accessorKey: 'social_status',
      header: 'Social Status',
    },
    {
      accessorKey: 'emergency_full_name',
      header: 'Emergency Contact Name',
    },
    {
      accessorKey: 'emergency_phone_number',
      header: 'Emergency Contact Phone',
    }
  ]

  const patientFieldConfigs = [
    // Personal Information
    {
      name: 'first_name',
      label: 'First Name',
      type: 'text' as const,
      placeholder: 'Enter first name',
      required: true,
    },
    {
      name: 'last_name',
      label: 'Last Name',
      type: 'text' as const,
      placeholder: 'Enter last name',
      required: true,
    },
    {
      name: 'birthdate',
      label: 'Birth Date',
      type: 'date' as const,
      placeholder: 'Select birth date',
      required: true,
    },
    {
      name: 'nationality',
      label: 'Nationality',
      type: 'text' as const,
      placeholder: 'Enter nationality',
      required: true,
    },
    {
      name: 'gender',
      label: 'Gender',
      type: 'gender-select' as const,
      required: true,
    },
    {
      name: 'citizen_number',
      label: 'Citizen Number',
      type: 'text' as const,
      placeholder: 'Enter citizen number',
      required: true,
    },

    // Contact Information
    {
      name: 'phone_number',
      label: 'Phone Number',
      type: 'text' as const,
      placeholder: 'Enter phone number',
      required: true,
    },
    {
      name: 'address',
      label: 'Address',
      type: 'textarea' as const,
      placeholder: 'Enter address',
      rows: 3,
      required: true,
    },
    {
      name: 'email',
      label: 'Email',
      type: 'text' as const,
      placeholder: 'Enter email address',
      required: true,
    },

    // Personal Details
    {
      name: 'social_status',
      label: 'Social Status',
      type: 'social-status-select' as const,
      placeholder: 'Select social status',
      required: true,
    },
    {
      name: 'profession',
      label: 'Profession',
      type: 'text' as const,
      placeholder: 'Enter profession',
      required: true,
    },

    // Emergency Contact
    {
      name: 'emergency_full_name',
      label: 'Emergency Contact Name',
      type: 'text' as const,
      placeholder: 'Enter emergency contact name',
      required: true,
    },
    {
      name: 'emergency_phone_number',
      label: 'Emergency Contact Phone',
      type: 'text' as const,
      placeholder: 'Enter emergency contact phone',
      required: true,
    },

    // Medical Information
    {
      name: 'referral_id',
      label: 'Referral',
      type: 'referral-select' as const,
      placeholder: 'Select referral (optional)',
    },
    {
      name: 'notes',
      label: 'Notes',
      type: 'textarea' as const,
      placeholder: 'Enter patient notes (optional)',
      rows: 4,
    },
    {
      name: 'stress_flag',
      label: 'Stress Flag',
      type: 'boolean' as const,
      description: 'Mark if patient has stress-related issues',
    },

    // Medical Records (Array Fields)
    {
      name: 'insurance_records',
      label: 'Insurance Records',
      type: 'insurance-records' as const,
    },
    {
      name: 'surgeries',
      label: 'Surgeries',
      type: 'surgeries' as const,
    },
    {
      name: 'medicines',
      label: 'Medicines',
      type: 'medicines' as const,
    },
    {
      name: 'sensitivities',
      label: 'Sensitivities',
      type: 'sensitivities' as const,
    },
    {
      name: 'diseases',
      label: 'Diseases',
      type: 'diseases' as const,
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-gray-500">Loading patients...</div>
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

  return (
    <>
      <CrudDataTable
        columns={patientColumns}
        data={filteredPatients}
        loading={isLoading}
        onView={handleViewDetails}
        onViewDocuments={handleViewDocuments}
      />
      <CrudViewModal
        open={!!viewingPatient}
        onOpenChange={() => setViewingPatient(undefined)}
        fieldConfigs={patientFieldConfigs}
        viewItem={viewingPatient}
        title="Patient Details"
      />
      {selectedPatientForDocuments && (
        <PatientDocumentsDialog
          open={documentsDialogOpen}
          onOpenChange={handleCloseDocumentsDialog}
          patient={selectedPatientForDocuments}
          doctor
        />
      )}
    </>
  )
}

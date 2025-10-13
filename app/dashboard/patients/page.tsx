'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import CRUD, { CrudFieldProps } from '@/components/widgets/crud'
import DoctorPatientsList from '@/components/widgets/doctorPatients'
import { useAuthStore } from '@/providers/AuthProvider'
import { usePageHeader } from '@/hooks/use-page-header'
import { Users, Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'
import * as yup from 'yup'
import { ColumnDef } from '@tanstack/react-table'
import { UserRole } from '@/types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { patientsRepository } from '@/lib/repositories/patients.repository'
import { toast } from 'sonner'

// Define the validation schema for patient data
const patientSchema = yup.object({
  file_number: yup.string().required('File number is required'),
  first_name: yup.string().required('First name is required'),
  last_name: yup.string().required('Last name is required'),
  birthdate: yup.string(),
  nationality: yup.string(),
  gender: yup.boolean(),
  citizen_number: yup.string(),
  phone_number: yup.string().required('Phone number is required'),
  address: yup.string(),
  email: yup.string().email('Invalid email'),
  social_status: yup.string(),
  profession: yup.string(),
  emergency_full_name: yup.string(),
  emergency_phone_number: yup.string(),
  referral_id: yup.number().nullable(),
  notes: yup.string(),
  stress_flag: yup.boolean().default(false),
  insurance_records: yup.array().of(
    yup.object({
      insurance_company_id: yup.number().required('Insurance company is required'),
      expired_date: yup.string().required('Expiry date is required'),
      percentage: yup.number().min(0).max(100).required('Percentage is required'),
      status: yup.string().required('Status is required'),
      card_number: yup.string().required('Card number is required'),
    })
  ).default([]),
  surgeries: yup.array().of(
    yup.object({
      surgery_id: yup.number().required('Surgery is required'),
      from_date: yup.string().required('From date is required'),
    })
  ).default([]),
  medicines: yup.array().of(
    yup.object({
      medicine_id: yup.number().required('Medicine is required'),
      from_date: yup.string().required('From date is required'),
    })
  ).default([]),
  sensitivities: yup.array().of(
    yup.object({
      sensitivity_id: yup.number().required('Sensitivity is required'),
      from_date: yup.string().required('From date is required'),
    })
  ).default([]),
  diseases: yup.array().of(
    yup.object({
      disease_id: yup.number().required('Disease is required'),
      from_date: yup.string().required('From date is required'),
    })
  ).default([]),
})


function FileNumberComponent({ value, onChange }: any) {
  const [isGenerating, setIsGenerating] = useState(false)
  
  const handleGenerate = useCallback(async () => {
    try {
      setIsGenerating(true)
      const fileNumber = await patientsRepository.generateFileNumber()
      onChange(fileNumber)
      toast.success('File number generated successfully')
    } catch (error) {
      toast.error('Failed to generate file number')
      console.error('Error generating file number:', error)
    } finally {
      setIsGenerating(false)
    }
  }, [])
  
  useEffect(() => {
    if (!value)
      handleGenerate()

    return () => {}
  }, [handleGenerate])
  
  return (
    <div className="flex gap-2">
      <Input
        value={value?.toString() || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isGenerating ? 'Loading...' : `MC${new Date().getFullYear()}-000000`}
        className="flex-1"
        disabled
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={handleGenerate}
        disabled={isGenerating}
      >
        <Sparkles className="h-4 w-4" />
      </Button>
    </div>
  )
}

// Define the field configurations for the form
const patientFieldConfigs: CrudFieldProps[] = [
  {
    name: 'file_number',
    label: 'File Number',
    type: 'custom' as const,
    required: true,
    component: FileNumberComponent
  },
  // Personal Information
  {
    name: 'first_name',
    label: 'First Name',
    type: 'text' as const,
    placeholder: 'Enter first name',
    required: true
  },
  {
    name: 'last_name',
    label: 'Last Name',
    type: 'text' as const,
    placeholder: 'Enter last name',
    required: true
  },
  {
    name: 'phone_number',
    label: 'Phone Number',
    type: 'phone-number' as const,
    placeholder: 'Enter phone number',
    required: true
  },
  {
    name: 'birthdate',
    label: 'Birth Date',
    type: 'birthdate' as const,
    placeholder: 'Select birth date',
    required: false,
  },
  {
    name: 'nationality',
    label: 'Nationality',
    type: 'nationality-select' as const,
    placeholder: 'Enter nationality',
    required: false,
  },
  {
    name: 'gender',
    label: 'Gender',
    type: 'gender-select' as const,
    required: false,
  },
  {
    name: 'citizen_number',
    label: 'Citizen Number',
    type: 'text' as const,
    placeholder: 'Enter citizen number',
    required: false,
  },
  
  // Contact Information
  {
    name: 'address',
    label: 'Address',
    type: 'textarea' as const,
    placeholder: 'Enter address',
    rows: 3,
    required: false,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'text' as const,
    placeholder: 'Enter email address',
    required: false,
  },
  
  // Personal Details
  {
    name: 'social_status',
    label: 'Social Status',
    type: 'social-status-select' as const,
    placeholder: 'Select social status',
    required: false,
  },
  {
    name: 'profession',
    label: 'Profession',
    type: 'text' as const,
    placeholder: 'Enter profession',
    required: false,
  },
  
  // Emergency Contact
  {
    name: 'emergency_full_name',
    label: 'Emergency Contact Name',
    type: 'text' as const,
    placeholder: 'Enter emergency contact name',
    required: false,
  },
  {
    name: 'emergency_phone_number',
    label: 'Emergency Contact Phone',
    type: 'text' as const,
    placeholder: 'Enter emergency contact phone',
    required: false,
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
    label: 'Allergies',
    type: 'sensitivities' as const,
  },
  {
    name: 'diseases',
    label: 'Diseases',
    type: 'diseases' as const,
  },
]

// Define custom table columns for patients
const patientColumns: ColumnDef<any, any>[] = [
  {
    accessorKey: 'file_number',
    header: 'File Number'
  },
  {
    accessorKey: 'first_name',
    header: 'First Name',
  },
  {
    accessorKey: 'last_name',
    header: 'Last Name',
  },
  {
    accessorKey: 'gender',
    header: 'Gender',
    cell: ({ getValue }) => {
      const value = getValue()
      return value === true ? 'Male' : value === false ? 'Female' : '-'
    },
  },
  {
    accessorKey: 'birthdate',
    header: 'Birth Date',
    cell: ({ getValue }) => {
      const value = getValue()
      return value ? new Date(value).toLocaleDateString() : '-'
    },
  },
  {
    accessorKey: 'phone_number',
    header: 'Phone',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  }
]

export default function Patients() {
  const router = useRouter()
  const hasRole = useAuthStore(state => state.hasRole)
  const isDoctor = hasRole(UserRole.DOCTOR)
  const pagesT = useTranslations('pages')
  const t = useTranslations('patients')
  
  // Set page header
  usePageHeader(Users, pagesT('patients'))

  const handleViewPatient = (patient: any) => {
    router.push(`/dashboard/patients/${patient.id}`)
  }
  
  if (isDoctor) {
    return <DoctorPatientsList />
  }

  return (
    <CRUD
      resourceEndpoint="patients"
      schema={patientSchema}
      fieldConfigs={patientFieldConfigs}
      tableColumns={patientColumns}
      title={pagesT('patients')}
      createButtonText={t('add_new_patient')}
      hasPagination={true}
      hasSearch={true}
      hasDocumentUpload={true}
      hasViewDocuments={true}
      onView={handleViewPatient}
    />
  )
}

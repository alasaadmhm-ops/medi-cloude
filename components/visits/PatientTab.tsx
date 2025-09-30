import React, { memo, useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { UserIcon, FileText, Heart, Pill, AlertTriangle, Stethoscope, Calendar, MapPin, Phone, Mail, User, Building, Shield, Clock } from 'lucide-react'
import { Visit } from '@/types/visits'
import { Patient } from '@/lib/repositories/patients.repository'
import { patientsRepository } from '@/lib/repositories/patients.repository'
import moment from '@/lib/moment'
import MedicalRecordCard from '../patients/MedicalRecordCard'
import SurgeryCard from '../patients/SurgeryCard'
import MedicineCard from '../patients/MedicineCard'
import SensitivityCard from '../patients/SensitivityCard'
import DiseaseCard from '../patients/DiseaseCard'

interface PatientTabProps {
  visit: Visit
}

export const PatientTab = memo(({ visit }: PatientTabProps) => {
  const [patient, setPatient] = useState<Patient | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        setLoading(true)
        const patientData = await patientsRepository.getPatientById(visit.patient_id)
        setPatient(patientData)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch patient data')
      } finally {
        setLoading(false)
      }
    }

    fetchPatient()
  }, [visit.patient_id])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Patient Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading patient data...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Patient Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-red-600">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
            <p>Error loading patient data: {error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!patient) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Patient Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <p>No patient data available</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <UserIcon className="h-5 w-5 mr-2" />
            Basic Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Full Name</p>
              <p className="text-lg font-medium">{patient.first_name} {patient.last_name}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">File Number</p>
              <p>{patient.file_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Email</p>
              <p>{patient.email || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Phone Number</p>
              <p>{patient.phone_number}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Citizen Number</p>
              <p>{patient.citizen_number || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Birthdate</p>
              <p>{patient.birthdate ? moment(patient.birthdate).format('MMMM D, YYYY') : 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Gender</p>
              <p>{patient.gender === true ? 'Male' : patient.gender === false ? 'Female' : 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Nationality</p>
              <p>{patient.nationality || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Stress Flag</p>
              <Badge className={patient.stress_flag ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                {patient.stress_flag ? 'Yes' : 'No'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Diseases */}
      <MedicalRecordCard
        title="Diseases"
        description="Medical conditions and diseases"
        icon={<Heart className="h-5 w-5 mr-2" />}
        items={patient.diseases}
        emptyMessage="No medical conditions recorded for this patient."
        emptyIcon={<Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(disease, index) => <DiseaseCard disease={disease} index={index} />}
      </MedicalRecordCard>


      {/* Current Medications */}
      <MedicalRecordCard
        title="Current Medications"
        description="Current and past medications"
        icon={<Pill className="h-5 w-5 mr-2" />}
        items={patient.medicines}
        emptyMessage="No medications recorded for this patient."
        emptyIcon={<Pill className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(medicine, index) => <MedicineCard medicine={medicine} index={index} />}
      </MedicalRecordCard>

      {/* Allergies & Sensitivities */}
      <MedicalRecordCard
        title="Allergies & Sensitivities"
        description="Allergies and sensitivities"
        icon={<AlertTriangle className="h-5 w-5 mr-2" />}
        items={patient.sensitivities}
        emptyMessage="No allergies or sensitivities recorded for this patient."
        emptyIcon={<AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(sensitivity, index) => <SensitivityCard sensitivity={sensitivity} index={index} />}
      </MedicalRecordCard>

      {/* Surgical History */}
      <MedicalRecordCard
        title="Surgical History"
        description="Surgical procedures and history"
        icon={<Stethoscope className="h-5 w-5 mr-2" />}
        items={patient.surgeries}
        emptyMessage="No surgical procedures recorded for this patient."
        emptyIcon={<Stethoscope className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(surgery, index) => <SurgeryCard surgery={surgery} index={index} />}
      </MedicalRecordCard>

      {/* Insurance Information */}
      {(patient.insurance_records && patient.insurance_records.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Insurance Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patient.insurance_records.map((insurance, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Insurance Company ID</p>
                      <p>{insurance.insurance_company_id}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Card Number</p>
                      <p>{insurance.card_number}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Expired Date</p>
                      <p>{moment(insurance.expired_date).format('MMMM D, YYYY')}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Percentage</p>
                      <p>{insurance.percentage}%</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Status</p>
                      <Badge className={insurance.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {insurance.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}


      {/* Contact & Address Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="h-5 w-5 mr-2" />
            Contact & Address
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Address</p>
              <p>{patient.address || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Social Status</p>
              <p>{patient.social_status || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Profession</p>
              <p>{patient.profession || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Emergency Contact</p>
              <p>{patient.emergency_full_name || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Emergency Phone</p>
              <p>{patient.emergency_phone_number || 'Not provided'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Additional Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm font-medium text-gray-600">Referral ID</p>
              <p>{patient.referral_id || 'Not provided'}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Patient Since</p>
              <p>{moment(patient.created_at).format('MMMM D, YYYY')}</p>
            </div>
            {patient.notes && (
              <div className="md:col-span-2">
                <p className="text-sm font-medium text-gray-600">Notes</p>
                <p className="whitespace-pre-wrap">{patient.notes}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
})

PatientTab.displayName = 'PatientTab'

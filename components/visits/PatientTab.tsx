import React, { memo, useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { UserIcon, FileText, Heart, Pill, AlertTriangle, Stethoscope, Calendar, MapPin, Phone, Mail, User, Building, Shield, Clock } from 'lucide-react'
import { Visit } from '@/types/visits'
import { Patient } from '@/lib/repositories/patients.repository'
import { patientsRepository } from '@/lib/repositories/patients.repository'
import moment from '@/lib/moment'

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
      {(patient.diseases && patient.diseases.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Heart className="h-5 w-5 mr-2" />
              Diseases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patient.diseases.map((disease, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Name</p>
                      <p>{disease.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Disease Code</p>
                      <p>{disease.icd_code}</p>
                    </div>
                    <div className='col-span-2'>
                      <p className="text-sm font-medium text-gray-600">Description</p>
                      <p>{disease.description}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Diagnosis Date</p>
                      <p>{moment(disease.pivot.from_date).format('MMMM D, YYYY')}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Endemic</p>
                      <Badge className={disease.endemic_flag ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}>
                        {disease.endemic_flag ? 'Yes' : 'No'}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}


      {/* Current Medications */}
      {(patient.medicines && patient.medicines.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Pill className="h-5 w-5 mr-2" />
              Current Medications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patient.medicines.map((medicine, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Medicine ID</p>
                      <p>{medicine.name}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Brand</p>
                      <p>{medicine.brand}</p>
                    </div>
                    <div className='col-span-2'>
                      <p className="text-sm font-medium text-gray-600">Description</p>
                      <p>{medicine.description}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Dosage</p>
                      <p>{medicine.strength}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Start Date</p>
                      <p>{moment(medicine.pivot.from_date).format('MMMM D, YYYY')}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Allergies & Sensitivities */}
      {(patient.sensitivities && patient.sensitivities.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Allergies & Sensitivities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patient.sensitivities.map((sensitivity, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Sensitivity ID</p>
                      <p>{sensitivity.sensitivity_id}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Severity</p>
                      <Badge className={
                        sensitivity.severity === 'severe' ? 'bg-red-100 text-red-800' :
                          sensitivity.severity === 'moderate' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                      }>
                        {sensitivity.severity}
                      </Badge>
                    </div>
                    {sensitivity.notes && (
                      <div className="md:col-span-2">
                        <p className="text-sm font-medium text-gray-600">Notes</p>
                        <p>{sensitivity.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Surgical History */}
      {(patient.surgeries && patient.surgeries.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Stethoscope className="h-5 w-5 mr-2" />
              Surgical History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patient.surgeries.map((surgery, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Surgery ID</p>
                      <p>{surgery.surgery_id}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Date</p>
                      <p>{moment(surgery.date).format('MMMM D, YYYY')}</p>
                    </div>
                    {surgery.notes && (
                      <div className="md:col-span-2">
                        <p className="text-sm font-medium text-gray-600">Notes</p>
                        <p>{surgery.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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

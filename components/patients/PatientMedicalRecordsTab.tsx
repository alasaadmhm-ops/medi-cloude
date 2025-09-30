'use client'

import React from 'react'
import { Activity, Pill, AlertTriangle, Heart } from 'lucide-react'
import { Patient } from '@/types'
import MedicalRecordsSummary from './MedicalRecordsSummary'
import MedicalRecordCard from './MedicalRecordCard'
import SurgeryCard from './SurgeryCard'
import MedicineCard from './MedicineCard'
import SensitivityCard from './SensitivityCard'
import DiseaseCard from './DiseaseCard'

interface PatientMedicalRecordsTabProps {
  patient: Patient
  onRefresh: () => void
}

export default function PatientMedicalRecordsTab({ 
  patient, 
  onRefresh 
}: PatientMedicalRecordsTabProps) {

  return (
    <div className="space-y-6">
      <MedicalRecordsSummary patient={patient} />

      <MedicalRecordCard
        title="Surgeries"
        description="Surgical procedures and history"
        icon={<Activity className="h-5 w-5 mr-2" />}
        items={patient.surgeries}
        emptyMessage="No surgical procedures recorded for this patient."
        emptyIcon={<Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
        onRefresh={onRefresh}
      >
        {(surgery, index) => <SurgeryCard surgery={surgery} index={index} />}
      </MedicalRecordCard>

      <MedicalRecordCard
        title="Medicines"
        description="Current and past medications"
        icon={<Pill className="h-5 w-5 mr-2" />}
        items={patient.medicines}
        emptyMessage="No medications recorded for this patient."
        emptyIcon={<Pill className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(medicine, index) => <MedicineCard medicine={medicine} index={index} />}
      </MedicalRecordCard>

      <MedicalRecordCard
        title="Sensitivities"
        description="Allergies and sensitivities"
        icon={<AlertTriangle className="h-5 w-5 mr-2" />}
        items={patient.sensitivities}
        emptyMessage="No allergies or sensitivities recorded for this patient."
        emptyIcon={<AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(sensitivity, index) => <SensitivityCard sensitivity={sensitivity} index={index} />}
      </MedicalRecordCard>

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
    </div>
  )
}

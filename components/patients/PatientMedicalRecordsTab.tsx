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
import { useTranslations } from 'next-intl'

interface PatientMedicalRecordsTabProps {
  patient: Patient
  onRefresh: () => void
}

export default function PatientMedicalRecordsTab({ 
  patient, 
  onRefresh 
}: PatientMedicalRecordsTabProps) {
  const t = useTranslations('patients.medical_records_tab')

  return (
    <div className="space-y-6">
      <MedicalRecordsSummary patient={patient} />

      <MedicalRecordCard
        title={t('surgical_history')}
        description={t('surgical_history_description')}
        icon={<Activity className="h-5 w-5 me-2" />}
        items={patient.surgeries}
        emptyMessage={t('no_surgical_procedures')}
        emptyIcon={<Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
        onRefresh={onRefresh}
      >
        {(surgery, index) => <SurgeryCard surgery={surgery} index={index} />}
      </MedicalRecordCard>

      <MedicalRecordCard
        title={t('medicines')}
        description={t('medicines_description')}
        icon={<Pill className="h-5 w-5 me-2" />}
        items={patient.medicines}
        emptyMessage={t('no_medications')}
        emptyIcon={<Pill className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(medicine, index) => <MedicineCard medicine={medicine} index={index} />}
      </MedicalRecordCard>

      <MedicalRecordCard
        title={t('allergies')}
        description={t('allergies_description')}
        icon={<AlertTriangle className="h-5 w-5 me-2" />}
        items={patient.sensitivities}
        emptyMessage={t('no_allergies')}
        emptyIcon={<AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(sensitivity, index) => <SensitivityCard sensitivity={sensitivity} index={index} />}
      </MedicalRecordCard>

      <MedicalRecordCard
        title={t('diseases')}
        description={t('diseases_description')}
        icon={<Heart className="h-5 w-5 me-2" />}
        items={patient.diseases}
        emptyMessage={t('no_diseases')}
        emptyIcon={<Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />}
      >
        {(disease, index) => <DiseaseCard disease={disease} index={index} />}
      </MedicalRecordCard>
    </div>
  )
}

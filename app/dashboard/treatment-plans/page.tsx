'use client'

import { useMemo, useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import * as yup from 'yup'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Users, FileText } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { usePageHeader } from '@/hooks/use-page-header'
import CRUD from '@/components/widgets/crud'
import { CrudFieldProps } from '@/components/widgets/crud/CrudFormFields'
import CreateTreatmentPlanModal from '@/components/treatment-plans/CreateTreatmentPlanModal'
import { treatmentPlansRepository } from '@/lib/repositories'
import { UserPermission } from '@/types'
import type { TreatmentPlan } from '@/types'
import { useRolePermissions } from '@/hooks/use-role-permissions'

const treatmentPlanSchema = yup.object({
  patient_id: yup.number().required('Patient is required'),
  main_doctor_id: yup.number().required('Main doctor is required'),
  name: yup.string().required('Name is required').min(10, 'Name must be at least 10 characters'),
  start_date: yup.date().required('Start date is required'),
  end_date: yup.date().required('End date is required').min(yup.ref('start_date'), 'End date must be after start date'),
  status: yup.string().oneOf(['not_started', 'in_progress', 'completed'], 'Invalid status').default('not_started'),
  insurance_company: yup.string().optional(),
  insurance_policy_number: yup.string().optional(),
})

const statusColors: Record<'not_started' | 'in_progress' | 'completed', string> = {
  not_started: 'bg-gray-500',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
}

export default function TreatmentPlansPage() {
  const { canCreateTreatmentPlans, canUpdateTreatmentPlans, canDeleteTreatmentPlans } = useRolePermissions()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const t = useTranslations('pages')
  
  // Set page header
  usePageHeader(FileText, t('treatment_plans'))

  const fieldConfigs: CrudFieldProps[] = [
    {
      name: 'patient_id',
      label: 'Patient',
      type: 'patient-select',
      required: true,
      description: 'Select the patient for this treatment plan'
    },
    {
      name: 'main_doctor_id',
      label: 'Main Doctor',
      type: 'doctor-select',
      required: true,
      description: 'Select the primary doctor responsible for this treatment plan'
    },
    {
      name: 'name',
      label: 'Name',
      type: 'textarea',
      required: true,
      description: 'Enter the name of the treatment plan'
    },
    {
      name: 'start_date',
      label: 'Start Date',
      type: 'date',
      required: true,
      description: 'When should the treatment plan begin?'
    },
    {
      name: 'end_date',
      label: 'End Date',
      type: 'date',
      required: true,
      description: 'Expected completion date of the treatment plan'
    },
    {
      name: 'status',
      label: 'Status',
      type: 'treatment-plan-status-select',
      required: true,
      defaultValue: 'not_started',
      description: 'Current status of the treatment plan'
    },
    {
      name: 'insurance_company',
      label: 'Insurance Company',
      type: 'text',
      required: false,
      description: 'Patient insurance company (if applicable)'
    },
    {
      name: 'insurance_policy_number',
      label: 'Insurance Policy Number',
      type: 'text',
      required: false,
      description: 'Patient insurance policy number (if applicable)'
    },
  ]

  const viewFieldConfigs: CrudFieldProps[] = [
    {
      name: 'id',
      label: 'Plan ID',
      type: 'number',
      description: 'Treatment plan unique identifier'
    },
    {
      name: 'patient_id',
      label: 'Patient',
      type: 'patient-select',
      required: true,
      description: 'Patient for this treatment plan'
    },
    {
      name: 'main_doctor_id',
      label: 'Main Doctor',
      type: 'doctor-select',
      required: true,
      description: 'Primary doctor responsible for this treatment plan'
    },
    {
      name: 'name',
      label: 'Name',
      type: 'textarea',
      required: true,
      description: 'Treatment plan name'
    },
    {
      name: 'start_date',
      label: 'Start Date',
      type: 'date',
      required: true,
      description: 'Treatment plan start date'
    },
    {
      name: 'end_date',
      label: 'End Date', 
      type: 'date',
      required: true,
      description: 'Treatment plan end date'
    },
    {
      name: 'status',
      label: 'Status',
      type: 'treatment-plan-status-select',
      required: true,
      description: 'Current status of the treatment plan'
    },
    {
      name: 'insurance_company',
      label: 'Insurance Company',
      type: 'text',
      description: 'Patient insurance company'
    },
    {
      name: 'insurance_policy_number',
      label: 'Insurance Policy Number',
      type: 'text',
      description: 'Patient insurance policy number'
    },
    {
      name: 'completion_percentage',
      label: 'Completion %',
      type: 'number',
      description: 'Treatment plan completion percentage'
    },
    {
      name: 'doctors',
      label: 'Assigned Doctors',
      type: 'treatment-plan-doctors' as any,
      description: 'Doctors assigned to this treatment plan'
    },
    {
      name: 'procedures',
      label: 'Treatment Procedures',
      type: 'treatment-plan-procedures' as any,
      description: 'Procedures included in this treatment plan'
    },
    {
      name: 'created_at',
      label: 'Created At',
      type: 'date',
      description: 'When was this treatment plan created'
    },
    {
      name: 'updated_at',
      label: 'Last Updated',
      type: 'date',
      description: 'When was this treatment plan last updated'
    }
  ]

  const columns: ColumnDef<TreatmentPlan>[] = useMemo(() => [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ row }) => <span className="font-mono text-sm">#{row.original.id}</span>
    },
    {
      accessorKey: 'patient',
      header: 'Patient',
      cell: ({ row }) => {
        const patient = row.original.patient
        return patient ? (
          <div className="flex flex-col">
            <span className="font-medium">{`${patient.first_name} ${patient.last_name || ''}`}</span>
            <span className="text-sm text-muted-foreground">{patient.file_number}</span>
          </div>
        ) : '-'
      }
    },
    {
      accessorKey: 'main_doctor',
      header: 'Main Doctor',
      cell: ({ row }) => {
        const doctor = row.original.main_doctor
        return doctor ? (
          <div className="flex flex-col">
            <span className="font-medium">{`Dr. ${doctor.first_name} ${doctor.last_name || ''}`}</span>
            {doctor.specialty && (
              <span className="text-sm text-muted-foreground">{doctor.specialty.name}</span>
            )}
          </div>
        ) : '-'
      }
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => (
        <div className="max-w-xs">
          <span className="text-sm line-clamp-2">{row.original.name}</span>
        </div>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status
        return (
          <Badge className={`${statusColors[status as keyof typeof statusColors]} text-white capitalize`}>
            {status}
          </Badge>
        )
      }
    },
    {
      accessorKey: 'start_date',
      header: 'Start Date',
      cell: ({ row }) => new Date(row.original.start_date).toLocaleDateString()
    },
    {
      accessorKey: 'end_date',
      header: 'End Date',
      cell: ({ row }) => new Date(row.original.end_date).toLocaleDateString()
    },
    {
      accessorKey: 'procedures_count',
      header: 'Procedures',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span>{row.original.procedures?.length || 0}</span>
        </div>
      )
    },
    {
      accessorKey: 'completion_percentage',
      header: 'Progress',
      cell: ({ row }) => {
        const percentage = row.original.completeness?.percentage || 0
        return (
          <div className="flex items-center gap-2">
            <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className="text-sm text-muted-foreground">{percentage}%</span>
          </div>
        )
      }
    }
  ], [])

  // Remove custom actions to use default CRUD view functionality

  const handleCreateSuccess = () => {
    setRefreshKey(prev => prev + 1) // Force refresh
  }

  return (
    <>
      <CreateTreatmentPlanModal
        open={createModalOpen}
        onOpenChange={setCreateModalOpen}
        onSuccess={handleCreateSuccess}
      />
    <CRUD
      resourceEndpoint="treatment-plans"
      schema={treatmentPlanSchema}
      fieldConfigs={fieldConfigs}
      viewFieldConfigs={viewFieldConfigs}
      tableColumns={columns}
      title="Treatment Plans"
      description="Manage patient treatment plans, procedures, and progress tracking"
      createButtonText="Create Treatment Plan"
      hasPagination={true}
      hasSearch={true}
      searchPlaceholder="Search by patient name, doctor, or description..."
      useRepo={() => treatmentPlansRepository}
      disableUpdate={!canUpdateTreatmentPlans()}
      disableDelete={!canDeleteTreatmentPlans()}
      viewPermission={UserPermission.TREATMENT_PLANS_READ}
      updatePermission={UserPermission.TREATMENT_PLANS_UPDATE}
      deletePermission={UserPermission.TREATMENT_PLANS_DELETE}
      preventDefaultOnView={false}
      disableCreate={true} // Use custom modal for create
    />

      {/* Custom Create Button */}
      {canCreateTreatmentPlans() && (
        <div className="fixed bottom-6 right-6">
          <Button
            onClick={() => setCreateModalOpen(true)}
            size="lg"
            className="shadow-lg"
          >
            <Users className="h-5 w-5 mr-2" />
            Create Treatment Plan
          </Button>
        </div>
      )}
    </>
  )
}

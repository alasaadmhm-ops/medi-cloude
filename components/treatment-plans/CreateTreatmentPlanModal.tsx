'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { FormDatePicker } from '@/components/ui/form-date-picker'
// import { Separator } from '@/components/ui/separator'
import { Plus, Trash2, Users, FileText } from 'lucide-react'
import PatientSelect from '@/components/form/patientSelect'
import DoctorSelect from '@/components/form/doctorSelect'
import TreatmentPlanStatusSelect from '@/components/form/treatmentPlanStatusSelect'
import DoctorRoleSelect from '@/components/form/doctorRoleSelect'
import { treatmentPlansRepository } from '@/lib/repositories'
import { CreateTreatmentPlanData } from '@/types'

type TreatmentPlanFormData = {
  patient_id: string
  main_doctor_id: string
  description: string
  start_date: Date | undefined
  end_date: Date | undefined
  status: 'draft' | 'active'
  insurance_company: string
  insurance_policy_number: string
  doctors: Array<{
    doctor_id: string
    role: 'lead' | 'consultant' | 'assistant'
  }>
  procedures: Array<{
    procedure_name: string
    tooth_site?: string
    required_sessions: number
    estimated_cost: number
    covered_by_insurance: boolean
    requires_insurance_approval: boolean
    insurance_approval_number?: string
    insurance_coverage_percentage?: number
    insurance_covered_amount?: number
    patient_expected_amount?: number
    status: 'not_started'
    notes?: string
  }>
}


interface CreateTreatmentPlanModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function CreateTreatmentPlanModal({
  open,
  onOpenChange,
  onSuccess
}: CreateTreatmentPlanModalProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<TreatmentPlanFormData>({
    defaultValues: {
      patient_id: '',
      main_doctor_id: '',
      description: '',
      start_date: undefined,
      end_date: undefined,
      status: 'draft',
      insurance_company: '',
      insurance_policy_number: '',
      doctors: [],
      procedures: []
    }
  })

  const { fields: doctorFields, append: appendDoctor, remove: removeDoctor } = useFieldArray({
    control: form.control,
    name: 'doctors'
  })

  const { fields: procedureFields, append: appendProcedure, remove: removeProcedure } = useFieldArray({
    control: form.control,
    name: 'procedures'
  })

  const handleSubmit = async (data: TreatmentPlanFormData) => {
    // Manual validation
    if (!data.patient_id) {
      form.setError('patient_id', { message: 'Patient is required' })
      return
    }
    if (!data.main_doctor_id) {
      form.setError('main_doctor_id', { message: 'Main doctor is required' })
      return
    }
    if (!data.description || data.description.length < 10) {
      form.setError('description', { message: 'Description must be at least 10 characters' })
      return
    }
    if (!data.start_date) {
      form.setError('start_date', { message: 'Start date is required' })
      return
    }
    if (!data.end_date) {
      form.setError('end_date', { message: 'End date is required' })
      return
    }

    setLoading(true)
    try {
      const submitData: CreateTreatmentPlanData = {
        ...data,
        patient_id: Number(data.patient_id),
        main_doctor_id: Number(data.main_doctor_id),
        start_date: data.start_date ? data.start_date.toISOString().split('T')[0] : '',
        end_date: data.end_date ? data.end_date.toISOString().split('T')[0] : '',
        doctors: data.doctors?.map((doctor: any) => ({
          ...doctor,
          doctor_id: Number(doctor.doctor_id)
        })) || []
      }
      
      await treatmentPlansRepository.createTreatmentPlan(submitData)
      onSuccess()
      onOpenChange(false)
      form.reset()
    } catch (error) {
      console.error('Failed to create treatment plan:', error)
    } finally {
      setLoading(false)
    }
  }

  const addDoctor = () => {
    appendDoctor({ doctor_id: '', role: 'consultant' })
  }

  const addProcedure = () => {
    appendProcedure({
      procedure_name: '',
      required_sessions: 1,
      estimated_cost: 0,
      covered_by_insurance: false,
      requires_insurance_approval: false,
      status: 'not_started'
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Treatment Plan</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="patient_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient *</FormLabel>
                    <FormControl>
                      <PatientSelect
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="main_doctor_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Main Doctor *</FormLabel>
                    <FormControl>
                      <DoctorSelect
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Describe the treatment plan..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date *</FormLabel>
                    <FormControl>
                      <FormDatePicker
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select start date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="end_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date *</FormLabel>
                    <FormControl>
                      <FormDatePicker
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Select end date"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status *</FormLabel>
                    <FormControl>
                      <TreatmentPlanStatusSelect
                        value={field.value}
                        onValueChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Insurance Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="insurance_company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Insurance Company</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Insurance company name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="insurance_policy_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Insurance Policy Number</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Policy number" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="border-t pt-6 mt-6" />

            {/* Additional Doctors */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  <h3 className="text-lg font-medium">Additional Doctors</h3>
                </div>
                <Button type="button" variant="outline" onClick={addDoctor}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Doctor
                </Button>
              </div>

              {doctorFields.map((field, index) => (
                <div key={field.id} className="flex items-end gap-4 p-4 border rounded-lg">
                  <FormField
                    control={form.control}
                    name={`doctors.${index}.doctor_id`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Doctor</FormLabel>
                        <FormControl>
                        <DoctorSelect
                          value={field.value}
                          onChange={field.onChange}
                        />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`doctors.${index}.role`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Role</FormLabel>
                        <FormControl>
                          <DoctorRoleSelect
                            value={field.value}
                            onValueChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeDoctor(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="border-t pt-6 mt-6" />

            {/* Procedures */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  <h3 className="text-lg font-medium">Procedures</h3>
                </div>
                <Button type="button" variant="outline" onClick={addProcedure}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Procedure
                </Button>
              </div>

              {procedureFields.map((field, index) => (
                <div key={field.id} className="space-y-4 p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Procedure {index + 1}</h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeProcedure(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`procedures.${index}.procedure_name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Procedure Name *</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., Root Canal Therapy" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`procedures.${index}.tooth_site`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tooth Site</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., 16, Upper Right" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`procedures.${index}.required_sessions`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Required Sessions *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              min="1"
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`procedures.${index}.estimated_cost`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estimated Cost *</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              min="0"
                              step="0.01"
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name={`procedures.${index}.notes`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Additional notes about this procedure"
                            rows={2}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Treatment Plan'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

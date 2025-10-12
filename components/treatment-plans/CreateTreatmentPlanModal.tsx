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
import { Plus, Trash2, FileText } from 'lucide-react'
import PatientSelect from '@/components/form/patientSelect'
import DoctorSelect from '@/components/form/doctorSelect'
import TreatmentPlanStatusSelect from '@/components/form/treatmentPlanStatusSelect'
import ProcedureSelect from '@/components/form/procedureSelect'
import { treatmentPlansRepository } from '@/lib/repositories'
import { CreateTreatmentPlanData } from '@/types'

type TreatmentPlanFormData = {
  patient_id: string
  main_doctor_id: string
  name: string
  description: string
  start_date: Date | undefined
  end_date: Date | undefined
  status: 'draft' | 'active'
  insurance_company: string
  insurance_policy_number: string
  procedures: Array<{
    procedure_id: string
    procedure_name: string
    tooth_site?: string
    doctor_id: string
    required_sessions: number
    estimated_cost: number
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
      name: '',
      description: '',
      start_date: undefined,
      end_date: undefined,
      status: 'draft',
      insurance_company: '',
      insurance_policy_number: '',
      procedures: []
    }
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
    if (!data.name || data.name.length < 3) {
      form.setError('name', { message: 'Name must be at least 3 characters' })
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
        patient_id: Number(data.patient_id),
        main_doctor_id: Number(data.main_doctor_id),
        name: data.name,
        start_date: data.start_date ? data.start_date.toISOString().split('T')[0] : '',
        end_date: data.end_date ? data.end_date.toISOString().split('T')[0] : '',
        insurance_company: data.insurance_company || undefined,
        insurance_policy_number: data.insurance_policy_number || undefined,
        procedures: data.procedures?.map((procedure) => ({
          procedure_id: procedure.procedure_id ? Number(procedure.procedure_id) : undefined,
          procedure_name: procedure.procedure_name,
          tooth_site: procedure.tooth_site || undefined,
          doctor_id: procedure.doctor_id ? Number(procedure.doctor_id) : undefined,
          required_sessions: Number(procedure.required_sessions),
          estimated_cost: Number(procedure.estimated_cost),
          notes: procedure.notes || undefined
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

  const addProcedure = () => {
    appendProcedure({
      procedure_id: '',
      procedure_name: '',
      tooth_site: '',
      doctor_id: '',
      required_sessions: 1,
      estimated_cost: 0,
      status: 'not_started',
      notes: ''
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
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Treatment Plan Name *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g., Root Canal Treatment - Tooth 16"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                      name={`procedures.${index}.procedure_id`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Procedure *</FormLabel>
                          <FormControl>
                            <ProcedureSelect
                              value={field.value}
                              onChange={(selectedProcedure) => {
                                if (selectedProcedure && !Array.isArray(selectedProcedure)) {
                                  field.onChange(selectedProcedure.id?.toString() || '')
                                  // @ts-ignore - name exists on API response but not in type
                                  form.setValue(`procedures.${index}.procedure_name`, selectedProcedure.name || '')
                                  if (selectedProcedure.est_cost) {
                                    form.setValue(`procedures.${index}.estimated_cost`, Number(selectedProcedure.est_cost))
                                  }
                                } else {
                                  field.onChange('')
                                }
                              }}
                            />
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
                            <Input {...field} placeholder="e.g., 16, 21, 32" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name={`procedures.${index}.doctor_id`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Doctor *</FormLabel>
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
                              readOnly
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

'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Trash2, FileText } from 'lucide-react'
import DoctorSelect from '@/components/form/doctorSelect'
import ProcedureSelect from '@/components/form/procedureSelect'
import { treatmentPlansRepository } from '@/lib/repositories'
import { CreateTreatmentPlanData } from '@/types'
import { FormDatePicker } from '../ui/form-date-picker'

type TreatmentPlanFormData = {
  patient_id: number
  main_doctor_id: string
  name: string
  start_date: string
  end_date: string
  procedures: Array<{
    procedure_id: string
    tooth_site: string
    doctor_id: string
    required_sessions: number
    estimated_cost: number
    notes: string
  }>
}

const treatmentPlanSchema: yup.ObjectSchema<TreatmentPlanFormData> = yup.object({
  patient_id: yup.number().required('Patient is required'),
  main_doctor_id: yup.string().required('Main doctor is required'),
  name: yup.string().required('Plan name is required').min(3, 'Name must be at least 3 characters'),
  start_date: yup.string().required('Start date is required'),
  end_date: yup.string().required('End date is required').test('is-after-start', 'End date must be after start date', function(value) {
    const { start_date } = this.parent
    if (!start_date || !value) return true
    return new Date(value) > new Date(start_date)
  }),
  procedures: yup.array().of(
    yup.object().shape({
      procedure_id: yup.string().required('Procedure is required'),
      tooth_site: yup.string().default(''),
      doctor_id: yup.string().required('Doctor is required'),
      required_sessions: yup.number().required('Required sessions is required').min(1, 'Must be at least 1'),
      estimated_cost: yup.number().required('Estimated cost is required').min(0, 'Cost must be positive'),
      notes: yup.string().default('')
    })
  ).default([])
})

interface CreateTreatmentPlanFromVisitModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  patientId: number
}

export default function CreateTreatmentPlanFromVisitModal({
  open,
  onOpenChange,
  onSuccess,
  patientId
}: CreateTreatmentPlanFromVisitModalProps) {
  const [loading, setLoading] = useState(false)

  const resetForm = () => {
    form.reset({
      patient_id: patientId,
      main_doctor_id: '',
      name: '',
      start_date: '',
      end_date: '',
      procedures: []
    })
  }

  const form = useForm<TreatmentPlanFormData>({
    resolver: yupResolver(treatmentPlanSchema),
    defaultValues: {
      patient_id: patientId,
      main_doctor_id: '',
      name: '',
      start_date: '',
      end_date: '',
      procedures: []
    }
  })

  const { fields: procedureFields, append: appendProcedure, remove: removeProcedure } = useFieldArray({
    control: form.control,
    name: 'procedures'
  })

  useEffect(() => {
    if (open) {
      resetForm()
    }
  }, [open, patientId])

  const handleSubmit = async (data: TreatmentPlanFormData) => {
    setLoading(true)
    try {
      const submitData: CreateTreatmentPlanData = {
        patient_id: data.patient_id,
        main_doctor_id: Number(data.main_doctor_id),
        name: data.name,
        start_date: data.start_date,
        end_date: data.end_date,
        procedures: data.procedures?.map((procedure) => ({
          procedure_id: procedure.procedure_id ? Number(procedure.procedure_id) : undefined,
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
      resetForm()
    } catch (error) {
      console.error('Failed to create treatment plan:', error)
      // You could add a toast notification here for better UX
    } finally {
      setLoading(false)
    }
  }

  const addProcedure = () => {
    appendProcedure({
      procedure_id: '',
      tooth_site: '',
      doctor_id: '',
      required_sessions: 1,
      estimated_cost: 0,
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

              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date *</FormLabel>
                    <FormControl>
                        <FormDatePicker
                          value={field.value ? new Date(field.value) : undefined}
                          onChange={(date) => field.onChange(date ? date.toISOString().split('T')[0] : undefined)}
                          placeholder="Select start date"
                        />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="end_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date *</FormLabel>
                    <FormControl>
                        <FormDatePicker 
                          value={field.value ? new Date(field.value) : undefined}
                          onChange={(date) => field.onChange(date ? date.toISOString().split('T')[0] : undefined)}
                          placeholder="Select end date"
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
                  <FormLabel>Plan Name *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="e.g., Comprehensive Dental Treatment, Root Canal Treatment, etc."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="border-t pt-6 mt-6" />

            {/* Procedures */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Procedures
                </h3>
                <Button type="button" variant="outline" size="sm" onClick={addProcedure}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Procedure
                </Button>
              </div>

              {procedureFields.map((field, index) => (
                <div key={field.id} className="space-y-4 p-4 border rounded-lg">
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
                                  // Auto-populate estimated_cost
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
                              placeholder="Number of sessions"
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
                              placeholder="Cost amount"
                              readOnly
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
                            placeholder="Additional notes..."
                            rows={2}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeProcedure(index)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Remove Procedure
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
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

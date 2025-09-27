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
import { Checkbox } from '@/components/ui/checkbox'
import { Plus, Trash2, Users, FileText } from 'lucide-react'
import DoctorSelect from '@/components/form/doctorSelect'
import ProcedureSelect from '@/components/form/procedureSelect'
import InsuranceCompanySelect from '@/components/form/insuranceCompanySelect'
import { treatmentPlansRepository } from '@/lib/repositories'
import { CreateTreatmentPlanData } from '@/types'
import { DatePicker } from '../ui/date-picker'
import { FormDatePicker } from '../ui/form-date-picker'

type TreatmentPlanFormData = {
  patient_id: number
  main_doctor_id: string
  description: string
  start_date: string
  end_date: string
  status: 'draft'
  insurance_company: string
  insurance_policy_number: string
  doctors: Array<{
    doctor_id: string
    role: 'lead' | 'consultant' | 'assistant'
  }>
  procedures: Array<{
    procedure_id: string
    tooth_site: string
    required_sessions: number
    estimated_cost: number
    covered_by_insurance: boolean
    requires_insurance_approval: boolean
    insurance_approval_number?: string
    insurance_coverage_percentage: number
    patient_expected_amount: number
    status: 'not_started'
    notes: string
  }>
}

const treatmentPlanSchema: yup.ObjectSchema<TreatmentPlanFormData> = yup.object({
  patient_id: yup.number().required('Patient is required'),
  main_doctor_id: yup.string().required('Main doctor is required'),
  description: yup.string().required('Description is required').min(10, 'Description must be at least 10 characters'),
  start_date: yup.string().required('Start date is required'),
  end_date: yup.string().required('End date is required').test('is-after-start', 'End date must be after start date', function(value) {
    const { start_date } = this.parent
    if (!start_date || !value) return true
    return new Date(value) > new Date(start_date)
  }),
  status: yup.string().oneOf(['draft'], 'Invalid status').default('draft'),
  insurance_company: yup.string().default(''),
  insurance_policy_number: yup.string().default(''),
  doctors: yup.array().of(
    yup.object().shape({
      doctor_id: yup.string().required('Doctor is required'),
      role: yup.string().oneOf(['lead', 'consultant', 'assistant'], 'Invalid role').required('Role is required')
    })
  ).default([]),
  procedures: yup.array().of(
    yup.object().shape({
      procedure_id: yup.string().required('Procedure is required'),
      tooth_site: yup.string().default(''),
      required_sessions: yup.number().required('Required sessions is required').min(1, 'Must be at least 1'),
      estimated_cost: yup.number().required('Estimated cost is required').min(0, 'Cost must be positive'),
      covered_by_insurance: yup.boolean().default(false),
      requires_insurance_approval: yup.boolean().default(false),
      insurance_approval_number: yup.string().when('requires_insurance_approval', {
        is: true,
        then: (schema) => schema.required('Insurance approval number is required when insurance approval is needed'),
        otherwise: (schema) => schema.optional()
      }),
      insurance_coverage_percentage: yup.number().default(0),
      patient_expected_amount: yup.number().default(0),
      status: yup.string().oneOf(['not_started'], 'Invalid status').default('not_started'),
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
      description: '',
      start_date: '',
      end_date: '',
      status: 'draft',
      insurance_company: '',
      insurance_policy_number: '',
      doctors: [],
      procedures: []
    })
  }

  const form = useForm<TreatmentPlanFormData>({
    resolver: yupResolver(treatmentPlanSchema),
    defaultValues: {
      patient_id: patientId,
      main_doctor_id: '',
      description: '',
      start_date: '',
      end_date: '',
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

  useEffect(() => {
    if (open) {
      resetForm()
    }
  }, [open, resetForm, patientId])

  const handleSubmit = async (data: TreatmentPlanFormData) => {
    setLoading(true)
    try {
      const submitData: CreateTreatmentPlanData = {
        patient_id: data.patient_id,
        main_doctor_id: Number(data.main_doctor_id),
        description: data.description,
        start_date: data.start_date,
        end_date: data.end_date,
        status: data.status,
        insurance_company: data.insurance_company || undefined,
        insurance_policy_number: data.insurance_policy_number || undefined,
        doctors: data.doctors?.map((doctor) => ({
          doctor_id: Number(doctor.doctor_id),
          role: doctor.role
        })) || [],
        procedures: data.procedures?.map((procedure) => ({
          procedure_id: procedure.procedure_id ? Number(procedure.procedure_id) : undefined,
          tooth_site: procedure.tooth_site || undefined,
          required_sessions: Number(procedure.required_sessions),
          estimated_cost: Number(procedure.estimated_cost),
          covered_by_insurance: Boolean(procedure.covered_by_insurance),
          requires_insurance_approval: Boolean(procedure.requires_insurance_approval),
          insurance_approval_number: procedure.requires_insurance_approval && procedure.insurance_approval_number ? procedure.insurance_approval_number : undefined,
          insurance_coverage_percentage: procedure.insurance_coverage_percentage ? Number(procedure.insurance_coverage_percentage) : undefined,
          patient_expected_amount: procedure.patient_expected_amount ? Number(procedure.patient_expected_amount) : undefined,
          status: 'not_started' as const,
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

  const addDoctor = () => {
    appendDoctor({ doctor_id: '', role: 'lead' })
  }

  const addProcedure = () => {
    appendProcedure({
      procedure_id: '',
      tooth_site: '',
      required_sessions: 1,
      estimated_cost: 0,
      covered_by_insurance: false,
      requires_insurance_approval: false,
      insurance_coverage_percentage: 0,
      patient_expected_amount: 0,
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

            {/* Insurance Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="insurance_company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Insurance Company</FormLabel>
                    <FormControl>
                      <InsuranceCompanySelect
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
                <h3 className="text-lg font-medium flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Assigned Doctors
                </h3>
                <Button type="button" variant="outline" size="sm" onClick={addDoctor}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Doctor
                </Button>
              </div>

              {doctorFields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg">
                  <FormField
                    control={form.control}
                    name={`doctors.${index}.doctor_id`}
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
                    name={`doctors.${index}.role`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role *</FormLabel>
                        <FormControl>
                          <select {...field} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                            <option value="lead">Lead</option>
                            <option value="consultant">Consultant</option>
                            <option value="assistant">Assistant</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex items-end">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeDoctor(index)}
                      className="w-full"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>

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
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`procedures.${index}.patient_expected_amount`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Patient Expected Amount</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder="Patient amount"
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
                      name={`procedures.${index}.insurance_coverage_percentage`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Insurance Coverage %</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              min="0"
                              max="100"
                              placeholder="Coverage percentage"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {form.watch(`procedures.${index}.requires_insurance_approval`) && (
                      <FormField
                        control={form.control}
                        name={`procedures.${index}.insurance_approval_number`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Insurance Approval Number *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Approval number" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  <div className="flex items-center space-x-4">
                    <FormField
                      control={form.control}
                      name={`procedures.${index}.covered_by_insurance`}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel>Covered by Insurance</FormLabel>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`procedures.${index}.requires_insurance_approval`}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <FormLabel>Requires Insurance Approval</FormLabel>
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

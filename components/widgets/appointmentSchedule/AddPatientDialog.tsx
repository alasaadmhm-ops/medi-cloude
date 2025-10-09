import React from 'react'
import { Formik, Form, Field, FormikHelpers } from 'formik'
import * as Yup from 'yup'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CreatePatientData } from '@/types'
import { patientsRepository } from '@/lib/repositories/patients.repository'

interface AddPatientDialogProps {
  open: boolean
  onClose: () => void
  onPatientCreated: (patient: { id: number; first_name: string; last_name: string; phone_number: string; email?: string }) => void
}

// Validation schema using Yup
const validationSchema = Yup.object().shape({
  first_name: Yup.string()
    .trim()
    .required('First name is required'),
  last_name: Yup.string()
    .trim()
    .optional(),
  phone_number: Yup.string()
    .trim()
    .required('Phone number is required'),
  email: Yup.string()
    .trim()
    .email('Invalid email format')
    .optional()
})

const initialValues: CreatePatientData = {
  first_name: '',
  last_name: '',
  phone_number: '',
  email: ''
}

export default function AddPatientDialog({ open, onClose, onPatientCreated }: AddPatientDialogProps) {
  const handleSubmit = async (
    values: CreatePatientData,
    { setSubmitting, resetForm }: FormikHelpers<CreatePatientData>
  ) => {
    try {
      const payload = Object.entries(values).reduce((acc, [key, value]) => {
        if (typeof value !== 'undefined' && !!value) {
          acc[key as keyof CreatePatientData] = value
        }
        return acc
      }, {} as CreatePatientData)
      const newPatient = await patientsRepository.createSimplePatient(payload)
      onPatientCreated(newPatient)
      resetForm()
      onClose()
    } catch (error) {
      console.error('Failed to create patient:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = (resetForm: () => void) => {
    resetForm()
    onClose()
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ errors, touched, isSubmitting, resetForm }) => (
        <Dialog open={open} onOpenChange={(open) => !open && handleClose(resetForm)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Patient</DialogTitle>
              <DialogDescription>
                Add a new patient with basic information. You can edit more details later.
              </DialogDescription>
            </DialogHeader>

            <Form>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name *</Label>
                  <Field
                    as={Input}
                    id="first_name"
                    name="first_name"
                    placeholder="Enter first name"
                    className={errors.first_name && touched.first_name ? 'border-red-500' : ''}
                  />
                  {errors.first_name && touched.first_name && (
                    <p className="text-sm text-red-500">{errors.first_name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Field
                    as={Input}
                    id="last_name"
                    name="last_name"
                    placeholder="Enter last name"
                    className={errors.last_name && touched.last_name ? 'border-red-500' : ''}
                  />
                  {errors.last_name && touched.last_name && (
                    <p className="text-sm text-red-500">{errors.last_name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone_number">Phone Number *</Label>
                  <Field
                    as={Input}
                    id="phone_number"
                    name="phone_number"
                    placeholder="Enter phone number"
                    className={errors.phone_number && touched.phone_number ? 'border-red-500' : ''}
                  />
                  {errors.phone_number && touched.phone_number && (
                    <p className="text-sm text-red-500">{errors.phone_number}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Field
                    as={Input}
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter email address"
                    className={errors.email && touched.email ? 'border-red-500' : ''}
                  />
                  {errors.email && touched.email && (
                    <p className="text-sm text-red-500">{errors.email}</p>
                  )}
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleClose(resetForm)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Creating...' : 'Create Patient'}
                </Button>
              </DialogFooter>
            </Form>
          </DialogContent>
        </Dialog>
      )}
    </Formik>
  )
}

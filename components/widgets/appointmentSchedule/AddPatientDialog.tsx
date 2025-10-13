'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as Yup from 'yup'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { CreatePatientData } from '@/types'
import { patientsRepository } from '@/lib/repositories/patients.repository'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import PhoneInput from '@/components/form/phoneInput'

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
    .trim().defined(),
  phone_number: Yup.string()
    .trim()
    .required('Phone number is required'),
  email: Yup.string()
    .trim()
    .email('Invalid email format')
    .defined()
})

const initialValues: CreatePatientData = {
  first_name: '',
  last_name: '',
  phone_number: '',
  email: '',
}

export default function AddPatientDialog({ open, onClose, onPatientCreated }: AddPatientDialogProps) {
  const form = useForm<CreatePatientData>({
    resolver: yupResolver(validationSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange'
  })

  // Reset form when dialog opens
  React.useEffect(() => {
    if (open) {
      form.reset(initialValues)
    }
  }, [open])

  const handleSubmit = async (values: CreatePatientData) => {
    try {
      const payload = Object.entries(values).reduce((acc, [key, value]) => {
        if (typeof value !== 'undefined' && !!value) {
          acc[key as keyof CreatePatientData] = value
        }
        return acc
      }, {} as CreatePatientData)
      const newPatient = await patientsRepository.createSimplePatient(payload)
      onPatientCreated(newPatient)
      form.reset()
      onClose()
    } catch (error) {
      console.error('Failed to create patient:', error)
    }
  }

  const handleClose = () => {
    if (!form.formState.isSubmitting) {
      form.reset()
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Patient</DialogTitle>
          <DialogDescription>
            Add a new patient with basic information. You can edit more details later.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* First Name Field */}
            <FormField
              control={form.control}
              name="first_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="gap-0">
                    First Name
                    <span className="text-destructive ms-0.5">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter first name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Last Name Field */}
            <FormField
              control={form.control}
              name="last_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="gap-0">
                    Last Name
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter last name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone Number Field */}
            <FormField
              control={form.control}
              name="phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="gap-0">
                    Phone Number
                    <span className="text-destructive ms-0.5">*</span>
                  </FormLabel>
                  <FormControl>
                    <PhoneInput
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Enter phone number"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email Field */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter email address"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={form.formState.isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? 'Creating...' : 'Create Patient'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

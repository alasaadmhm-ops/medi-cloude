'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { payrollRepository } from '@/lib/repositories'
import { Staff } from '@/types'
import StaffSelect from '@/components/form/staffSelect'

type PayrollFormData = {
  staff_id?: number
  month: number
  year: number
}

const payrollSchema: yup.ObjectSchema<PayrollFormData> = yup.object({
  staff_id: yup.number().required('Staff member is required'),
  month: yup.number().min(1).max(12).required('Month is required'),
  year: yup.number().min(2020).max(2030).required('Year is required'),
})

interface PayrollGenerateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  preSelectedStaff?: Staff | null
  onSuccess: () => void
}

export default function PayrollGenerateDialog({
  open,
  onOpenChange,
  preSelectedStaff,
  onSuccess,
}: PayrollGenerateDialogProps) {
  const [loading, setLoading] = useState(false)

  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = currentDate.getMonth() + 1

  const form = useForm<PayrollFormData>({
    resolver: yupResolver(payrollSchema),
    defaultValues: {
      staff_id: preSelectedStaff?.id || undefined,
      month: currentMonth,
      year: currentYear,
    },
  })

  const onSubmit = async (data: PayrollFormData) => {
    if (!data.staff_id) {
      toast.error('Please select a staff member')
      return
    }

    setLoading(true)
    try {
      await payrollRepository.generatePayroll(data.staff_id, {
        month: data.month,
        year: data.year,
      })
      toast.success('Payroll generated successfully')
      onSuccess()
      onOpenChange(false)
      form.reset()
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate payroll')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = (open: boolean) => {
    if (!loading) {
      onOpenChange(open)
      if (!open) {
        form.reset()
      }
    }
  }

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ]

  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i)

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Generate Payroll</DialogTitle>
          <DialogDescription>
            Generate payroll for a staff member for the specified month and year
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!preSelectedStaff && <FormField
              control={form.control}
              name="staff_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Staff Member</FormLabel>
                  <FormControl>
                    <StaffSelect
                      value={field.value?.toString()}
                      onChange={(value) => field.onChange(parseInt(value))}
                      placeholder="Select staff member"
                      disabled={loading || !!preSelectedStaff}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />}

            <div className="flex gap-4">
              <FormField
                control={form.control}
                name="month"
                render={({ field }) => (
                  <FormItem className='flex-1'>
                    <FormLabel>Month</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                      disabled={loading}
                    >
                      <FormControl>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {months.map((month) => (
                          <SelectItem key={month.value} value={month.value.toString()}>
                            {month.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="year"
                render={({ field }) => (
                  <FormItem className='flex-1'>
                    <FormLabel>Year</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value?.toString()}
                      disabled={loading}
                    >
                      <FormControl>
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder="Select year" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Generating...' : 'Generate Payroll'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

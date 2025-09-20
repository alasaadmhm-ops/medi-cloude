'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { payrollRepository } from '@/lib/repositories'
import { Payroll } from '@/types'

const transactionSchema = yup.object({
  type: yup.string().oneOf(['bonus', 'deduction', 'penalty']).required('Type is required'),
  amount: yup.number().positive('Amount must be positive').required('Amount is required'),
  description: yup.string().required('Description is required'),
})

interface PayrollTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payroll: Payroll | null
  onSuccess: () => void
}

export default function PayrollTransactionDialog({
  open,
  onOpenChange,
  payroll,
  onSuccess,
}: PayrollTransactionDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm({
    resolver: yupResolver(transactionSchema),
    defaultValues: {
      type: undefined,
      amount: 0,
      description: '',
    },
  })

  const onSubmit = async (data: any) => {
    if (!payroll) return

    setLoading(true)
    try {
      await payrollRepository.addPayrollTransaction(payroll.id, {
        type: data.type,
        amount: parseFloat(data.amount),
        description: data.description,
      })
      toast.success('Transaction added successfully')
      onSuccess()
      onOpenChange(false)
      form.reset()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add transaction')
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

  if (!payroll) return null

  const transactionTypes = [
    { value: 'bonus', label: 'Bonus', color: 'text-green-600' },
    { value: 'deduction', label: 'Deduction', color: 'text-red-600' },
    { value: 'penalty', label: 'Penalty', color: 'text-red-600' },
  ]

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Payroll Transaction</DialogTitle>
          <DialogDescription>
            Add a bonus, deduction, or penalty to {payroll.staff?.first_name} {payroll.staff?.last_name}'s payroll for {payroll.month}/{payroll.year}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transaction Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value} disabled={loading}>
                    <FormControl>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder="Select transaction type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {transactionTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <span>{type.label}</span>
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
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      disabled={loading}
                      {...field}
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
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the reason for this transaction"
                      rows={3}
                      disabled={loading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                {loading ? 'Adding...' : 'Add Transaction'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

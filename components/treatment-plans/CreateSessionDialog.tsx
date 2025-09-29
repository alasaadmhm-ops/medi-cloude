'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { treatmentPlansRepository } from '@/lib/repositories'
import { AddSessionData } from '@/types'

type SessionFormData = {
  session_number: number
  status: 'planned' | 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
  planned_date?: string
  duration?: number
  notes?: string
}

const sessionSchema = yup.object({
  session_number: yup.number().required('Session number is required').min(1, 'Session number must be at least 1'),
  status: yup.string().oneOf(['planned', 'scheduled', 'in_progress', 'completed', 'cancelled'], 'Invalid status').required('Status is required'),
  planned_date: yup.string().optional(),
  duration: yup.number().optional().min(1, 'Duration must be at least 1 minute'),
  notes: yup.string().optional()
})

interface CreateSessionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  treatmentPlanProcedureId: number
  requiredSessions: number
  existingSessionNumbers: number[]
}

export default function CreateSessionDialog({
  open,
  onOpenChange,
  onSuccess,
  treatmentPlanProcedureId,
  requiredSessions,
  existingSessionNumbers
}: CreateSessionDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<SessionFormData>({
    resolver: yupResolver(sessionSchema as any),
    defaultValues: {
      session_number: 1,
      status: 'planned',
      planned_date: '',
      duration: undefined,
      notes: ''
    }
  })

  const availableSessionNumbers = Array.from({ length: requiredSessions }, (_, i) => i + 1)
    .filter(num => !existingSessionNumbers.includes(num))

  const validateSessionNumber = (value: number) => {
    if (existingSessionNumbers.includes(value)) {
      return 'This session number already exists'
    }
    if (value > requiredSessions) {
      return `Session number cannot exceed ${requiredSessions}`
    }
    return true
  }

  const handleSubmit = async (data: SessionFormData) => {
    setLoading(true)
    try {
      const submitData: AddSessionData = {
        treatment_plan_procedure_id: treatmentPlanProcedureId,
        session_number: data.session_number,
        status: data.status,
        planned_date: data.planned_date || undefined,
        duration: data.duration || undefined,
        notes: data.notes || undefined
      }
      
      await treatmentPlansRepository.addSession(submitData)
      onSuccess()
      onOpenChange(false)
      form.reset()
    } catch (error) {
      console.error('Failed to create session:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toISOString().split('T')[0]
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Treatment Session</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="session_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Session Number *</FormLabel>
                  <Select
                    value={field.value?.toString()}
                    onValueChange={(value) => field.onChange(parseInt(value))}
                  >
                    <FormControl>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder="Select session number" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableSessionNumbers.map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          Session {num}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                  {existingSessionNumbers.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Existing sessions: {existingSessionNumbers.join(', ')}
                    </p>
                  )}
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status *</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="planned">Planned</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="planned_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Planned Date</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="date"
                      value={field.value ? formatDate(field.value) : ''}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Duration (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min="1"
                      placeholder="e.g., 60"
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Session notes..."
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading || availableSessionNumbers.length === 0}>
                {loading ? 'Creating...' : 'Create Session'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

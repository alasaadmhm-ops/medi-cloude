'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { staffRepository } from '@/lib/repositories'
import UserSelect from '@/components/form/userSelect'
import { Staff } from '@/types'

const linkUserSchema = yup.object({
  user_id: yup.number().required('User is required'),
})

interface StaffLinkUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  staff: Staff | null
  onSuccess: () => void
}

export default function StaffLinkUserDialog({
  open,
  onOpenChange,
  staff,
  onSuccess,
}: StaffLinkUserDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm({
    resolver: yupResolver(linkUserSchema),
    defaultValues: {
      user_id: undefined,
    },
  })

  const onSubmit = async (data: any) => {
    if (!staff) return

    setLoading(true)
    try {
      await staffRepository.linkUser(staff.id, { user_id: data.user_id })
      toast.success('User linked to staff successfully')
      onSuccess()
      onOpenChange(false)
      form.reset()
    } catch (error: any) {
      toast.error(error.message || 'Failed to link user to staff')
    } finally {
      setLoading(false)
    }
  }

  const handleUnlinkUser = async () => {
    if (!staff) return

    setLoading(true)
    try {
      await staffRepository.unlinkUser(staff.id)
      toast.success('User unlinked from staff successfully')
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast.error(error.message || 'Failed to unlink user from staff')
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

  if (!staff) return null

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {staff.user_id ? 'Manage User Link' : 'Link User to Staff'}
          </DialogTitle>
          <DialogDescription>
            {staff.user_id 
              ? `This staff member is currently linked to a user. You can unlink them or link to a different user.`
              : `Link a user account to ${staff.first_name} ${staff.last_name} to enable self-service features.`
            }
          </DialogDescription>
        </DialogHeader>

        {staff.user_id ? (
          <div className="space-y-4">
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground">Currently linked user ID: {staff.user_id}</p>
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="destructive"
                onClick={handleUnlinkUser}
                disabled={loading}
                className="flex-1"
              >
                {loading ? 'Unlinking...' : 'Unlink User'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="user_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select User</FormLabel>
                    <FormControl>
                      <UserSelect
                        value={field.value?.toString()}
                        onChange={(value) => field.onChange(parseInt(value))}
                        placeholder="Select a user to link"
                        disabled={loading}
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
                  {loading ? 'Linking...' : 'Link User'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}

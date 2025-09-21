'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { staffRepository } from '@/lib/repositories'
import { Staff } from '@/types'

type CertificateFormData = {
  title: string
  link: string
  notes?: string
}

const certificateSchema: yup.ObjectSchema<CertificateFormData> = yup.object({
  title: yup.string().required('Title is required'),
  link: yup.string().url('Must be a valid URL').required('Link is required'),
  notes: yup.string().optional(),
})

interface CertificateUploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  staff: Staff | null
  onSuccess: () => void
}

export default function CertificateUploadDialog({
  open,
  onOpenChange,
  staff,
  onSuccess,
}: CertificateUploadDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<CertificateFormData>({
    resolver: yupResolver(certificateSchema),
    defaultValues: {
      title: '',
      link: '',
      notes: undefined,
    },
  })

  const onSubmit = async (data: CertificateFormData) => {
    if (!staff) return

    setLoading(true)
    try {
      await staffRepository.uploadCertificate(staff.id, data)
      toast.success('Certificate uploaded successfully')
      onSuccess()
      onOpenChange(false)
      form.reset()
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload certificate')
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
          <DialogTitle>Upload Certificate</DialogTitle>
          <DialogDescription>
            Upload a certificate for {staff.first_name} {staff.last_name}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Certificate Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., ACLS Certification"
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
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Certificate Link</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/certificate.pdf"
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
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Additional notes about the certificate"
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
                {loading ? 'Uploading...' : 'Upload Certificate'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

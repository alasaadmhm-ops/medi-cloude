'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { inventoryItemsRepository } from '@/lib/repositories'
import { InventoryItem } from '@/types'

interface DuplicateItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: InventoryItem | null
  onSuccess: () => void
}

const schema = yup.object({
  name: yup.string().required('Name is required'),
  code: yup.string().required('Code is required'),
})

type FormData = yup.InferType<typeof schema>

export function DuplicateItemDialog({ open, onOpenChange, item, onSuccess }: DuplicateItemDialogProps) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: item ? `${item.name} (Copy)` : '',
      code: item ? `${item.code}-COPY` : '',
    },
  })

  const onSubmit = async (data: FormData) => {
    if (!item) return

    try {
      setLoading(true)
      await inventoryItemsRepository.duplicateItem(item.id, data)
      toast.success('Item duplicated successfully')
      reset()
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to duplicate item')
      console.error('Error duplicating item:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      reset()
    }
    onOpenChange(open)
  }

  if (!item) return null

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Duplicate Item</DialogTitle>
          <DialogDescription>
            Create a copy of "{item.name}" with new name and code.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="Enter new item name"
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">Code *</Label>
            <Input
              id="code"
              {...register('code')}
              placeholder="Enter new item code"
            />
            {errors.code && <p className="text-sm text-red-500">{errors.code.message}</p>}
          </div>

          <div className="bg-muted p-3 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Original Item Details:</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>Name: {item.name}</div>
              <div>Code: {item.code}</div>
              <div>Type: {item.type === 'medical' ? 'Medical' : 'Non-Medical'}</div>
              <div>Category: {item.category?.name || 'N/A'}</div>
              <div>Unit: {item.unit?.name || 'N/A'}</div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Duplicating...' : 'Duplicate Item'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

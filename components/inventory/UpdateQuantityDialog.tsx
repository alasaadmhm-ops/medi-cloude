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
import { Textarea } from '@/components/ui/textarea'
import { inventoryItemsRepository } from '@/lib/repositories'
import { InventoryItem } from '@/types'

interface UpdateQuantityDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: InventoryItem | null
  onSuccess: () => void
}

const schema = yup.object({
  quantity: yup.number().required('Quantity is required'),
  reason: yup.string().required('Reason is required'),
})

type FormData = yup.InferType<typeof schema>

export function UpdateQuantityDialog({ open, onOpenChange, item, onSuccess }: UpdateQuantityDialogProps) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      quantity: item?.current_quantity || 0,
      reason: '',
    },
  })

  const onSubmit = async (data: FormData) => {
    if (!item) return

    try {
      setLoading(true)
      await inventoryItemsRepository.updateInventoryQuantity(item.id, data)
      toast.success('Inventory quantity updated successfully')
      reset()
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to update inventory quantity')
      console.error('Error updating quantity:', error)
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
          <DialogTitle>Update Inventory Quantity</DialogTitle>
          <DialogDescription>
            Update the current stock quantity for "{item.name}".
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="bg-muted p-3 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Item Details:</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>Name: {item.name}</div>
              <div>Code: {item.code}</div>
              <div>Current Stock: {item.current_quantity || 0} {item.unit?.symbol || ''}</div>
              <div>Stock Limit: {item.limit} {item.unit?.symbol || ''}</div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">New Quantity *</Label>
            <Input
              id="quantity"
              type="number"
              min="0"
              {...register('quantity', { valueAsNumber: true })}
              placeholder="Enter new quantity"
            />
            {errors.quantity && <p className="text-sm text-red-500">{errors.quantity.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Update *</Label>
            <Textarea
              id="reason"
              {...register('reason')}
              placeholder="Enter reason for quantity update (e.g., Stock adjustment, Received shipment, etc.)"
              rows={3}
            />
            {errors.reason && <p className="text-sm text-red-500">{errors.reason.message}</p>}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Quantity'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

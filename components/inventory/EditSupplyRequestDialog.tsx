'use client'

import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { supplyRequestsRepository } from '@/lib/repositories'
import { SupplyRequest, InventoryItem } from '@/types'

interface EditSupplyRequestDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  request: SupplyRequest | null
  items: InventoryItem[]
  onSuccess: () => void
}

const schema = yup.object({
  item_id: yup.number().required('Item is required'),
  quantity: yup.number().min(1, 'Quantity must be at least 1').required('Quantity is required'),
  notes: yup.string().optional(),
})

type FormData = yup.InferType<typeof schema>

export function EditSupplyRequestDialog({ open, onOpenChange, request, items, onSuccess }: EditSupplyRequestDialogProps) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema as any),
  })

  useEffect(() => {
    if (request) {
      reset({
        item_id: request.item_id,
        quantity: request.quantity,
        notes: request.notes || '',
      })
    }
  }, [request, reset])

  const onSubmit = async (data: FormData) => {
    if (!request) return

    try {
      setLoading(true)
      await supplyRequestsRepository.updateSupplyRequest(request.id, data)
      toast.success('Supply request updated successfully')
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to update supply request')
      console.error('Error updating supply request:', error)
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

  if (!request) return null

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Supply Request</DialogTitle>
          <DialogDescription>
            Update supply request details for "{request.item?.name || 'Unknown Item'}".
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="item_id">Item *</Label>
              <Select
                value={watch('item_id')?.toString()}
                onValueChange={(value) => setValue('item_id', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.id} value={item.id.toString()}>
                      {item.name} ({item.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.item_id && <p className="text-sm text-red-500">{errors.item_id.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                {...register('quantity', { valueAsNumber: true })}
                placeholder="Enter quantity"
              />
              {errors.quantity && <p className="text-sm text-red-500">{errors.quantity.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Enter additional notes for this supply request"
              rows={3}
            />
            {errors.notes && <p className="text-sm text-red-500">{errors.notes.message}</p>}
          </div>

          <div className="bg-muted p-3 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Current Request Details:</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>Status: {request.status.charAt(0).toUpperCase() + request.status.slice(1)}</div>
              <div>Type: {request.type === 'manual' ? 'Manual' : 'Automatic'}</div>
              <div>Created: {new Date(request.created_at).toLocaleDateString()}</div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Request'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

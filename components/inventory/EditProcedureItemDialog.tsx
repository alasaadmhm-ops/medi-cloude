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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { procedureItemsRepository } from '@/lib/repositories'
import { ProcedureItem, InventoryItem } from '@/types'

interface EditProcedureItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  procedureItem: ProcedureItem | null
  items: InventoryItem[]
  onSuccess: () => void
}

const schema = yup.object({
  procedure_id: yup.number().min(1, 'Procedure ID must be at least 1').required('Procedure ID is required'),
  item_id: yup.number().required('Item is required'),
  quantity: yup.number().min(1, 'Quantity must be at least 1').required('Quantity is required'),
})

type FormData = yup.InferType<typeof schema>

export function EditProcedureItemDialog({ open, onOpenChange, procedureItem, items, onSuccess }: EditProcedureItemDialogProps) {
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  })

  useEffect(() => {
    if (procedureItem) {
      reset({
        procedure_id: procedureItem.procedure_id,
        item_id: procedureItem.item_id,
        quantity: procedureItem.quantity,
      })
    }
  }, [procedureItem, reset])

  const onSubmit = async (data: FormData) => {
    if (!procedureItem) return

    try {
      setLoading(true)
      await procedureItemsRepository.updateProcedureItem(procedureItem.id, data)
      toast.success('Procedure item link updated successfully')
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to update procedure item link')
      console.error('Error updating procedure item:', error)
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

  if (!procedureItem) return null

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Procedure Item Link</DialogTitle>
          <DialogDescription>
            Update the link between "{procedureItem.item?.name || 'Unknown Item'}" and procedure #{procedureItem.procedure_id}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="procedure_id">Procedure ID *</Label>
            <Input
              id="procedure_id"
              type="number"
              min="1"
              {...register('procedure_id', { valueAsNumber: true })}
              placeholder="Enter procedure ID"
            />
            {errors.procedure_id && <p className="text-sm text-red-500">{errors.procedure_id.message}</p>}
          </div>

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
                    {item.name} ({item.code}) - {item.type === 'medical' ? 'Medical' : 'Non-Medical'}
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

          <div className="bg-muted p-3 rounded-lg">
            <h4 className="font-medium text-sm mb-2">Current Link Details:</h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <div>Item: {procedureItem.item?.name || 'Unknown Item'}</div>
              <div>Code: {procedureItem.item?.code || 'N/A'}</div>
              <div>Type: {procedureItem.item?.type === 'medical' ? 'Medical' : 'Non-Medical'}</div>
              <div>Created: {new Date(procedureItem.created_at).toLocaleDateString()}</div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Link'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { procedureItemsRepository } from '@/lib/repositories'
import { InventoryItem } from '@/types'
import ProcedureSelect from '../form/procedureSelect'

interface CreateProcedureItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  items: InventoryItem[]
}

const schema = yup.object({
  procedure_id: yup.string().required('Procedure is required'),
  item_id: yup.number().required('Item is required'),
  quantity: yup.number().min(1, 'Quantity must be at least 1').required('Quantity is required'),
})

type FormData = yup.InferType<typeof schema>

export function CreateProcedureItemDialog({ open, onOpenChange, onSuccess, items }: CreateProcedureItemDialogProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      procedure_id: '',
      item_id: undefined,
      quantity: 1,
    },
  })

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true)
      const submitData = {
        ...data,
        procedure_id: parseInt(data.procedure_id)
      }
      await procedureItemsRepository.createProcedureItem(submitData)
      toast.success('Procedure item link created successfully')
      form.reset()
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to create procedure item link')
      console.error('Error creating procedure item:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset()
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link Item to Procedure</DialogTitle>
          <DialogDescription>
            Link an inventory item to a medical procedure with specified quantity.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="procedure_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Procedure *
                  </FormLabel>
                  <FormControl>
                    <ProcedureSelect
                      value={field.value}
                      onChange={(selectedProcedure) => {
                        if (selectedProcedure && !Array.isArray(selectedProcedure)) {
                          field.onChange(selectedProcedure.id?.toString() || '')
                        } else {
                          field.onChange('')
                        }
                      }}
                      placeholder="Select procedure"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="item_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Item *
                  </FormLabel>
                  <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString() || ''}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select item" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {items.map((item) => (
                        <SelectItem key={item.id} value={item.id.toString()}>
                          {item.name} ({item.code}) - {item.type === 'medical' ? 'Medical' : 'Non-Medical'}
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
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Quantity *
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="1"
                      placeholder="Enter quantity"
                      {...field}
                      onChange={e => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Link Item'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

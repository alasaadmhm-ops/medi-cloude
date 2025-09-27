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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { inventoryItemsRepository } from '@/lib/repositories'
import { Unit, ItemCategory } from '@/types'

interface CreateItemDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  units: Unit[]
  categories: ItemCategory[]
}

const schema = yup.object({
  type: yup.string().oneOf(['medical', 'non_medical']).required('Type is required'),
  name: yup.string().required('Name is required'),
  code: yup.string().required('Code is required'),
  items_category_id: yup.number().required('Category is required'),
  unit_id: yup.number().required('Unit is required'),
  limit: yup.number().min(0, 'Limit must be positive').required('Limit is required'),
  company_name: yup.string().optional(),
  license_number: yup.string().optional(),
  license_date: yup.string().optional(),
  license_url: yup.string().url('Invalid URL').optional(),
  description: yup.string().optional(),
  is_active: yup.boolean().default(true),
})

type FormData = yup.InferType<typeof schema>

export function CreateItemDialog({ open, onOpenChange, onSuccess, units, categories }: CreateItemDialogProps) {
  const [loading, setLoading] = useState(false)
  const [itemType, setItemType] = useState<'medical' | 'non_medical'>('medical')

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: yupResolver(schema as any),
    defaultValues: {
      type: 'medical',
      is_active: true,
    },
  })

  const isMedical = watch('type') === 'medical'

  const onSubmit = async (data: FormData) => {
    try {
      setLoading(true)
      await inventoryItemsRepository.createItem(data)
      toast.success('Item created successfully')
      reset()
      onSuccess()
    } catch (error: any) {
      toast.error('Failed to create item')
      console.error('Error creating item:', error)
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

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Inventory Item</DialogTitle>
          <DialogDescription>
            Add a new medical or non-medical item to your inventory.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Type *</Label>
              <Select
                value={watch('type')}
                onValueChange={(value: 'medical' | 'non_medical') => {
                  setValue('type', value)
                  setItemType(value)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="medical">Medical</SelectItem>
                  <SelectItem value="non_medical">Non-Medical</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && <p className="text-sm text-red-500">{errors.type.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="code">Code *</Label>
              <Input
                id="code"
                {...register('code')}
                placeholder="Enter item code"
              />
              {errors.code && <p className="text-sm text-red-500">{errors.code.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register('name')}
              placeholder="Enter item name"
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select
                value={watch('items_category_id')?.toString()}
                onValueChange={(value) => setValue('items_category_id', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.items_category_id && <p className="text-sm text-red-500">{errors.items_category_id.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit *</Label>
              <Select
                value={watch('unit_id')?.toString()}
                onValueChange={(value) => setValue('unit_id', parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  {units.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id.toString()}>
                      {unit.name} ({unit.symbol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.unit_id && <p className="text-sm text-red-500">{errors.unit_id.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="limit">Stock Limit *</Label>
            <Input
              id="limit"
              type="number"
              min="0"
              {...register('limit', { valueAsNumber: true })}
              placeholder="Enter stock limit"
            />
            {errors.limit && <p className="text-sm text-red-500">{errors.limit.message}</p>}
          </div>

          {isMedical && (
            <>
              <div className="space-y-2">
                <Label htmlFor="company_name">Company Name</Label>
                <Input
                  id="company_name"
                  {...register('company_name')}
                  placeholder="Enter company name"
                />
                {errors.company_name && <p className="text-sm text-red-500">{errors.company_name.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="license_number">License Number</Label>
                  <Input
                    id="license_number"
                    {...register('license_number')}
                    placeholder="Enter license number"
                  />
                  {errors.license_number && <p className="text-sm text-red-500">{errors.license_number.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="license_date">License Date</Label>
                  <Input
                    id="license_date"
                    type="date"
                    {...register('license_date')}
                  />
                  {errors.license_date && <p className="text-sm text-red-500">{errors.license_date.message}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="license_url">License URL</Label>
                <Input
                  id="license_url"
                  {...register('license_url')}
                  placeholder="Enter license URL"
                />
                {errors.license_url && <p className="text-sm text-red-500">{errors.license_url.message}</p>}
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Enter item description"
              rows={3}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description.message}</p>}
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is_active"
              checked={watch('is_active')}
              onCheckedChange={(checked) => setValue('is_active', checked)}
            />
            <Label htmlFor="is_active">Active</Label>
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Item'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

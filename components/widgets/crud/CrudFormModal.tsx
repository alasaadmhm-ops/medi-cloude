'use client'

import React, { useCallback, useEffect, useMemo, useState, memo } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { AnyObject, Maybe, ObjectSchema } from 'yup'
import { useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Form } from '@/components/ui/form'
import { CrudFormField, CrudFieldProps, FieldType } from './CrudFormFields'
import { Entity } from '@/types'
import { CrudRepository } from '@/lib/repositories/crud.repository'
import useCrudForm from './use-crud-create-form'
import { Loader2 } from 'lucide-react'

interface CrudFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  repository: CrudRepository
  schema: ObjectSchema<Maybe<AnyObject>>
  fieldConfigs: CrudFieldProps[]
  editItem?: Entity<any>
  onSuccess?: (apiRes: any) => void
  mapItemData?: (item: Entity<any>) => Entity<any>
}

function CrudFormModal({
  open,
  onOpenChange,
  repository,
  schema,
  fieldConfigs,
  editItem,
  onSuccess,
  mapItemData
}: CrudFormModalProps) {
  const t = useTranslations()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fields = useMemo(() =>
    fieldConfigs.reduce((acc, config) => {
      acc[config.name] = config.type
      return acc
    }, {} as Record<string, FieldType>)
    , [fieldConfigs])

  const handleSuccess = useCallback((apiRes: any) => {
    onOpenChange(false)
    onSuccess?.(apiRes)
  }, [onOpenChange, onSuccess])

  const {
    loading,
    errors,
    getInitialValues,
    createItem,
    updateItem,
  } = useCrudForm({
    repository,
    schema,
    fields,
    onSuccess: handleSuccess
  })

  const preparedEditItem = useMemo(() => (mapItemData && editItem) ? mapItemData?.(editItem) : editItem, [editItem, mapItemData])

  const form = useForm({
    resolver: yupResolver(schema as any),
    defaultValues: getInitialValues(preparedEditItem),
  })

  useEffect(() => {
    if (open) {
      form.reset(getInitialValues(preparedEditItem))
    }
  }, [open, preparedEditItem, getInitialValues])

  const onSubmit = async (data: Record<string, any>) => {
    setIsSubmitting(true)
    try {
      const success = editItem
        ? await updateItem(editItem.id, data)
        : await createItem(data)

      if (success) {
        form.reset()
      }
    } catch (e) {
      console.log(e)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting && !loading) {
      form.reset()
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {preparedEditItem ? t('crud.edit_item') || 'Edit Item' : t('crud.create_item') || 'Create Item'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4">
              {fieldConfigs.map((fieldConfig) => (
                <CrudFormField
                  key={fieldConfig.name}
                  {...fieldConfig}
                  control={form.control}
                  serverError={errors[fieldConfig.name]}
                />
              ))}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting || loading}
              >
                {t('common.cancel') || 'Cancel'}
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || loading}
              >
                {(isSubmitting || loading) ? (
                  <>
                    <Loader2 className="w-4 h-4 ms-2 animate-spin" />
                    {t('common.saving') || 'Saving...'}
                  </>
                ) : (
                  preparedEditItem ? (t('common.update') || 'Update') : (t('common.create') || 'Create')
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// Memoize the component to prevent unnecessary re-renders
export default memo(CrudFormModal)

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

interface CrudFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  repository: CrudRepository
  schema: ObjectSchema<Maybe<AnyObject>>
  fieldConfigs: CrudFieldProps[]
  editItem?: Entity<any>
  onSuccess?: (apiRes: any) => void
}

function CrudFormModal({
  open,
  onOpenChange,
  repository,
  schema,
  fieldConfigs,
  editItem,
  onSuccess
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

  const form = useForm({
    resolver: yupResolver(schema as any),
    defaultValues: getInitialValues(editItem),
  })

  useEffect(() => {
    if (open) {
      form.reset(getInitialValues(editItem))
    }
  }, [open, editItem, getInitialValues])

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
            {editItem ? t('crud.edit_item') || 'Edit Item' : t('crud.create_item') || 'Create Item'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4">
              {fieldConfigs.map((fieldConfig) => (
                <div>
                  <CrudFormField
                    key={fieldConfig.name}
                    {...fieldConfig}
                    control={form.control}
                    serverError={errors[fieldConfig.name]}
                  />
                </div>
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
                    <span className="mr-2">⏳</span>
                    {t('common.saving') || 'Saving...'}
                  </>
                ) : (
                  editItem ? (t('common.update') || 'Update') : (t('common.create') || 'Create')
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

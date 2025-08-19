'use client'

import React, { memo } from 'react'
import { useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { CrudViewFields } from './CrudViewFields'
import { CrudFieldProps } from './CrudFormFields'
import { Entity } from '@/types'

interface CrudViewModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  fieldConfigs: CrudFieldProps[]
  viewItem?: Entity<any>
  title?: string
}

function CrudViewModal({
  open,
  onOpenChange,
  fieldConfigs,
  viewItem,
  title
}: CrudViewModalProps) {
  const t = useTranslations()

  const handleClose = () => {
    onOpenChange(false)
  }

  if (!viewItem) return null

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>
            {title ? `${title} - Details` : t('crud.view_item') || 'View Details'}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          <CrudViewFields 
            fieldConfigs={fieldConfigs}
            data={viewItem}
          />
        </ScrollArea>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
          >
            {t('common.close') || 'Close'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Memoize the component to prevent unnecessary re-renders
export default memo(CrudViewModal)

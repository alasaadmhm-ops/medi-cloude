'use client'

import React, { useMemo, useState, useCallback, memo } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { AnyObject, Maybe, type ObjectSchema } from 'yup'
import { CrudRepository } from '@/lib/repositories/crud.repository'
import { Button } from '@/components/ui/button'
import { Entity } from '@/types'
import useCrudView from './use-crud-view'
import CrudDataTable from './CrudDataTable'
import CrudPagination from './CrudPagination'
import CrudFormModal from './CrudFormModal'
import CrudViewModal from './CrudViewModal'
import CrudSearchInput from './CrudSearchInput'
import DocumentUploadModal from './DocumentUploadModal'
import PatientDocumentsDialog from '../PatientDocumentsDialog'
import { CrudFieldProps, FieldType } from './CrudFormFields'
import useTraceUpdate from '@/hooks/useTraceUpdate'

interface CRUDProps {
  resourceEndpoint: string
  schema: ObjectSchema<Maybe<AnyObject>>
  fieldConfigs: CrudFieldProps[]
  tableColumns?: ColumnDef<any, any>[]
  title?: string
  createButtonText?: string
  hasPagination?: boolean
  hasSearch?: boolean
  searchPlaceholder?: string
  hasDocumentUpload?: boolean
  hasViewDocuments?: boolean
  useRepo?: () => CrudRepository
  disableDelete?: boolean
  disableCreate?: boolean
  disableUpdate?: boolean
  disableUpload?: boolean
}

function CRUD({
  resourceEndpoint,
  schema,
  fieldConfigs,
  tableColumns,
  title,
  createButtonText,
  hasPagination = true,
  hasSearch = false,
  searchPlaceholder,
  hasDocumentUpload = false,
  hasViewDocuments = false,
  useRepo,
  disableDelete,
  disableCreate,
  disableUpdate,
  disableUpload,
}: CRUDProps) {
  const t = useTranslations()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Entity<any> | undefined>()
  const [viewingItem, setViewingItem] = useState<Entity<any> | undefined>()
  const [uploadingDocumentForItem, setUploadingDocumentForItem] = useState<Entity<any> | undefined>()
  const [viewingDocumentsForItem, setViewingDocumentsForItem] = useState<Entity<any> | undefined>()

  const repository = useMemo(() => {
    if (useRepo) return useRepo()
    return new CrudRepository(resourceEndpoint);
  }, [resourceEndpoint, useRepo])
  
  const {
    data,
    loading,
    searchQuery,
    paginationState,
    goToPage,
    deleteItem,
    refreshData,
    performSearch,
    clearSearch,
  } = useCrudView({ repository, hasPagination, hasSearch })

  const defaultColumns: ColumnDef<any, any>[] = useMemo(() => {
    if (tableColumns) return tableColumns

    return fieldConfigs
      .filter(field => 
        field.type !== 'patient-select' && 
        field.type !== 'boolean' &&
        field.type !== 'insurance-records' &&
        field.type !== 'surgeries' &&
        field.type !== 'medicines' &&
        field.type !== 'sensitivities' &&
        field.type !== 'diseases'
      )
      .map((field) => ({
        accessorKey: field.name,
        header: field.label,
        cell: ({ getValue }) => {
          const value = getValue()
          if ((field.type === 'date' || field.type === 'birthdate') && value) {
            return new Date(value).toLocaleDateString()
          }
          if (field.type === 'gender-select') {
            return value === true ? 'Male' : value === false ? 'Female' : '-'
          }
          return value?.toString() || '-'
        },
      }))
  }, [fieldConfigs, tableColumns])

  const handleView = useCallback((item: Entity<any>) => {
    setViewingItem(item)
  }, [])

  const handleEdit = useCallback((item: Entity<any>) => {
    setEditingItem(item)
  }, [])

  const handleDelete = useCallback(async (id: number) => {
    await deleteItem(id)
  }, [deleteItem])

  const handleUploadDocument = useCallback((item: Entity<any>) => {
    setUploadingDocumentForItem(item)
  }, [])

  const handleViewDocuments = useCallback((item: Entity<any>) => {
    setViewingDocumentsForItem(item)
  }, [])

  const handleFormSuccess = useCallback(() => {
    refreshData()
    setEditingItem(undefined)
  }, [refreshData])

  const handleSearch = useCallback((query: string) => {
    performSearch(query)
  }, [performSearch])

  const handleClearSearch = useCallback(() => {
    clearSearch()
  }, [clearSearch])

  const handleCreateModalOpen = useCallback(() => {
    setIsCreateModalOpen(true)
  }, [])

  const handleCreateModalClose = useCallback((open: boolean) => {
    setIsCreateModalOpen(open)
  }, [])

  const handleEditModalClose = useCallback((open: boolean) => {
    if (!open) setEditingItem(undefined)
  }, [])

  const handleViewModalClose = useCallback((open: boolean) => {
    if (!open) setViewingItem(undefined)
  }, [])

  const handleDocumentUploadModalClose = useCallback((open: boolean) => {
    if (!open) setUploadingDocumentForItem(undefined)
  }, [])

  const handleDocumentUploadSuccess = useCallback(() => {
    refreshData()
    setUploadingDocumentForItem(undefined)
  }, [refreshData])

  const handleDocumentViewModalClose = useCallback(() => {
    setViewingDocumentsForItem(undefined)
  }, [])

  const displayTitle = useMemo(() => title || t('crud.title') || 'Data Management', [title, t])
  const displayCreateButtonText = useMemo(() => createButtonText || t('crud.create_new') || 'Create New', [createButtonText, t])

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{displayTitle}</h1>
          <p className="text-muted-foreground">
            {t('crud.description') || 'Manage your data with create, read, update, and delete operations'}
          </p>
        </div>
        {!disableCreate && (
          <Button onClick={handleCreateModalOpen}>
            <Plus className="mr-2 h-4 w-4" />
            {displayCreateButtonText}
          </Button>
        )}
      </div>

      {/* Search */}
      {hasSearch && (
        <div className="flex justify-between items-center">
          <CrudSearchInput
            value={searchQuery}
            onSearch={handleSearch}
            onClear={handleClearSearch}
            placeholder={searchPlaceholder}
            className="max-w-sm"
          />
          {searchQuery && (
            <div className="text-sm text-muted-foreground">
              {data.length} result{data.length !== 1 ? 's' : ''} for "{searchQuery}"
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <CrudDataTable
        columns={defaultColumns}
        data={data}
        loading={loading}
        onView={handleView}
        onEdit={!disableUpdate ? handleEdit : undefined}
        onDelete={!disableDelete ? handleDelete : undefined}
        onUploadDocument={!disableUpload && hasDocumentUpload ? handleUploadDocument : undefined}
        onViewDocuments={hasViewDocuments ? handleViewDocuments : undefined}
      />

      {/* Pagination */}
      {hasPagination && (
        <CrudPagination
          paginationState={paginationState}
          onPageChange={goToPage}
          loading={loading}
        />
      )}

      {/* Create Modal */}
      <CrudFormModal
        open={isCreateModalOpen}
        onOpenChange={handleCreateModalClose}
        repository={repository}
        schema={schema}
        fieldConfigs={fieldConfigs}
        onSuccess={handleFormSuccess}
      />

      {/* View Modal */}
      <CrudViewModal
        open={!!viewingItem}
        onOpenChange={handleViewModalClose}
        fieldConfigs={fieldConfigs}
        viewItem={viewingItem}
        title={displayTitle}
      />

      {/* Edit Modal */}
      <CrudFormModal
        open={!!editingItem}
        onOpenChange={handleEditModalClose}
        repository={repository}
        schema={schema}
        fieldConfigs={fieldConfigs}
        editItem={editingItem}
        onSuccess={handleFormSuccess}
      />

      {/* Document Upload Modal */}
      {hasDocumentUpload && uploadingDocumentForItem && (
        <DocumentUploadModal
          open={!!uploadingDocumentForItem}
          onOpenChange={handleDocumentUploadModalClose}
          patientId={uploadingDocumentForItem.id}
          patientName={`${uploadingDocumentForItem.first_name} ${uploadingDocumentForItem.last_name}`}
          onSuccess={handleDocumentUploadSuccess}
        />
      )}

      {/* View Documents Modal */}
      {hasViewDocuments && viewingDocumentsForItem && (
        <PatientDocumentsDialog
          open={!!viewingDocumentsForItem}
          onOpenChange={handleDocumentViewModalClose}
          patient={viewingDocumentsForItem}
        />
      )}
    </div>
  )
}

// Memoize the CRUD component to prevent unnecessary re-renders
const MemoizedCRUD = memo(CRUD)

export default MemoizedCRUD
export type { CrudFieldProps, FieldType }

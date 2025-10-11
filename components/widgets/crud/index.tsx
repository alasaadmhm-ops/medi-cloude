'use client'

import React, { useMemo, useState, useCallback, memo, forwardRef, useImperativeHandle } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { AnyObject, Maybe, type ObjectSchema } from 'yup'
import { CrudRepository } from '@/lib/repositories/crud.repository'
import { Button } from '@/components/ui/button'
import { Entity, UserPermission } from '@/types'
import useCrudView from './use-crud-view'
import CrudDataTable from './CrudDataTable'
import CrudPagination from './CrudPagination'
import CrudFormModal from './CrudFormModal'
import CrudViewModal from './CrudViewModal'
import CrudSearchInput from './CrudSearchInput'
import DocumentUploadModal from './DocumentUploadModal'
import PatientDocumentsDialog from '../PatientDocumentsDialog'
import { CrudFieldProps, FieldType } from './CrudFormFields'
import { useRolePermissions } from '@/hooks/use-role-permissions'

export interface CRUDRef {
  refresh: () => void
}

interface CRUDProps {
  resourceEndpoint: string
  schema: ObjectSchema<Maybe<AnyObject>>
  fieldConfigs: CrudFieldProps[]
  viewFieldConfigs?: CrudFieldProps[]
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
  description?: string
  onView?: (item: Entity<any>) => void
  preventDefaultOnView?: boolean
  customActions?: (item: Entity<any>) => React.ReactNode
  filters?: Record<string, string>
  filtersComponent?: React.ReactNode
  viewPermission?: UserPermission
  deletePermission?: UserPermission
  updatePermission?: UserPermission
  createPermission?: UserPermission
  onCreated?: (item: Entity<any>) => void
  mapItemData?: (item: Entity<any>) => Entity<any>
}

const CRUD = forwardRef<CRUDRef, CRUDProps>(({
  resourceEndpoint,
  schema,
  fieldConfigs,
  tableColumns,
  title,
  description = '',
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
  onView,
  viewFieldConfigs,
  preventDefaultOnView = false,
  customActions,
  filters,
  filtersComponent,
  viewPermission,
  deletePermission,
  updatePermission,
  createPermission,
  onCreated,
  mapItemData,
}, ref) => {
  const { hasPermission } = useRolePermissions()
  const t = useTranslations()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Entity<any> | undefined>()
  const [viewingItem, setViewingItem] = useState<Entity<any> | undefined>()
  const [uploadingDocumentForItem, setUploadingDocumentForItem] = useState<Entity<any> | undefined>()
  const [viewingDocumentsForItem, setViewingDocumentsForItem] = useState<Entity<any> | undefined>()

  const repository = useMemo(() => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const repo = useRepo ? useRepo() : new CrudRepository(resourceEndpoint);
    return repo;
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
  } = useCrudView({ repository, hasPagination, hasSearch, filters })

  // Expose refresh function through ref
  useImperativeHandle(ref, () => ({
    refresh: refreshData,
  }), [refreshData])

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
    if (!preventDefaultOnView) {
      setViewingItem(item)
    }
    onView?.(item)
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

  const handleFormSuccess = useCallback((apiRes: any) => {
    onCreated?.(apiRes)
    refreshData()
    setEditingItem(undefined)
  }, [refreshData, onCreated])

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
  const displayDescription = useMemo(() => description || t('crud.description') || 'Manage your data with create, read, update, and delete operations', [description, t])
  const displayCreateButtonText = useMemo(() => createButtonText || t('crud.create_new') || 'Create New', [createButtonText, t])

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{displayTitle}</h1>
          <p className="text-muted-foreground">
            {displayDescription}
          </p>
        </div>
        {!disableCreate && hasPermission(createPermission) && (
          <Button onClick={handleCreateModalOpen}>
            <Plus className="mr-2 h-4 w-4" />
            {displayCreateButtonText}
          </Button>
        )}
      </div>

      {/* Search and Filters */}
      {(hasSearch || filtersComponent) && (
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center flex-1 w-full sm:w-auto">
            {hasSearch && (
              <CrudSearchInput
                value={searchQuery}
                onSearch={handleSearch}
                onClear={handleClearSearch}
                placeholder={searchPlaceholder}
                className="w-full sm:max-w-sm"
              />
            )}
            {filtersComponent && (
              <div className="flex gap-2 items-center flex-wrap w-full sm:w-auto">
                {filtersComponent}
              </div>
            )}
          </div>
          {searchQuery && (
            <div className="text-sm text-muted-foreground whitespace-nowrap">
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
        customActions={customActions}
        canView={hasPermission(viewPermission)}
        canDelete={hasPermission(deletePermission)}
        canUpdate={hasPermission(updatePermission)}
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
        mapItemData={mapItemData}
      />

      {/* View Modal */}
      <CrudViewModal
        open={!!viewingItem}
        onOpenChange={handleViewModalClose}
        fieldConfigs={viewFieldConfigs || fieldConfigs}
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
        mapItemData={mapItemData}
      />

      {/* Document Upload Modal */}
      {hasDocumentUpload && uploadingDocumentForItem && (
        <DocumentUploadModal
          open={!!uploadingDocumentForItem}
          onOpenChange={handleDocumentUploadModalClose}
          patientId={uploadingDocumentForItem.id}
          patientName={`${uploadingDocumentForItem.first_name} ${uploadingDocumentForItem.last_name || ''}`}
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
})

CRUD.displayName = 'BaseCRUD'

// Memoize the CRUD component to prevent unnecessary re-renders
const MemoizedCRUD = memo(CRUD)
MemoizedCRUD.displayName = 'CRUD'

export default MemoizedCRUD
export type { CrudFieldProps, FieldType }

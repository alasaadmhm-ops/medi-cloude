'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { X, FileText } from 'lucide-react'
import { labOrdersRepository } from '@/lib/repositories'
import FileSelect from '@/components/ui/file-select'

interface AddDocumentsToOrderProps {
  open: boolean
  onClose: () => void
  orderId: number
  orderNumber: string
  onDocumentsAdded?: () => void
}

interface DocumentFile {
  file: File
  notes: string
  id: string
}

export default function AddDocumentsToOrder({
  open,
  onClose,
  orderId,
  orderNumber,
  onDocumentsAdded
}: AddDocumentsToOrderProps) {
  const [documents, setDocuments] = useState<DocumentFile[]>([])
  const [loading, setLoading] = useState(false)

  const handleFileSelect = (files: FileList | null) => {
    if (files) {
      const newDocuments: DocumentFile[] = Array.from(files).map(file => ({
        file,
        notes: '',
        id: Math.random().toString(36).substr(2, 9)
      }))
      setDocuments(prev => [...prev, ...newDocuments])
    }
  }

  const handleRemoveDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id))
  }

  const handleNotesChange = (id: string, notes: string) => {
    setDocuments(prev => prev.map(doc =>
      doc.id === id ? { ...doc, notes } : doc
    ))
  }

  const handleSubmit = async () => {
    if (documents.length === 0) return

    setLoading(true)
    try {
      for (const document of documents) {
        const formData = new FormData()
        formData.append('file', document.file)
        formData.append('notes', document.notes)

        await labOrdersRepository.uploadDocument(orderId, formData)
      }

      setDocuments([])
      onDocumentsAdded?.()
      onClose()
    } catch (error) {
      console.error('Error uploading documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Add Documents to Order</DialogTitle>
          <DialogDescription>
            Upload documents for lab order #{orderNumber}. You can add multiple files at once.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 min-h-0 overflow-y-auto">
          {/* File Upload Area */}
          <FileSelect
            onFileSelect={handleFileSelect}
            supportedTypes=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
          />

          {/* Selected Files List */}
          {documents.length > 0 && (
            <div >
              <h4 className="text-sm font-medium mb-1">Selected Files ({documents.length})</h4>
              <div className="space-y-3">
                {documents.map((document) => (
                  <div key={document.id} className="border rounded-lg p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 grow-0 min-w-0">
                        <FileText className="h-4 w-4 text-gray-500 shrink-0 grow-0" />
                        <span className="text-sm font-medium flex-1 truncate">{document.file.name}</span>
                        <span className="text-xs text-gray-500 shrink-0">
                          ({formatFileSize(document.file.size)})
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={loading}
                        onClick={() => handleRemoveDocument(document.id)}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div>
                      <Label htmlFor={`notes-${document.id}`} className="text-xs">
                        Notes (optional)
                      </Label>
                      <Textarea
                        id={`notes-${document.id}`}
                        value={document.notes}
                        disabled={loading}
                        onChange={(e) => handleNotesChange(document.id, e.target.value)}
                        placeholder="Add notes for this document..."
                        className="mt-1"
                        rows={2}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={documents.length === 0 || loading}
          >
            {loading ? 'Uploading...' : `Upload ${documents.length} Document${documents.length !== 1 ? 's' : ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

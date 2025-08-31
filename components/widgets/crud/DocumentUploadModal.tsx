'use client'

import { useState } from 'react'
import { Upload, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import DocumentTypeSelect from '@/components/form/documentTypeSelect'
import { toast } from 'sonner'
import { patientsRepository } from '@/lib/repositories/patients.repository'

interface DocumentUploadModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  patientId: number
  patientName?: string
  onSuccess?: () => void
}

export default function DocumentUploadModal({
  open,
  onOpenChange,
  patientId,
  patientName,
  onSuccess,
}: DocumentUploadModalProps) {
  const t = useTranslations()
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [documentName, setDocumentName] = useState('')
  const [documentTypeId, setDocumentTypeId] = useState<string>('')

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      if (!documentName) {
        // Set default name based on file name without extension
        const nameWithoutExtension = selectedFile.name.replace(/\.[^/.]+$/, '')
        setDocumentName(nameWithoutExtension)
      }
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    
    if (!file) {
      toast.error('Please select a file')
      return
    }

    if (!documentName.trim()) {
      toast.error('Please enter a document name')
      return
    }

    if (!documentTypeId) {
      toast.error('Please select a document type')
      return
    }

    setLoading(true)

    try {
      await patientsRepository.uploadDocument(patientId, file, documentName, documentTypeId);
      toast.success('Document uploaded successfully');
      handleClose();
      onSuccess?.();
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Failed to upload document');
    } finally {
      setLoading(false);
    }
  }

  const handleClose = () => {
    setFile(null)
    setDocumentName('')
    setDocumentTypeId('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Document
            {patientName && (
              <span className="text-sm font-normal text-muted-foreground">
                for {patientName}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="file">File</Label>
            <Input
              id="file"
              type="file"
              onChange={handleFileChange}
              required
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              disabled={loading}
            />
            {file && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{file.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0"
                  onClick={() => setFile(null)}
                  disabled={loading}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>

          {/* Document Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Document Name</Label>
            <Input
              id="name"
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              placeholder="Enter document name"
              required
              disabled={loading}
            />
          </div>

          {/* Document Type */}
          <div className="space-y-2">
            <Label htmlFor="documentType">Document Type</Label>
            <DocumentTypeSelect
              value={documentTypeId}
              onChange={(value) => setDocumentTypeId(value ?? '')}
              placeholder="Select document type"
              disabled={loading}
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

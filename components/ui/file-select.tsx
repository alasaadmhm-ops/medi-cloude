'use client'

import React, { useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Upload } from 'lucide-react'

interface FileSelectProps {
  onFileSelect: (files: FileList | null) => void
  supportedTypes?: string
  multiple?: boolean
  className?: string
  id?: string
}

export default function FileSelect({
  onFileSelect,
  supportedTypes = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt",
  multiple = true,
  className = "",
  id = "file-upload"
}: FileSelectProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFileSelect(event.target.files)
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault()
    setIsDragOver(false)
    onFileSelect(event.dataTransfer.files)
  }

  return (
    <div 
      className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
        isDragOver 
          ? 'border-blue-400 bg-blue-50' 
          : 'border-gray-300 hover:border-gray-400'
      } ${className}`}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Upload className="mx-auto h-12 w-12 text-gray-400" />
      <div className="mt-4">
        <p className="text-sm font-medium text-gray-700 cursor-pointer">
          Click to upload files or drag and drop
        </p>
        <Input
          ref={fileInputRef}
          id={id}
          type="file"
          multiple={multiple}
          onChange={handleFileChange}
          className="hidden"
          accept={supportedTypes}
        />
        <p className="text-xs text-gray-500 mt-1">
          {supportedTypes.split(',').map(ext => ext.trim().toUpperCase().replace('.', '')).join(', ')} files supported
        </p>
      </div>
    </div>
  )
}

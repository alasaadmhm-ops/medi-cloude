import { useAuthStore } from '@/providers/AuthProvider'
import DataSelect from './DataSelect'
import { useMemo } from 'react'

interface DocumentTypeSelectProps {
    value?: string
    onChange: (value: string | null) => void
    placeholder?: string
    className?: string
    onAddDocumentType?: () => void
    disabled?: boolean
    options?: { id: number; name: string }[]
    dontFetch?: boolean
}

export default function DocumentTypeSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddDocumentType,
    options,
    disabled = false,
    dontFetch = false
}: DocumentTypeSelectProps) {
    const hasRole = useAuthStore((s) => s.hasRole)
    const endpoint = useMemo(() => {
        return hasRole('doctor') ? "doctor/backoffice/document-types" : "backoffice/document-types"
    }, [hasRole])
    return (
        <DataSelect
            endpoint={endpoint}
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select document type'}
            className={className}
            onAdd={onAddDocumentType}
            addButtonText="Add"
            labelKey="name"
            valueKey="id"
            emptyText="No document types found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

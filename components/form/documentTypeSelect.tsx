
import DataSelect from './DataSelect'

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
    return (
        <DataSelect
            endpoint="backoffice/document-types"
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

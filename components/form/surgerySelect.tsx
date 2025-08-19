import DataSelect from './DataSelect'

interface SurgerySelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddSurgery?: () => void
}

export default function SurgerySelect({
    value,
    onChange,
    placeholder,
    className,
    onAddSurgery
}: SurgerySelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/surgeries"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select surgery'}
            className={className}
            onAdd={onAddSurgery}
            addButtonText="Add"
            emptyText="No surgeries found"
        />
    )
}

import DataSelect from './DataSelect'

interface LabSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddLab?: () => void
    disabled?: boolean
    options?: { id: number; name: string }[]
    dontFetch?: boolean
}

export default function LabSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddLab,
    options,
    disabled = false,
    dontFetch = false
}: LabSelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/labs"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select lab'}
            className={className}
            onAdd={onAddLab}
            addButtonText="Add"
            labelKey="name"
            valueKey="id"
            emptyText="No labs found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

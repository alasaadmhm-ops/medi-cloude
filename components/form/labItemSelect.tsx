import DataSelect from './DataSelect'

interface LabItemSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddLabItem?: () => void
    disabled?: boolean
    options?: { id: number; name: string }[]
    dontFetch?: boolean
}

export default function LabItemSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddLabItem,
    options,
    disabled = false,
    dontFetch = false
}: LabItemSelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/lab-items"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select lab item'}
            className={className}
            onAdd={onAddLabItem}
            addButtonText="Add"
            labelKey="name"
            valueKey="id"
            emptyText="No lab items found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

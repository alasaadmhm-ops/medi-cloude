import DataSelect from './DataSelect'

interface LabItemUnitSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    disabled?: boolean
    options?: { id: number; name: string }[]
    dontFetch?: boolean
}

export default function LabItemUnitSelect({
    value,
    onChange,
    placeholder,
    className,
    options,
    disabled = false,
    dontFetch = false
}: LabItemUnitSelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/units"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select unit'}
            className={className}
            labelKey="name"
            valueKey="id"
            emptyText="No categories found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

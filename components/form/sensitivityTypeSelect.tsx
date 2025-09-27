import DataSelect from './DataSelect'

interface SensitivityTypeSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddSensitivityType?: () => void
}

export default function SensitivityTypeSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddSensitivityType
}: SensitivityTypeSelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/sensitivity-types"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select sensitivity type'}
            className={className}
            onAdd={onAddSensitivityType}
            addButtonText="Add"
            emptyText="No sensitivity types found"
        />
    )
}

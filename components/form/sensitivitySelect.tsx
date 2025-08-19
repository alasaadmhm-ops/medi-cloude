import DataSelect from './DataSelect'

interface SensitivitySelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddSensitivity?: () => void
}

export default function SensitivitySelect({
    value,
    onChange,
    placeholder,
    className,
    onAddSensitivity
}: SensitivitySelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/sensitivities"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select sensitivity'}
            className={className}
            onAdd={onAddSensitivity}
            addButtonText="Add"
            emptyText="No sensitivities found"
        />
    )
}

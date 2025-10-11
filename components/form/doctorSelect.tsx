import DataSelect from './DataSelect'

interface DoctorSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddDoctor?: () => void
    disabled?: boolean
    options?: { id: number; title: string }[]
    dontFetch?: boolean
}

export default function DoctorSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddDoctor,
    options,
    disabled = false,
    dontFetch = false
}: DoctorSelectProps) {
    return (
        <DataSelect
            endpoint="doctors"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select doctor'}
            className={className}
            onAdd={onAddDoctor}
            addButtonText="Add"
            labelKey={(option) => dontFetch ? option.title : `${option.first_name} ${option.last_name || ''}`}
            valueKey="id"
            emptyText="No doctors found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

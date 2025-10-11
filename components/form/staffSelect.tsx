import DataSelect from './DataSelect'

interface StaffSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddStaff?: () => void
    disabled?: boolean
    options?: { id: number; title: string }[]
    dontFetch?: boolean
}

export default function StaffSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddStaff,
    options,
    disabled = false,
    dontFetch = false
}: StaffSelectProps) {
    return (
        <DataSelect
            endpoint="hr/staff"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select staff member'}
            className={className}
            onAdd={onAddStaff}
            addButtonText="Add"
            labelKey={(option) => dontFetch ? option.title : `${option.first_name} ${option.last_name || ''}`}
            valueKey="id"
            searchable
            searchPlaceholder='Search staff'
            emptyText="No staff members found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

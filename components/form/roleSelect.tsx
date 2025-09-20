import DataSelect from './DataSelect'

interface RoleSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddRole?: () => void
    disabled?: boolean
    options?: { id: number; display_name: string }[]
    dontFetch?: boolean
    multiple?: boolean
}

export default function RoleSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddRole,
    options,
    disabled = false,
    dontFetch = false,
    multiple = false
}: RoleSelectProps) {
    return (
        <DataSelect
            endpoint="roles"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select role'}
            className={className}
            onAdd={onAddRole}
            addButtonText="Add"
            labelKey="display_name"
            valueKey="id"
            emptyText="No roles found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
            paginated={false}
            multiple={multiple}
        />
    )
}

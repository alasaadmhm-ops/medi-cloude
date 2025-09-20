import DataSelect from './DataSelect'

interface UserSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddUser?: () => void
    disabled?: boolean
    options?: { id: number; title: string }[]
    dontFetch?: boolean
}

export default function UserSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddUser,
    options,
    disabled = false,
    dontFetch = false
}: UserSelectProps) {
    return (
        <DataSelect
            endpoint="users"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select user'}
            className={className}
            onAdd={onAddUser}
            addButtonText="Add"
            searchable
            searchPlaceholder="Search users"
            labelKey={(option) => dontFetch ? option.title : `${option.name} (${option.email})`}
            valueKey="id"
            emptyText="No users found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

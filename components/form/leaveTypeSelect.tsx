import DataSelect from './DataSelect'

interface LeaveTypeSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddLeaveType?: () => void
    disabled?: boolean
    options?: { id: number; title: string }[]
    dontFetch?: boolean
}

export default function LeaveTypeSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddLeaveType,
    options,
    disabled = false,
    dontFetch = false
}: LeaveTypeSelectProps) {
    return (
        <DataSelect
            endpoint="hr/leave-types"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select leave type'}
            className={className}
            onAdd={onAddLeaveType}
            addButtonText="Add"
            labelKey={(option) => dontFetch ? option.title : option.name}
            valueKey="id"
            emptyText="No leave types found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

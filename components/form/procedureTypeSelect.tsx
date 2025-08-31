import DataSelect from './DataSelect'

interface ProcedureTypeSelectProps {
    value?: string | string[]
    onChange: (value: string | string[]) => void
    placeholder?: string
    className?: string
    onAddProcedureType?: () => void
    multiple?: boolean
}

export default function ProcedureTypeSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddProcedureType,
    multiple
}: ProcedureTypeSelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/procedure-types"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select procedure type'}
            className={className}
            onAdd={onAddProcedureType}
            addButtonText="Add"
            labelKey={(option) => option.title}
            valueKey="id"
            emptyText="No procedure types found"
            multiple={multiple}
        />
    )
}

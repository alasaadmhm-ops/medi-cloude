import DataSelect from './DataSelect'

interface PatientSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddPatient?: () => void
}

export default function PatientSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddPatient
}: PatientSelectProps) {
    return (
        <DataSelect
            endpoint="patients"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select patient'}
            className={className}
            onAdd={onAddPatient}
            addButtonText="Add"
            labelKey={(option) => `${option.first_name} ${option.last_name}`}
            valueKey="id"
            emptyText="No patients found"
            searchable={true}
        />
    )
}

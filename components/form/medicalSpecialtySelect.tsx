import DataSelect from './DataSelect'

interface MedicalSpecialtySelectProps {
    value?: string | string[]
    onChange: (value: string | string[]) => void
    placeholder?: string
    className?: string
    onAddMedicalSpecialty?: () => void
    multiple?: boolean
}

export default function MedicalSpecialtySelect({
    value,
    onChange,
    placeholder,
    className,
    onAddMedicalSpecialty,
    multiple
}: MedicalSpecialtySelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/medical-specialties"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select medical specialty'}
            className={className}
            onAdd={onAddMedicalSpecialty}
            addButtonText="Add"
            labelKey={(option) => option.name || option.title}
            valueKey="id"
            emptyText="No medical specialties found"
            multiple={multiple}
        />
    )
}

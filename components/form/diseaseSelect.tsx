import DataSelect from './DataSelect'

interface DiseaseSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddDisease?: () => void
}

export default function DiseaseSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddDisease
}: DiseaseSelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/diseases"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select disease'}
            className={className}
            onAdd={onAddDisease}
            addButtonText="Add"
            emptyText="No diseases found"
        />
    )
}

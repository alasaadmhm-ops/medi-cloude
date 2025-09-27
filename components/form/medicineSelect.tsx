import DataSelect from './DataSelect'

interface MedicineSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddMedicine?: () => void
}

export default function MedicineSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddMedicine
}: MedicineSelectProps) {
    return (
        <>
            <DataSelect
                endpoint="backoffice/medicines"
                value={value}
                onChange={onChange}
                placeholder={placeholder || 'Select medicine'}
                className={className}
                onAdd={onAddMedicine}
                addButtonText="Add"
                emptyText="No medicines found"
            />
        </>
    )
}

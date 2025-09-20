import DataSelect from './DataSelect'

interface LabOrderTypeSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    disabled?: boolean
}

const LAB_ORDER_TYPES = [
    { id: 'prosthetic', name: 'Prosthetic' },
    { id: 'implant', name: 'Implant' },
    { id: 'orthodontic', name: 'Orthodontic' },
    { id: 'lab_service', name: 'Lab Service' },
    { id: 'other', name: 'Other' },
]

export default function LabOrderTypeSelect({
    value,
    onChange,
    placeholder,
    className,
    disabled = false
}: LabOrderTypeSelectProps) {
    return (
        <DataSelect
            endpoint=""
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select order type'}
            className={className}
            labelKey="name"
            valueKey="id"
            emptyText="No order types found"
            disabled={disabled}
            options={LAB_ORDER_TYPES}
            dontFetch={true}
        />
    )
}

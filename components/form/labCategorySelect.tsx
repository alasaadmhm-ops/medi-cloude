import DataSelect from './DataSelect'

interface LabCategorySelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddCategory?: () => void
    disabled?: boolean
    options?: { id: number; name: string }[]
    dontFetch?: boolean
}

export default function LabCategorySelect({
    value,
    onChange,
    placeholder,
    className,
    onAddCategory,
    options,
    disabled = false,
    dontFetch = false
}: LabCategorySelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/lab-item-categories"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select category'}
            className={className}
            onAdd={onAddCategory}
            addButtonText="Add"
            labelKey="name"
            valueKey="id"
            emptyText="No categories found"
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

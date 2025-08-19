import DataSelect from './DataSelect'

interface InsuranceCompanySelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddInsuranceCompany?: () => void
}

export default function InsuranceCompanySelect({
    value,
    onChange,
    placeholder,
    className,
    onAddInsuranceCompany
}: InsuranceCompanySelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/insurance-companies"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select insurance company'}
            className={className}
            onAdd={onAddInsuranceCompany}
            addButtonText="Add"
            emptyText="No insurance companies found"
        />
    )
}

import DataSelect from './DataSelect'

interface ReferralSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddReferral?: () => void
}

export default function ReferralSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddReferral
}: ReferralSelectProps) {
    return (
        <DataSelect
            endpoint="backoffice/referrals"
            value={value}
            onChange={onChange}
            placeholder={placeholder || 'Select referral'}
            className={className}
            onAdd={onAddReferral}
            addButtonText="Add"
            emptyText="No referrals found"
        />
    )
}

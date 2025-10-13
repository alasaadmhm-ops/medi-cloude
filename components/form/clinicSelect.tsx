import DataSelect from './DataSelect'
import { useTranslations } from 'next-intl'

interface ClinicSelectProps {
    value?: string | string[]
    onChange: (value: string | string[] | null) => void
    placeholder?: string
    className?: string
    onAddClinic?: () => void
    disabled?: boolean
    options?: { id: number; title: string }[]
    dontFetch?: boolean
    multiple?: boolean
}

export default function ClinicSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddClinic,
    disabled = false,
    options,
    dontFetch = false,
    multiple = false
}: ClinicSelectProps) {
    const t = useTranslations('clinics')
    const tCommon = useTranslations('common')
    
    return (
        <DataSelect
            endpoint="backoffice/clinics"
            value={value}
            onChange={onChange}
            placeholder={placeholder || t('select_clinic')}
            className={className}
            onAdd={onAddClinic}
            addButtonText={tCommon('add')}
            labelKey="title"
            valueKey="id"
            emptyText={t('no_clinics_found')}
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
            multiple={multiple}
        />
    )
}

import DataSelect from './DataSelect'
import { useTranslations } from 'next-intl'

interface DoctorSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
    onAddDoctor?: () => void
    disabled?: boolean
    options?: { id: number; title: string }[]
    dontFetch?: boolean
}

export default function DoctorSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddDoctor,
    options,
    disabled = false,
    dontFetch = false
}: DoctorSelectProps) {
    const t = useTranslations('doctors')
    const tCommon = useTranslations('common')
    
    return (
        <DataSelect
            endpoint="doctors"
            value={value}
            onChange={onChange}
            placeholder={placeholder || t('select_doctor')}
            className={className}
            onAdd={onAddDoctor}
            addButtonText={tCommon('add')}
            labelKey={(option) => dontFetch ? option.title : `${option.first_name} ${option.last_name || ''}`}
            valueKey="id"
            emptyText={t('no_doctors_found')}
            disabled={disabled}
            options={options}
            dontFetch={dontFetch}
        />
    )
}

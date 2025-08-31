import { useAuthStore } from '@/providers/AuthProvider'
import DataSelect from './DataSelect'
import * as React from 'react'

type Procedure = { id: number, est_cost: string }

interface ProcedureSelectProps {
    value?: Procedure | Procedure[] | number | number[] | null
    onChange: (value: Procedure | Procedure[] | null) => void
    placeholder?: string
    className?: string
    onAddProcedure?: () => void
    multiple?: boolean
    allowNone?: boolean
}

export default function ProcedureSelect({
    value,
    onChange,
    placeholder,
    className,
    onAddProcedure,
    multiple,
    allowNone = true
}: ProcedureSelectProps) {
    const [availableOptions, setAvailableOptions] = React.useState<Procedure[]>([])
    
    // Convert ID values to Procedure objects for DataSelect
    const convertedValue = React.useMemo(() => {
        if (value === null || value === undefined) {
            return null
        }
        
        if (multiple) {
            const valueArray = Array.isArray(value) ? value : [value]
            return valueArray.map(v => {
                if (typeof v === 'number') {
                    return availableOptions.find(option => option.id === v) || null
                }
                return v as Procedure
            }).filter(Boolean) as Procedure[]
        } else {
            if (typeof value === 'number') {
                return availableOptions.find(option => option.id === value) || null
            }
            return value as Procedure | null
        }
    }, [value, availableOptions, multiple])

    const hasRole = useAuthStore((s) => s.hasRole)

    return (
        <DataSelect
            endpoint={hasRole('doctor') ? "doctor/backoffice/procedures" : "backoffice/procedures"}
            value={convertedValue}
            onChange={onChange}
            placeholder={placeholder || 'Select procedure'}
            className={className}
            onAdd={onAddProcedure}
            addButtonText="Add"
            labelKey={(option) => option.name}
            valueKey="id"
            emptyText="No procedures found"
            multiple={multiple}
            returnObject
            emptyOption={allowNone}
            emptyOptionText="No procedure"
            onOptionsChange={(options) => {
                setAvailableOptions(options as Procedure[])
            }}
        />
    );
}

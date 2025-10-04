import DataSelect from './DataSelect'
import * as React from 'react'

type Procedure = { id: number, est_cost: string }

interface ProcedureSelectProps {
    value?: Procedure | Procedure[] | number | number[] | string | string[] | null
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
        if (value === null || value === undefined || value === '') {
            return null
        }
        
        if (multiple) {
            const valueArray = Array.isArray(value) ? value : [value]
            return valueArray.map(v => {
                if (typeof v === 'number' || typeof v === 'string') {
                    const id = typeof v === 'string' ? parseInt(v) : v
                    return availableOptions.find(option => option.id === id) || null
                }
                return v as Procedure
            }).filter(Boolean) as Procedure[]
        } else {
            if (typeof value === 'number' || typeof value === 'string') {
                const id = typeof value === 'string' ? parseInt(value) : value
                return availableOptions.find(option => option.id === id) || null
            }
            return value as Procedure | null
        }
    }, [value, availableOptions, multiple])

    return (
        <DataSelect
            endpoint={"backoffice/procedures"}
            value={convertedValue}
            onChange={onChange}
            placeholder={placeholder || 'Select procedure'}
            className={className}
            onAdd={onAddProcedure}
            addButtonText="Add"
            labelKey={(option) => option.name}
            valueKey="id"
            emptyText="No procedures found"
            searchable
            searchPlaceholder='Search procedures'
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

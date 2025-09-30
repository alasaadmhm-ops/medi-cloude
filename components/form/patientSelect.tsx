import React, { useState, useCallback, useRef } from 'react'
import DataSelect from './DataSelect'
import AddPatientDialog from '@/components/widgets/appointmentSchedule/AddPatientDialog'
import type { SelectOption } from './DataSelect'

interface PatientSelectProps {
    value?: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
}

export default function PatientSelect({
    value,
    onChange,
    placeholder,
    className
}: PatientSelectProps) {
    const [addPatientDialogOpen, setAddPatientDialogOpen] = useState(false)
    const selectRef = useRef<{ addOption: (option: SelectOption) => void }>(null)
    const handleAddPatient = useCallback(() => {
        setAddPatientDialogOpen(true)
    }, [])

    const handlePatientCreated = useCallback((newPatient: { id: number; file_number: string; first_name: string; last_name: string; phone_number: string; email?: string }) => {
        // Add the new patient to the options list
        selectRef.current?.addOption(newPatient)
        // Auto-select the newly created patient
        onChange(newPatient.id.toString())
        setAddPatientDialogOpen(false)
    }, [onChange])

    return (
        <>
            <DataSelect<string>
                endpoint="patients"
                value={value}
                onChange={onChange}
                placeholder={placeholder || 'Select patient'}
                className={className}
                onAdd={handleAddPatient}
                addButtonText="Add"
                labelKey={(option) => `${option.first_name} ${option.last_name}`}
                valueKey="id"
                emptyText="No patients found"
                searchable={true}
                selectRef={selectRef}
            />
            
            <AddPatientDialog
                open={addPatientDialogOpen}
                onClose={() => setAddPatientDialogOpen(false)}
                onPatientCreated={handlePatientCreated}
            />
        </>
    )
}

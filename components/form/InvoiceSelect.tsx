import React from 'react'
import DataSelect from './DataSelect'

interface InvoiceSelectProps {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export default function InvoiceSelect({
  value,
  onChange,
  placeholder,
  className
}: InvoiceSelectProps) {
  return (
    <DataSelect<string>
      endpoint="billing/invoices"
      value={value}
      onChange={onChange}
      placeholder={placeholder || 'Select invoice'}
      className={className}
      labelKey={(option) => {
        const patient = option.patient as any
        const patientName = patient 
          ? `${patient.first_name || ''} ${patient.last_name || ''}`.trim() 
          : 'N/A'
        return `#${option.number} - ${patientName}`
      }}
      valueKey="id"
      emptyText="No invoices found"
      searchable={true}
      searchPlaceholder="Search by invoice number or patient name..."
    />
  )
}


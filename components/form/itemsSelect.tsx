import { useState, useCallback, useRef } from 'react'
import DataSelect from './DataSelect'
import { SelectOption } from './DataSelect'

interface ItemsSelectProps {
  value: string | null
  onChange: (value: string | null) => void
  placeholder?: string
  className?: string
}

export default function ItemsSelect({
  value,
  onChange,
  placeholder,
  className
}: ItemsSelectProps) {
  return (
    <DataSelect<string>
      endpoint={"inventory/items/medical"}
      value={value}
      onChange={onChange}
      placeholder={placeholder || 'Select item'}
      className={className}
      labelKey="name"
      valueKey="id"
      emptyText="No items found"
      searchable={true}
      paginated={false}
    />
  )
}

import { useState, useCallback, useRef } from 'react'
import DataSelect from './DataSelect'
import { SelectOption } from './DataSelect'

interface ItemsCategorySelectProps {
  value: string | null
  onChange: (value: string | null) => void
  placeholder?: string
  className?: string
}

export default function ItemsCategorySelect({
  value,
  onChange,
  placeholder,
  className
}: ItemsCategorySelectProps) {
  return (
    <DataSelect<string>
      endpoint={"backoffice/items-categories"}
      value={value}
      onChange={onChange}
      placeholder={placeholder || 'Select item category'}
      className={className}
      labelKey="name"
      valueKey="id"
      emptyText="No item categories found"
      searchable={true}
      paginated={false}
    />
  )
}

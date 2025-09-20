'use client'

import { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface TreatmentPlanStatusSelectProps {
  value?: string
  onValueChange: (value: string | undefined) => void
  placeholder?: string
  disabled?: boolean
}

const statusOptions = [
  { value: 'draft', label: 'Draft', description: 'Plan is in draft state' },
  { value: 'active', label: 'Active', description: 'Plan is currently active' },
  { value: 'completed', label: 'Completed', description: 'Plan has been completed' },
  { value: 'cancelled', label: 'Cancelled', description: 'Plan has been cancelled' },
  { value: 'closed', label: 'Closed', description: 'Plan has been closed' },
]

export default function TreatmentPlanStatusSelect({
  value,
  onValueChange,
  placeholder = 'Select status...',
  disabled = false
}: TreatmentPlanStatusSelectProps) {
  const [open, setOpen] = useState(false)

  const selectedStatus = statusOptions.find((status) => status.value === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {selectedStatus ? selectedStatus.label : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput placeholder="Search status..." />
          <CommandEmpty>No status found.</CommandEmpty>
          <CommandList>
            <CommandGroup>
              {statusOptions.map((status) => (
                <CommandItem
                  key={status.value}
                  value={status.label}
                  onSelect={() => {
                    onValueChange(status.value === value ? undefined : status.value)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === status.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <div className="flex flex-col">
                    <span>{status.label}</span>
                    <span className="text-sm text-muted-foreground">{status.description}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

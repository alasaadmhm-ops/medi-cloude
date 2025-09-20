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

interface DoctorRoleSelectProps {
  value?: string
  onValueChange: (value: string | undefined) => void
  placeholder?: string
  disabled?: boolean
}

const roleOptions = [
  { value: 'lead', label: 'Lead Doctor', description: 'Primary doctor responsible for the treatment' },
  { value: 'consultant', label: 'Consultant', description: 'Consulting doctor providing expertise' },
  { value: 'assistant', label: 'Assistant', description: 'Assistant doctor supporting the treatment' },
]

export default function DoctorRoleSelect({
  value,
  onValueChange,
  placeholder = 'Select role...',
  disabled = false
}: DoctorRoleSelectProps) {
  const [open, setOpen] = useState(false)

  const selectedRole = roleOptions.find((role) => role.value === value)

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
          {selectedRole ? selectedRole.label : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput placeholder="Search role..." />
          <CommandEmpty>No role found.</CommandEmpty>
          <CommandList>
            <CommandGroup>
              {roleOptions.map((role) => (
                <CommandItem
                  key={role.value}
                  value={role.label}
                  onSelect={() => {
                    onValueChange(role.value === value ? undefined : role.value)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === role.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <div className="flex flex-col">
                    <span>{role.label}</span>
                    <span className="text-sm text-muted-foreground">{role.description}</span>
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

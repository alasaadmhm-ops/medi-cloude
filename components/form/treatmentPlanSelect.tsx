'use client'

import { useState, useEffect } from 'react'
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
import { treatmentPlansRepository } from '@/lib/repositories'
import { TreatmentPlan } from '@/types'

interface TreatmentPlanSelectProps {
  value?: number
  onValueChange: (value: number | undefined) => void
  placeholder?: string
  disabled?: boolean
}

export default function TreatmentPlanSelect({
  value,
  onValueChange,
  placeholder = 'Select treatment plan...',
  disabled = false
}: TreatmentPlanSelectProps) {
  const [open, setOpen] = useState(false)
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchTreatmentPlans = async () => {
      setLoading(true)
      try {
        const plans = await treatmentPlansRepository.getAllTreatmentPlans()
        setTreatmentPlans(plans)
      } catch (error) {
        console.error('Failed to fetch treatment plans:', error)
        setTreatmentPlans([])
      } finally {
        setLoading(false)
      }
    }

    fetchTreatmentPlans()
  }, [])

  const selectedPlan = treatmentPlans.find((plan) => plan.id === value)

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
          {selectedPlan
            ? `${selectedPlan.patient?.first_name} ${selectedPlan.patient?.last_name} - ${selectedPlan.description}`
            : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0">
        <Command>
          <CommandInput placeholder="Search treatment plans..." />
          <CommandEmpty>
            {loading ? 'Loading...' : 'No treatment plan found.'}
          </CommandEmpty>
          <CommandList>
            <CommandGroup>
              {treatmentPlans.map((plan) => (
                <CommandItem
                  key={plan.id}
                  value={`${plan.patient?.first_name} ${plan.patient?.last_name || ''} ${plan.description}`}
                  onSelect={() => {
                    onValueChange(plan.id === value ? undefined : plan.id)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === plan.id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <div className="flex flex-col">
                    <span>{`${plan.patient?.first_name} ${plan.patient?.last_name || ''}`}</span>
                    <span className="text-sm text-muted-foreground">{plan.description}</span>
                    <span className="text-xs text-muted-foreground">
                      Status: {plan.status} | {plan.procedures?.length || 0} procedures
                    </span>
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

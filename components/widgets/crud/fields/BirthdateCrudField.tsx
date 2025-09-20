import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"
import * as React from "react"
import moment from '@/lib/moment'

interface BirthdateCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export function BirthdateCrudField({ 
  control, 
  name, 
  label, 
  placeholder = "Select birth date", 
  required 
}: BirthdateCrudFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className='gap-0'>
            {label}
            {required && <span className="text-destructive ms-0.5">*</span>}
          </FormLabel>
          <FormControl>
            <BirthdatePicker
              value={field.value ? new Date(field.value) : undefined}
              onChange={(date) => field.onChange(date ? moment(date).format('YYYY-MM-DD') : undefined)}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

interface BirthdatePickerProps {
  value?: Date
  onChange: (date: Date | undefined) => void
  placeholder?: string
}

function BirthdatePicker({ value, onChange, placeholder }: BirthdatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [viewYear, setViewYear] = React.useState(value?.getFullYear() || new Date().getFullYear() - 25)
  const [viewMonth, setViewMonth] = React.useState(value?.getMonth() || 0)

  const currentYear = new Date().getFullYear()
  const minYear = currentYear - 120 // 120 years ago
  const maxYear = currentYear // Today

  const years = React.useMemo(() => {
    const yearsList = []
    for (let year = maxYear; year >= minYear; year--) {
      yearsList.push(year)
    }
    return yearsList
  }, [minYear, maxYear])

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  const handleYearChange = (year: string) => {
    const newYear = parseInt(year)
    setViewYear(newYear)
  }

  const handleMonthChange = (month: string) => {
    const newMonth = parseInt(month)
    setViewMonth(newMonth)
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (viewMonth === 0) {
        setViewMonth(11)
        setViewYear(viewYear - 1)
      } else {
        setViewMonth(viewMonth - 1)
      }
    } else {
      if (viewMonth === 11) {
        setViewMonth(0)
        setViewYear(viewYear + 1)
      } else {
        setViewMonth(viewMonth + 1)
      }
    }
  }

  const viewDate = new Date(viewYear, viewMonth)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !value && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? format(value, "PPP") : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth('prev')}
            disabled={viewYear <= minYear && viewMonth === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <div className="flex gap-2">
            <Select value={viewMonth.toString()} onValueChange={handleMonthChange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((month, index) => (
                  <SelectItem key={index} value={index.toString()}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={viewYear.toString()} onValueChange={handleYearChange}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="h-60">
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth('next')}
            disabled={viewYear >= maxYear && viewMonth === 11}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        <Calendar
          mode="single"
          selected={value}
          onSelect={(date) => {
            onChange(date)
            setIsOpen(false)
          }}
          month={viewDate}
          onMonthChange={(newMonth) => {
            setViewYear(newMonth.getFullYear())
            setViewMonth(newMonth.getMonth())
          }}
          disabled={(date) => 
            date > new Date() || 
            date < new Date(minYear, 0, 1)
          }
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

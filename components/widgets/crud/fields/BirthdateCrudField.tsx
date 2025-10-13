import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'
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
import { months } from 'moment-timezone'

interface BirthdateCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  serverError?: string
}

export function BirthdateCrudField({
  control,
  name,
  label,
  placeholder = "Select birth date",
  required,
  serverError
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
              value={field.value ? moment(field.value).toDate() : undefined}
              onChange={(date) => field.onChange(date ? moment(date).format('YYYY-MM-DD') : undefined)}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage>{serverError}</FormMessage>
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

function MonthSelect({ value, onChange }: { value: number, onChange: (month: string) => void }) {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  return (
    <Select value={value.toString()} onValueChange={onChange}>
      <SelectTrigger className="w-fit flex-1">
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
  )
}

function YearSelect({ value, minYear, maxYear, onChange }: { value: number, minYear: number, maxYear: number, onChange: (month: string) => void }) {
  const years = React.useMemo(() => {
    const yearsList = []
    for (let year = maxYear; year >= minYear; year--) {
      yearsList.push(year)
    }
    return yearsList
  }, [minYear, maxYear])

  return <Select value={value.toString()} onValueChange={onChange}>
    <SelectTrigger className="w-fit flex-1">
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
}


function BirthdatePicker({ value, onChange, placeholder }: BirthdatePickerProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  const [viewYear, setViewYear] = React.useState(value?.getFullYear() || new Date().getFullYear() - 25)
  const [viewMonth, setViewMonth] = React.useState(value?.getMonth() || 0)

  const currentYear = new Date().getFullYear()

  const minYear = currentYear - 120 // 120 years ago
  const maxYear = currentYear // Today


  const handleYearChange = (year: string) => {
    const newYear = parseInt(year)
    setViewYear(newYear)
  }

  const handleMonthChange = (month: string) => {
    const newMonth = parseInt(month)
    setViewMonth(newMonth)
  }

  const viewDate = moment().set('month', viewMonth).set('year', viewYear).toDate()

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
        <div className="flex p-2 flex-1 items-center gap-3 justify-center border-b">
          <MonthSelect value={viewMonth} onChange={handleMonthChange} />

          <YearSelect value={viewYear} minYear={minYear} maxYear={maxYear} onChange={handleYearChange} />
        </div>

        <Calendar
          className='w-full max-w-3xs mx-auto'
          mode="single"
          selected={value}
          onSelect={(date) => {
            if(date) onChange(new Date(Date.UTC(
              date.getFullYear(),
              date.getMonth(),
              date.getDate(),
              0, 0, 0, 0
            )))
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
        />
      </PopoverContent>
    </Popover>
  )
}

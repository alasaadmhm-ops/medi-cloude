"use client"

import * as React from "react"
import { Calendar as CalendarIcon } from "lucide-react"
import moment from "@/lib/moment"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface FormDatePickerProps {
  value?: Date
  onChange: (date: Date | undefined) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function FormDatePicker({ 
  value, 
  onChange, 
  placeholder = "Pick a date",
  className,
  disabled = false
}: FormDatePickerProps) {
  // Convert value to UTC for display and handling
  const utcValue = value ? moment(value).utc().toDate() : undefined
  
  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      // Create a proper UTC Date object by extracting date components in UTC
      const utcDate = new Date(Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        0, 0, 0, 0
      ))
      onChange(utcDate)
    } else {
      onChange(undefined)
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          data-empty={!utcValue}
          disabled={disabled}
          className={cn(
            "data-[empty=true]:text-muted-foreground w-full justify-start text-left font-normal",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {utcValue ? moment(utcValue).format("MMMM Do, YYYY") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar 
          mode="single" 
          selected={utcValue} 
          onSelect={handleDateChange}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

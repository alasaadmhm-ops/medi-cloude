import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'

interface SelectOption {
  label: string
  value: string
}

interface SelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  options: SelectOption[]
  placeholder?: string
  required?: boolean
  serverError?: string
}

export function SelectCrudField({ control, name, label, options, placeholder, required, serverError }: SelectCrudFieldProps) {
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
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger className='w-full'>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage />
          <ServerErrorDisplay serverError={serverError} />
        </FormItem>
      )}
    />
  )
}

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'

interface NumberCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  min?: number
  max?: number
  required?: boolean
  serverError?: string
}

export function NumberCrudField({ control, name, label, placeholder, min, max, required, serverError }: NumberCrudFieldProps) {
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
            <Input
              type="number"
              placeholder={placeholder}
              min={min}
              max={max}
              {...field}
              onChange={e => field.onChange(Number(e.target.value))}
            />
          </FormControl>
          <FormMessage />
          <ServerErrorDisplay serverError={serverError} />
        </FormItem>
      )}
    />
  )
}

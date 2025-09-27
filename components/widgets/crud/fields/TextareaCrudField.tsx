import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Textarea } from '@/components/ui/textarea'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'

interface TextareaCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  rows?: number
  required?: boolean
  serverError?: string
}

export function TextareaCrudField({ control, name, label, placeholder, rows, required, serverError }: TextareaCrudFieldProps) {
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
            <Textarea
              placeholder={placeholder}
              rows={rows}
              {...field}
            />
          </FormControl>
          <FormMessage />
          <ServerErrorDisplay serverError={serverError} />
        </FormItem>
      )}
    />
  )
}

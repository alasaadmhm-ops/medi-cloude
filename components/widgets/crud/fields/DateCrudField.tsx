import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { FormDatePicker } from '@/components/ui/form-date-picker'
import moment from '@/lib/moment'
import { ServerErrorDisplay } from './ServerErrorDisplay'

interface DateCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  serverError?: string
}

export function DateCrudField({ control, name, label, placeholder, required, serverError }: DateCrudFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        return (
          <FormItem>
            <FormLabel className='gap-0'>
              {label}
              {required && <span className="text-destructive ms-0.5">*</span>}
            </FormLabel>
            <FormControl>
              <FormDatePicker
                value={moment.utc(field.value).toDate()}
                onChange={(date) => {
                  console.log(date)
                  console.log(moment.utc(date).format('YYYY-MM-DD'))
                  field.onChange(moment.utc(date).format('YYYY-MM-DD'))
                }}
                placeholder={placeholder}
              />
            </FormControl>
            <FormMessage />
            <ServerErrorDisplay serverError={serverError} />
          </FormItem>
        );
      }}
    />
  )
}

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'
import ClinicSelect from '@/components/form/clinicSelect'

interface ClinicSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  serverError?: string
}

export function ClinicSelectCrudField({ control, name, label, placeholder, required , serverError}: ClinicSelectCrudFieldProps) {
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
            <ClinicSelect
              value={field.value}
              onChange={field.onChange}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage />
          <ServerErrorDisplay serverError={serverError} />
        </FormItem>
      )}
    />
  )
}

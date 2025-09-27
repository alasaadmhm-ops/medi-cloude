import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'
import ClinicSelect from '@/components/form/clinicSelect'

interface ClinicMultiSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  serverError?: string
  map?: (value: any) => any
}

export function ClinicMultiSelectCrudField({ control, name, label, placeholder, required, map, serverError }: ClinicMultiSelectCrudFieldProps) {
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
              value={map ? map(field.value) : field.value}
              onChange={field.onChange}
              placeholder={placeholder}
              multiple={true}
            />
          </FormControl>
          <FormMessage>{serverError}</FormMessage>
        </FormItem>
      )}
    />
  )
}

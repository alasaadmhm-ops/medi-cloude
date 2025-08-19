import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import ClinicSelect from '@/components/form/clinicSelect'

interface ClinicMultiSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export function ClinicMultiSelectCrudField({ control, name, label, placeholder, required }: ClinicMultiSelectCrudFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label}
            {required && <span className="text-destructive ml-1">*</span>}
          </FormLabel>
          <FormControl>
            <ClinicSelect
              value={field.value}
              onChange={field.onChange}
              placeholder={placeholder}
              multiple={true}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

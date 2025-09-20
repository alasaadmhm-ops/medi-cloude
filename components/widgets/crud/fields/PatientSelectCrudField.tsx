import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import PatientSelect from '@/components/form/patientSelect'

interface PatientSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export function PatientSelectCrudField({ control, name, label, placeholder, required }: PatientSelectCrudFieldProps) {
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
            <PatientSelect
              value={field.value}
              onChange={field.onChange}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

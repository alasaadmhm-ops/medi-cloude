import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'
import DoctorRoleSelect from '@/components/form/doctorRoleSelect'

interface DoctorRoleCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  serverError?: string
}

export default function DoctorRoleCrudField({
  control,
  name,
  label,
  placeholder,
  required,
  serverError
}: DoctorRoleCrudFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </FormLabel>
          <FormControl>
            <DoctorRoleSelect
              value={field.value}
              onValueChange={field.onChange}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage>{serverError}</FormMessage>
        </FormItem>
      )}
    />
  )
}

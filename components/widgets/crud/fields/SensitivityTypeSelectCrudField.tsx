import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'
import ProcedureTypeSelect from '@/components/form/procedureTypeSelect'
import SensitivityTypeSelect from '@/components/form/sensitivityTypeSelect'

interface ProcedureTypeSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  serverError?: string
}

export function SensitivityTypeSelectCrudField({ control, name, label, placeholder, required , serverError}: ProcedureTypeSelectCrudFieldProps) {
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
            <SensitivityTypeSelect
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

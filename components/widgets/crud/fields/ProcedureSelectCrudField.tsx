import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'
import ProcedureSelect from '@/components/form/procedureSelect'

interface ProcedureSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  serverError?: string
}

export function ProcedureSelectCrudField({ control, name, label, placeholder, required, serverError }: ProcedureSelectCrudFieldProps) {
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
            <ProcedureSelect
              value={field.value}
              onChange={(v: any) => field.onChange(v.id)}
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

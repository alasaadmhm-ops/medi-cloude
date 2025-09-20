import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import LabCategorySelect from '@/components/form/labCategorySelect'

interface LabCategorySelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export function LabCategorySelectCrudField({ control, name, label, placeholder, required }: LabCategorySelectCrudFieldProps) {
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
            <LabCategorySelect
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

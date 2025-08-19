import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import MedicalSpecialtySelect from '@/components/form/medicalSpecialtySelect'

interface MedicalSpecialtySelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export function MedicalSpecialtyMultiSelectCrudField({ control, name, label, placeholder, required }: MedicalSpecialtySelectCrudFieldProps) {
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
            <MedicalSpecialtySelect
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

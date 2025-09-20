import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import TreatmentPlanStatusSelect from '@/components/form/treatmentPlanStatusSelect'

interface TreatmentPlanStatusCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export default function TreatmentPlanStatusCrudField({
  control,
  name,
  label,
  placeholder,
  required
}: TreatmentPlanStatusCrudFieldProps) {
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
            <TreatmentPlanStatusSelect
              value={field.value}
              onValueChange={field.onChange}
              placeholder={placeholder}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import ReferralSelect from '@/components/form/referralSelect'

interface ReferralSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export function ReferralSelectCrudField({ control, name, label, placeholder, required }: ReferralSelectCrudFieldProps) {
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
            <ReferralSelect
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

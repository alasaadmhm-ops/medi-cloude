import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Control } from 'react-hook-form'
import RoleSelect from '@/components/form/roleSelect'

interface RoleMultiSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
}

export function RoleMultiSelectCrudField({ control, name, label, placeholder, required }: RoleMultiSelectCrudFieldProps) {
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
            <RoleSelect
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

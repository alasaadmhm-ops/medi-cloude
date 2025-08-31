import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Control } from 'react-hook-form'

interface TextCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  type?: 'text' | 'password'
}

export function TextCrudField({ control, name, label, placeholder, required, type = 'text' }: TextCrudFieldProps) {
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
            <Input 
              autoComplete='new-password'
              placeholder={placeholder} 
              type={type}
              {...field} 
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

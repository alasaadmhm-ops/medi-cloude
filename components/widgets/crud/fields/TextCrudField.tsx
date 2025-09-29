import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'

interface TextCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  placeholder?: string
  required?: boolean
  type?: 'text' | 'password'
  onlyNumbers?: boolean
  onlyLetters?: boolean
  serverError?: string
}

export function TextCrudField({ control, name, label, placeholder, required, type = 'text', onlyNumbers, onlyLetters, serverError }: TextCrudFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field: { onChange, ...field } }) => (
        <FormItem>
          <FormLabel className='gap-0'>
            {label}
            {required && <span className="text-destructive ms-0.5">*</span>}
          </FormLabel>
          <FormControl>
            <Input 
              autoComplete='new-password'
              placeholder={placeholder} 
              type={type}
              onChange={(e) => {
                if (onlyNumbers) {
                  e.target.value = e.target.value.replace(/[^0-9]/g, '')
                }
                if (onlyLetters) {
                  e.target.value = e.target.value.replace(/[0-9]/g, '')
                }
                onChange(e)
              }}
              {...field} 
            />
          </FormControl>
          <FormMessage>
            <p>{}</p>
          </FormMessage>
          <ServerErrorDisplay serverError={serverError} />
        </FormItem>
      )}
    />
  )
}

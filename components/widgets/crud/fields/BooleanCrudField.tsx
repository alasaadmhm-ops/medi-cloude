import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Checkbox } from '@/components/ui/checkbox'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'

interface BooleanCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  description?: string
  required?: boolean
  serverError?: string
}

export function BooleanCrudField({ control, name, label, description, required, serverError }: BooleanCrudFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
            />
          </FormControl>
          <div className="space-y-1 leading-none">
            <FormLabel className='gap-0'>
              {label}
              {required && <span className="text-destructive ms-0.5">*</span>}
            </FormLabel>
            {description && (
              <p className="text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <FormMessage />
          <ServerErrorDisplay serverError={serverError} />
        </FormItem>
      )}
    />
  )
}

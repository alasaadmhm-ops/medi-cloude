import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Control } from 'react-hook-form'
import { ServerErrorDisplay } from './ServerErrorDisplay'

interface GenderSelectCrudFieldProps {
  control: Control<any>
  name: string
  label: string
  required?: boolean
  serverError?: string
}

export function GenderSelectCrudField({ control, name, label, required, serverError }: GenderSelectCrudFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="space-y-3">
          <FormLabel className='gap-0'>
            {label}
            {required && <span className="text-destructive ms-0.5">*</span>}
          </FormLabel>
          <FormControl>
            <RadioGroup
              onValueChange={(value) => field.onChange(value === 'male')}
              value={field.value === true ? 'male' : field.value === false ? 'female' : undefined}
              className="flex flex-row space-x-6"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="male" id={`${name}-male`} />
                <Label htmlFor={`${name}-male`}>Male</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="female" id={`${name}-female`} />
                <Label htmlFor={`${name}-female`}>Female</Label>
              </div>
            </RadioGroup>
          </FormControl>
          <FormMessage />
          <ServerErrorDisplay serverError={serverError} />
        </FormItem>
      )}
    />
  )
}

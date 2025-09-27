import * as React from 'react'
import { useFieldArray, Control } from 'react-hook-form'
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { FormDatePicker } from '@/components/ui/form-date-picker'
import InsuranceCompanySelect from './insuranceCompanySelect'

interface InsuranceRecordsFieldProps {
  control: Control<any>
  name: string
  label: string
  required?: boolean
  serverError?: string
}

export default function InsuranceRecordsField({
  control,
  name,
  label,
  required,
  serverError
}: InsuranceRecordsFieldProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)
  
  const { fields, append, remove } = useFieldArray({
    control,
    name,
  })

  const addInsuranceRecord = () => {
    append({
      insurance_company_id: '',
      expired_date: '',
      percentage: '',
      status: 'active',
      card_number: ''
    })
  }

  return (
    <div className="space-y-2">
      <Label className='gap-0'>
        {label}
        {required && <span className="text-destructive ms-0.5">*</span>}
      </Label>
      
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="w-full justify-start">
            {isExpanded ? <ChevronDown className="h-4 w-4 mr-2" /> : <ChevronRight className="h-4 w-4 mr-2" />}
            Insurance Records ({fields.length})
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="space-y-4 pt-4">
          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h4 className="text-sm font-medium">Insurance Record {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={control}
                    name={`${name}.${index}.insurance_company_id`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Insurance Company *</FormLabel>
                        <FormControl>
                          <InsuranceCompanySelect
                            value={field.value}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`${name}.${index}.card_number`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Card Number *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter card number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`${name}.${index}.percentage`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Coverage Percentage *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="0-100" 
                            min="0" 
                            max="100"
                            {...field}
                            onChange={e => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`${name}.${index}.status`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="expired">Expired</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={control}
                    name={`${name}.${index}.expired_date`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expiry Date *</FormLabel>
                        <FormControl>
                          <FormDatePicker
                            value={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                            placeholder="Select expiry date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
          
          <Button
            type="button"
            variant="outline"
            onClick={addInsuranceRecord}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Insurance Record
          </Button>
        </CollapsibleContent>
      </Collapsible>
      {serverError && (
        <div className="text-sm font-medium text-destructive">
          {serverError}
        </div>
      )}
    </div>
  )
}

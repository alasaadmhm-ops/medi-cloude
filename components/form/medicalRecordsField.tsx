import * as React from 'react'
import { useFieldArray, Control } from 'react-hook-form'
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { FormDatePicker } from '@/components/ui/form-date-picker'
import SurgerySelect from './surgerySelect'
import MedicineSelect from './medicineSelect'
import SensitivitySelect from './sensitivitySelect'
import DiseaseSelect from './diseaseSelect'
import moment from '@/lib/moment'

interface MedicalRecordsFieldProps {
  control: Control<any>
  name: string
  label: string
  type: 'surgeries' | 'medicines' | 'sensitivities' | 'diseases'
  required?: boolean
  serverError?: string
}

const SelectComponents = {
  surgeries: SurgerySelect,
  medicines: MedicineSelect,
  sensitivities: SensitivitySelect,
  diseases: DiseaseSelect,
}

const SelectLabels = {
  surgeries: 'Surgery',
  medicines: 'Medicine',
  sensitivities: 'Sensitivity',
  diseases: 'Disease',
}

const IdFields = {
  surgeries: 'surgery_id',
  medicines: 'medicine_id',
  sensitivities: 'sensitivity_id',
  diseases: 'disease_id',
}

export default function MedicalRecordsField({
  control,
  name,
  label,
  type,
  required,
  serverError
}: MedicalRecordsFieldProps) {
  const [isExpanded, setIsExpanded] = React.useState(false)
  
  const { fields, append, remove } = useFieldArray({
    control,
    name
  })
  
  const SelectComponent = SelectComponents[type]
  const selectLabel = SelectLabels[type]
  const idField = IdFields[type]
  
  const addRecord = () => {
    append({
      [idField]: '',
      from_date: ''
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
            {label} ({fields.length})
          </Button>
        </CollapsibleTrigger>
        
        <CollapsibleContent className="space-y-4 pt-4">
          {fields.map((field, index) => (
            <Card key={field.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h4 className="text-sm font-medium">{selectLabel} {index + 1}</h4>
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
                    name={`${name}.${index}.${idField}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel><span className='me-0.5'>{selectLabel}</span>*</FormLabel>
                        <FormControl>
                          <SelectComponent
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
                    name={`${name}.${index}.from_date`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>From Date *</FormLabel>
                        <FormControl>
                          <FormDatePicker
                            value={field.value ? moment.utc(field.value).toDate() : undefined}
                            onChange={(date) => field.onChange(date ? moment.utc(date).format('YYYY-MM-DD') : undefined)}
                            placeholder="Select start date"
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
            onClick={addRecord}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add {selectLabel}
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

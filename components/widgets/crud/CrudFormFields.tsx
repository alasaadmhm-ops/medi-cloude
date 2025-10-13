'use client'

import React from 'react'
import { Control } from 'react-hook-form'
import {
  TextCrudField,
  NumberCrudField,
  MoneyCrudField,
  BooleanCrudField,
  TextareaCrudField,
  SelectCrudField,
  PatientSelectCrudField,
  DoctorSelectCrudField,
  InvoiceSelectCrudField,
  DateCrudField,
  BirthdateCrudField,
  GenderSelectCrudField,
  SocialStatusSelectCrudField,
  ReferralSelectCrudField,
  ClinicSelectCrudField,
  ClinicMultiSelectCrudField,
  MedicalSpecialtySelectCrudField,
  MedicalSpecialtyMultiSelectCrudField,
  ProcedureTypeSelectCrudField,
  NationalitySelectCrudField,
  RoleMultiSelectCrudField,
  LabSelectCrudField,
  LabCategorySelectCrudField,
  LabOrderTypeCrudField,
  LabItemSelectCrudField,
  TreatmentPlanStatusCrudField,
  DoctorRoleCrudField,
  ItemsCategorySelectCrudField,
  ItemsSelectCrudField,
  ProcedureSelectCrudField
} from './fields'
import InsuranceRecordsField from '@/components/form/insuranceRecordsField'
import MedicalRecordsField from '@/components/form/medicalRecordsField'
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { SensitivityTypeSelectCrudField } from './fields/SensitivityTypeSelectCrudField'
import { UnitSelectCrudField } from './fields/UnitSelectCrudField'
import { PhoneNumberInputCrudField } from './fields/PhoneNumberInputCrudField'

type FieldType =
  | 'text'
  | 'number'
  | 'money'
  | 'boolean'
  | 'textarea'
  | 'select'
  | 'patient-select'
  | 'doctor-select'
  | 'invoice-select'
  | 'date'
  | 'birthdate'
  | 'gender-select'
  | 'social-status-select'
  | 'referral-select'
  | 'clinic-select'
  | 'clinic-multi-select'
  | 'medical-specialty-select'
  | 'medical-specialty-multi-select'
  | 'procedure-type-select'
  | 'nationality-select'
  | 'insurance-records'
  | 'surgeries'
  | 'medicines'
  | 'sensitivities'
  | 'diseases'
  | 'password'
  | 'roles-multi-select'
  | 'lab-select'
  | 'lab-category-select'
  | 'lab-order-type-select'
  | 'lab-item-select'
  | 'treatment-plan-status-select'
  | 'doctor-role-select'
  | 'treatment-plan-doctors'
  | 'treatment-plan-procedures'
  | 'sensitivity-type-select'
  | 'items-category-select'
  | 'items-select'
  | 'procedure-select'
  | 'unit-select'
  | 'phone-number'
  | 'custom'

// Configuration types (used for fieldConfigs array)
interface BaseFieldConfig {
  name: string
  label: string
  required?: boolean
  defaultValue?: any
  description?: string
}

interface TextFieldConfig extends BaseFieldConfig {
  type: 'text'
  placeholder?: string
}

interface NumberFieldConfig extends BaseFieldConfig {
  type: 'number'
  placeholder?: string
  min?: number
  max?: number
}

interface MoneyFieldConfig extends BaseFieldConfig {
  type: 'money'
  placeholder?: string
}

interface BooleanFieldConfig extends BaseFieldConfig {
  type: 'boolean'
  description?: string
}

interface TextareaFieldConfig extends BaseFieldConfig {
  type: 'textarea'
  placeholder?: string
  rows?: number
}

interface SelectFieldConfig extends BaseFieldConfig {
  type: 'select'
  options: { label: string; value: string }[]
  placeholder?: string
}

interface PatientSelectFieldConfig extends BaseFieldConfig {
  type: 'patient-select'
  placeholder?: string
}

interface DoctorSelectFieldConfig extends BaseFieldConfig {
  type: 'doctor-select'
  placeholder?: string
}

interface InvoiceSelectFieldConfig extends BaseFieldConfig {
  type: 'invoice-select'
  placeholder?: string
}

interface DateFieldConfig extends BaseFieldConfig {
  type: 'date'
  placeholder?: string
}

interface BirthdateFieldConfig extends BaseFieldConfig {
  type: 'birthdate'
  placeholder?: string
}

interface GenderSelectFieldConfig extends BaseFieldConfig {
  type: 'gender-select'
}

interface SocialStatusSelectFieldConfig extends BaseFieldConfig {
  type: 'social-status-select'
  placeholder?: string
}

interface ReferralSelectFieldConfig extends BaseFieldConfig {
  type: 'referral-select'
  placeholder?: string
}

interface ClinicSelectFieldConfig extends BaseFieldConfig {
  type: 'clinic-select'
  placeholder?: string
}

interface LabSelectFieldConfig extends BaseFieldConfig {
  type: 'lab-select'
  placeholder?: string
}

interface LabCategorySelectFieldConfig extends BaseFieldConfig {
  type: 'lab-category-select'
  placeholder?: string
}

interface LabOrderTypeSelectFieldConfig extends BaseFieldConfig {
  type: 'lab-order-type-select'
  placeholder?: string
}

interface LabItemSelectFieldConfig extends BaseFieldConfig {
  type: 'lab-item-select'
  placeholder?: string
}

interface MedicalSpecialtySelectFieldConfig extends BaseFieldConfig {
  type: 'medical-specialty-select'
  placeholder?: string
}

interface MedicalSpecialtyMultiSelectFieldConfig extends BaseFieldConfig {
  type: 'medical-specialty-multi-select'
  placeholder?: string
}

interface ProcedureTypeSelectFieldConfig extends BaseFieldConfig {
  type: 'procedure-type-select'
  placeholder?: string
}

interface NationalitySelectFieldConfig extends BaseFieldConfig {
  type: 'nationality-select'
  placeholder?: string
}

interface InsuranceRecordsFieldConfig extends BaseFieldConfig {
  type: 'insurance-records'
}

interface MedicalRecordsFieldConfig extends BaseFieldConfig {
  type: 'surgeries' | 'medicines' | 'sensitivities' | 'diseases'
}

interface PasswordFieldConfig extends BaseFieldConfig {
  type: 'password'
  placeholder?: string
}

interface RolesMultiSelectFieldConfig extends BaseFieldConfig {
  type: 'roles-multi-select'
  placeholder?: string
}

interface ClinicMultiSelectFieldConfig extends BaseFieldConfig {
  type: 'clinic-multi-select'
  placeholder?: string
}

interface TreatmentPlanStatusSelectFieldConfig extends BaseFieldConfig {
  type: 'treatment-plan-status-select'
  placeholder?: string
  defaultValue?: string
}

interface DoctorRoleSelectFieldConfig extends BaseFieldConfig {
  type: 'doctor-role-select'
  placeholder?: string
  defaultValue?: string
}

interface TreatmentPlanDoctorsFieldConfig extends BaseFieldConfig {
  type: 'treatment-plan-doctors'
  placeholder?: string
}

interface TreatmentPlanProceduresFieldConfig extends BaseFieldConfig {
  type: 'treatment-plan-procedures'
  placeholder?: string
}

interface CustomFieldConfig extends BaseFieldConfig {
  type: 'custom'
  component: React.ComponentType<{ value: any; onChange: (value: any) => void; error?: string }>
}

interface TreatmentPlanStatusSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'treatment-plan-status-select'
  placeholder?: string
}

interface DoctorRoleSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'doctor-role-select'
  placeholder?: string
}

interface SensitivityTypeSelectFieldConfig extends BaseFieldConfig {
  type: 'sensitivity-type-select'
  placeholder?: string
}

interface ItemsCategorySelectFieldConfig extends BaseFieldConfig {
  type: 'items-category-select'
  placeholder?: string
}

interface ItemsSelectFieldConfig extends BaseFieldConfig {
  type: 'items-select'
  placeholder?: string
}

interface ProcedureSelectFieldConfig extends BaseFieldConfig {
  type: 'procedure-select'
  placeholder?: string
}

interface UnitSelectFieldConfig extends BaseFieldConfig {
  type: 'unit-select'
  placeholder?: string
}

interface PhoneNumberFieldConfig extends BaseFieldConfig {
  type: 'phone-number'
  placeholder?: string
}



interface CustomFieldComponentProps extends BaseFieldComponentProps {
  type: 'custom'
  component: React.ComponentType<{ value: any; onChange: (value: any) => void; error?: string }>
}

type CrudFieldProps =
  | TextFieldConfig
  | NumberFieldConfig
  | MoneyFieldConfig
  | BooleanFieldConfig
  | TextareaFieldConfig
  | SelectFieldConfig
  | PatientSelectFieldConfig
  | DoctorSelectFieldConfig
  | InvoiceSelectFieldConfig
  | DateFieldConfig
  | BirthdateFieldConfig
  | GenderSelectFieldConfig
  | SocialStatusSelectFieldConfig
  | ReferralSelectFieldConfig
  | ClinicSelectFieldConfig
  | ClinicMultiSelectFieldConfig
  | MedicalSpecialtySelectFieldConfig
  | MedicalSpecialtyMultiSelectFieldConfig
  | ProcedureTypeSelectFieldConfig
  | NationalitySelectFieldConfig
  | InsuranceRecordsFieldConfig
  | MedicalRecordsFieldConfig
  | PasswordFieldConfig
  | NationalitySelectFieldConfig
  | RolesMultiSelectFieldConfig
  | LabSelectFieldConfig
  | LabCategorySelectFieldConfig
  | LabOrderTypeSelectFieldConfig
  | LabItemSelectFieldConfig
  | TreatmentPlanStatusSelectFieldConfig
  | DoctorRoleSelectFieldConfig
  | SensitivityTypeSelectFieldConfig
  | ItemsCategorySelectFieldConfig
  | ItemsSelectFieldConfig
  | ProcedureSelectFieldConfig
  | CustomFieldConfig
  | TreatmentPlanDoctorsFieldConfig
  | TreatmentPlanProceduresFieldConfig
  | UnitSelectFieldConfig
  | PhoneNumberFieldConfig

// Internal component types (with control prop)
interface BaseFieldComponentProps extends BaseFieldConfig {
  control: Control<any>
  serverError?: string
}

interface TextFieldComponentProps extends BaseFieldComponentProps {
  type: 'text'
  placeholder?: string
  onlyNumbers?: boolean
  onlyLetters?: boolean
}

interface NumberFieldComponentProps extends BaseFieldComponentProps {
  type: 'number'
  placeholder?: string
  min?: number
  max?: number
}

interface MoneyFieldComponentProps extends BaseFieldComponentProps {
  type: 'money'
  placeholder?: string
}

interface BooleanFieldComponentProps extends BaseFieldComponentProps {
  type: 'boolean'
  description?: string
}

interface TextareaFieldComponentProps extends BaseFieldComponentProps {
  type: 'textarea'
  placeholder?: string
  rows?: number
}

interface SelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'select'
  options: { label: string; value: string }[]
  placeholder?: string
}

interface PatientSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'patient-select'
  placeholder?: string
}

interface DoctorSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'doctor-select'
  placeholder?: string
}

interface DateFieldComponentProps extends BaseFieldComponentProps {
  type: 'date'
  placeholder?: string
}

interface BirthdateFieldComponentProps extends BaseFieldComponentProps {
  type: 'birthdate'
  placeholder?: string
}

interface GenderSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'gender-select'
}

interface SocialStatusSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'social-status-select'
  placeholder?: string
}

interface ReferralSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'referral-select'
  placeholder?: string
}

interface ClinicSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'clinic-select'
  placeholder?: string
}

interface LabSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'lab-select'
  placeholder?: string
}

interface LabCategorySelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'lab-category-select'
  placeholder?: string
}

interface LabOrderTypeSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'lab-order-type-select'
  placeholder?: string
}

interface LabItemSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'lab-item-select'
  placeholder?: string
}

interface ClinicMultiSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'clinic-multi-select'
  placeholder?: string
}

interface MedicalSpecialtySelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'medical-specialty-select'
  placeholder?: string
}

interface MedicalSpecialtyMultiSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'medical-specialty-multi-select'
  placeholder?: string
}

interface ProcedureTypeSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'procedure-type-select'
  placeholder?: string
}

interface NationalitySelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'nationality-select'
  placeholder?: string
}

interface RolesMultiSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'roles-multi-select'
  placeholder?: string
}

interface InsuranceRecordsFieldComponentProps extends BaseFieldComponentProps {
  type: 'insurance-records'
}

interface MedicalRecordsFieldComponentProps extends BaseFieldComponentProps {
  type: 'surgeries' | 'medicines' | 'sensitivities' | 'diseases'
}

interface PasswordFieldComponentProps extends BaseFieldComponentProps {
  type: 'password'
  placeholder?: string
}

interface TreatmentPlanDoctorsFieldComponentProps extends BaseFieldComponentProps {
  type: 'treatment-plan-doctors'
  placeholder?: string
}

interface TreatmentPlanProceduresFieldComponentProps extends BaseFieldComponentProps {
  type: 'treatment-plan-procedures'
  placeholder?: string
}

interface SensitivityTypeSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'sensitivity-type-select'
  placeholder?: string
}

interface ItemsCategorySelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'items-category-select'
  placeholder?: string
}

interface ItemsSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'items-select'
  placeholder?: string
}

interface ProcedureSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'procedure-select'
  placeholder?: string
}

interface UnitSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'unit-select'
  placeholder?: string
}

interface InvoiceSelectFieldComponentProps extends BaseFieldComponentProps {
  type: 'invoice-select'
  placeholder?: string
}

interface PhoneNumberFieldComponentProps extends BaseFieldComponentProps {
  type: 'phone-number'
  placeholder?: string
}

type CrudFieldComponentProps =
  | TextFieldComponentProps
  | NumberFieldComponentProps
  | MoneyFieldComponentProps
  | BooleanFieldComponentProps
  | TextareaFieldComponentProps
  | SelectFieldComponentProps
  | PatientSelectFieldComponentProps
  | DoctorSelectFieldComponentProps
  | DateFieldComponentProps
  | BirthdateFieldComponentProps
  | GenderSelectFieldComponentProps
  | SocialStatusSelectFieldComponentProps
  | ReferralSelectFieldComponentProps
  | ClinicSelectFieldComponentProps
  | ClinicMultiSelectFieldComponentProps
  | MedicalSpecialtySelectFieldComponentProps
  | MedicalSpecialtyMultiSelectFieldComponentProps
  | ProcedureTypeSelectFieldComponentProps
  | NationalitySelectFieldComponentProps
  | InsuranceRecordsFieldComponentProps
  | MedicalRecordsFieldComponentProps
  | PasswordFieldComponentProps
  | RolesMultiSelectFieldComponentProps
  | LabSelectFieldComponentProps
  | LabCategorySelectFieldComponentProps
  | LabOrderTypeSelectFieldComponentProps
  | LabItemSelectFieldComponentProps
  | TreatmentPlanStatusSelectFieldComponentProps
  | DoctorRoleSelectFieldComponentProps
  | TreatmentPlanDoctorsFieldComponentProps
  | TreatmentPlanProceduresFieldComponentProps
  | SensitivityTypeSelectFieldComponentProps
  | ItemsCategorySelectFieldComponentProps
  | ItemsSelectFieldComponentProps
  | ProcedureSelectFieldComponentProps
  | CustomFieldComponentProps
  | UnitSelectFieldComponentProps
  | InvoiceSelectFieldComponentProps
  | PhoneNumberFieldComponentProps

export function CrudFormField(props: CrudFieldComponentProps) {
  const { name, label, control, required, type, serverError } = props

  switch (type) {
    case 'text':
      return (
        <TextCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          onlyNumbers={props.onlyNumbers}
          onlyLetters={props.onlyLetters}
          serverError={serverError}
        />
      )

    case 'number':
      return (
        <NumberCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          min={props.min}
          max={props.max}
          required={required}
          serverError={serverError}
        />
      )

    case 'money':
      return (
        <MoneyCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'boolean':
      return (
        <BooleanCrudField
          control={control}
          name={name}
          label={label}
          description={props.description}
          required={required}
          serverError={serverError}
        />
      )

    case 'textarea':
      return (
        <TextareaCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          rows={props.rows}
          required={required}
          serverError={serverError}
        />
      )

    case 'select':
      return (
        <SelectCrudField
          control={control}
          name={name}
          label={label}
          options={props.options}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'patient-select':
      return (
        <PatientSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'doctor-select':
      return (
        <DoctorSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'invoice-select':
      return (
        <InvoiceSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'date':
      return (
        <DateCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'birthdate':
      return (
        <BirthdateCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'gender-select':
      return (
        <GenderSelectCrudField
          control={control}
          name={name}
          label={label}
          required={required}
          serverError={serverError}
        />
      )

    case 'social-status-select':
      return (
        <SocialStatusSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'referral-select':
      return (
        <ReferralSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'clinic-select':
      return (
        <ClinicSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'clinic-multi-select':
      return (
        <ClinicMultiSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'medical-specialty-select':
      return (
        <MedicalSpecialtySelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'medical-specialty-multi-select':
      return (
        <MedicalSpecialtyMultiSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'procedure-type-select':
      return (
        <ProcedureTypeSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'nationality-select':
      return (
        <NationalitySelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'insurance-records':
      return (
        <InsuranceRecordsField
          control={control}
          name={name}
          label={label}
          required={required}
          serverError={serverError}
        />
      )

    case 'surgeries':
    case 'medicines':
    case 'sensitivities':
    case 'diseases':
      return (
        <MedicalRecordsField
          control={control}
          name={name}
          label={label}
          type={type}
          required={required}
          serverError={serverError}
        />
      )

    case 'password':
      return (
        <TextCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          type="text"
          serverError={serverError}
        />
      )

    case 'roles-multi-select':
      return (
        <RoleMultiSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'lab-select':
      return (
        <LabSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'lab-category-select':
      return (
        <LabCategorySelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )
    case 'lab-order-type-select':
      return (
        <LabOrderTypeCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )
    case 'lab-item-select':
      return (
        <LabItemSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'unit-select':
      return (
        <UnitSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'treatment-plan-status-select':
      return (
        <TreatmentPlanStatusCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'doctor-role-select':
      return (
        <DoctorRoleCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'sensitivity-type-select':
      return (
        <SensitivityTypeSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'items-category-select':
      return (
        <ItemsCategorySelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'items-select':
      return (
        <ItemsSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'procedure-select':
      return (
        <ProcedureSelectCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />
      )

    case 'custom':
      const CustomComponent = props.component
      return (
        <FormField
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>{label}</FormLabel>
              <FormControl>
                <CustomComponent
                  value={field.value}
                  onChange={field.onChange}
                  error={fieldState.error?.message || serverError}
                />
              </FormControl>
              <FormMessage />
              {serverError && !fieldState.error && (
                <div className="text-sm font-medium text-destructive">
                  {serverError}
                </div>
              )}
            </FormItem>
          )}
        />
      )

    case 'phone-number':
      return (
        <PhoneNumberInputCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
          serverError={serverError}
        />)

    default:
      return null
  }
}

export type { CrudFieldProps, FieldType }

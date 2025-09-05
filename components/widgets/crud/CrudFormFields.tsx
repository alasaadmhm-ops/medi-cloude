'use client'

import React from 'react'
import { Control } from 'react-hook-form'
import {
  TextCrudField,
  NumberCrudField,
  BooleanCrudField,
  TextareaCrudField,
  SelectCrudField,
  PatientSelectCrudField,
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
  NationalitySelectCrudField
} from './fields'
import InsuranceRecordsField from '@/components/form/insuranceRecordsField'
import MedicalRecordsField from '@/components/form/medicalRecordsField'

type FieldType =
  | 'text'
  | 'number'
  | 'boolean'
  | 'textarea'
  | 'select'
  | 'patient-select'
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

// Configuration types (used for fieldConfigs array)
interface BaseFieldConfig {
  name: string
  label: string
  required?: boolean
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

interface ClinicMultiSelectFieldConfig extends BaseFieldConfig {
  type: 'clinic-multi-select'
  placeholder?: string
}

type CrudFieldProps =
  | TextFieldConfig
  | NumberFieldConfig
  | BooleanFieldConfig
  | TextareaFieldConfig
  | SelectFieldConfig
  | PatientSelectFieldConfig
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

// Internal component types (with control prop)
interface BaseFieldComponentProps extends BaseFieldConfig {
  control: Control<any>
}

interface TextFieldComponentProps extends BaseFieldComponentProps {
  type: 'text'
  placeholder?: string
}

interface NumberFieldComponentProps extends BaseFieldComponentProps {
  type: 'number'
  placeholder?: string
  min?: number
  max?: number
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

type CrudFieldComponentProps =
  | TextFieldComponentProps
  | NumberFieldComponentProps
  | BooleanFieldComponentProps
  | TextareaFieldComponentProps
  | SelectFieldComponentProps
  | PatientSelectFieldComponentProps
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

export function CrudFormField(props: CrudFieldComponentProps) {
  const { name, label, control, required, type } = props

  switch (type) {
    case 'text':
      return (
        <TextCrudField
          control={control}
          name={name}
          label={label}
          placeholder={props.placeholder}
          required={required}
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
        />
      )

    case 'gender-select':
      return (
        <GenderSelectCrudField
          control={control}
          name={name}
          label={label}
          required={required}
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
        />
      )

    case 'insurance-records':
      return (
        <InsuranceRecordsField
          control={control}
          name={name}
          label={label}
          required={required}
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
          type="password"
        />
      )

    default:
      return null
  }
}

export type { CrudFieldProps, FieldType }

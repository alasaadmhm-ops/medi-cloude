'use client'

import React from 'react'
import {
  TextCrudViewField,
  NumberCrudViewField,
  BooleanCrudViewField,
  TextareaCrudViewField,
  SelectCrudViewField,
  DateCrudViewField,
  BirthdateCrudViewField,
  GenderSelectCrudViewField,
  SocialStatusSelectCrudViewField,
  ArrayCrudViewField,
  RelatedEntityCrudViewField
} from './fields'
import { CrudFieldProps, FieldType } from './CrudFormFields'

interface CrudViewFieldProps {
  fieldConfig: CrudFieldProps
  data: Record<string, any>
}

export function CrudViewField({ fieldConfig, data }: CrudViewFieldProps) {
  const { name, label, type } = fieldConfig
  const value = data[name]

  switch (type) {
    case 'text':
      return (
        <TextCrudViewField
          label={label}
          value={value}
        />
      )

    case 'number':
      return (
        <NumberCrudViewField
          label={label}
          value={value}
        />
      )

    case 'boolean':
      return (
        <BooleanCrudViewField
          label={label}
          value={value}
          description={fieldConfig.type === 'boolean' ? fieldConfig.description : undefined}
        />
      )

    case 'textarea':
      return (
        <TextareaCrudViewField
          label={label}
          value={value}
        />
      )

    case 'select':
      return (
        <SelectCrudViewField
          label={label}
          value={value}
          options={fieldConfig.type === 'select' ? fieldConfig.options : []}
        />
      )

    case 'patient-select':
      return (
        <RelatedEntityCrudViewField
          label={label}
          value={value}
          endpoint="patients"
        />
      )

    case 'date':
      return (
        <DateCrudViewField
          label={label}
          value={value}
        />
      )

    case 'birthdate':
      return (
        <BirthdateCrudViewField
          label={label}
          value={value}
        />
      )

    case 'gender-select':
      return (
        <GenderSelectCrudViewField
          label={label}
          value={value}
        />
      )

    case 'social-status-select':
      return (
        <SocialStatusSelectCrudViewField
          label={label}
          value={value}
        />
      )

    case 'referral-select':
      return (
        <RelatedEntityCrudViewField
          label={label}
          value={value}
          endpoint="backoffice/referrals"
        />
      )

    case 'insurance-records':
      return (
        <ArrayCrudViewField
          label={label}
          value={value}
          renderItem={(item) => (
            <div className="grid grid-cols-2 gap-4">
              <RelatedEntityCrudViewField
                label="Insurance Company"
                value={item.insurance_company_id}
                endpoint="backoffice/insurance-companies"
              />
              <TextCrudViewField
                label="Card Number"
                value={item.card_number}
              />
              <NumberCrudViewField
                label="Coverage %"
                value={item.percentage}
              />
              <TextCrudViewField
                label="Status"
                value={item.status}
              />
              <DateCrudViewField
                label="Expiry Date"
                value={item.expired_date}
              />
            </div>
          )}
          emptyText="No insurance records"
        />
      )

    case 'surgeries':
      return (
        <ArrayCrudViewField
          label={label}
          value={value}
          renderItem={(item) => (
            <div className="grid grid-cols-2 gap-4">
              <RelatedEntityCrudViewField
                label="Surgery"
                value={item.surgery_id}
                endpoint="backoffice/surgeries"
              />
              <DateCrudViewField
                label="From Date"
                value={item.from_date}
              />
            </div>
          )}
          emptyText="No surgeries recorded"
        />
      )

    case 'medicines':
      return (
        <ArrayCrudViewField
          label={label}
          value={value}
          renderItem={(item) => (
            <div className="grid grid-cols-2 gap-4">
              <RelatedEntityCrudViewField
                label="Medicine"
                value={item.medicine_id}
                endpoint="backoffice/medicines"
              />
              <DateCrudViewField
                label="From Date"
                value={item.from_date}
              />
            </div>
          )}
          emptyText="No medicines recorded"
        />
      )

    case 'sensitivities':
      return (
        <ArrayCrudViewField
          label={label}
          value={value}
          renderItem={(item) => (
            <div className="grid grid-cols-2 gap-4">
              <RelatedEntityCrudViewField
                label="Sensitivity"
                value={item.sensitivity_id}
                endpoint="backoffice/sensitivities"
              />
              <DateCrudViewField
                label="From Date"
                value={item.from_date}
              />
            </div>
          )}
          emptyText="No sensitivities recorded"
        />
      )

    case 'diseases':
      return (
        <ArrayCrudViewField
          label={label}
          value={value}
          renderItem={(item) => (
            <div className="grid grid-cols-2 gap-4">
              <RelatedEntityCrudViewField
                label="Disease"
                value={item.disease_id}
                endpoint="backoffice/diseases"
              />
              <DateCrudViewField
                label="From Date"
                value={item.from_date}
              />
            </div>
          )}
          emptyText="No diseases recorded"
        />
      )

    default:
      return (
        <TextCrudViewField
          label={label}
          value={value?.toString()}
        />
      )
  }
}

interface CrudViewFieldsProps {
  fieldConfigs: CrudFieldProps[]
  data: Record<string, any>
}

export function CrudViewFields({ fieldConfigs, data }: CrudViewFieldsProps) {
  return (
    <div className="space-y-6">
      {fieldConfigs.map((fieldConfig) => (
        <CrudViewField
          key={fieldConfig.name}
          fieldConfig={fieldConfig}
          data={data}
        />
      ))}
    </div>
  )
}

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
  RelatedEntityCrudViewField,
  BadgesCrudViewField,
  LabOrderTypeCrudViewField,
  LabItemSelectCrudViewField,
  TreatmentPlanStatusCrudViewField,
  DoctorRoleCrudViewField,
  TreatmentPlanDoctorsViewField,
  TreatmentPlanProceduresViewField
} from './fields'
import { CrudFieldProps } from './CrudFormFields'
import { get } from 'lodash'


interface CrudViewFieldProps {
  fieldConfig: CrudFieldProps
  data: Record<string, any>
}

export function CrudViewField({ fieldConfig, data }: CrudViewFieldProps) {
  const { name, label, type } = fieldConfig
  const value =  get(data, name)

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
          nameFn={(entity) => `${entity.first_name} ${entity.last_name}`}
        />
      )

    case 'doctor-select':
      return (
        <RelatedEntityCrudViewField
          label={label}
          value={value}
          endpoint="doctors"
          nameFn={(entity) => `${entity.first_name} ${entity.last_name}`}
        />
      )

    case 'lab-select':
      return (
        <RelatedEntityCrudViewField
          label={label}
          value={value}
          endpoint="backoffice/labs"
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
              <TextCrudViewField
                label="Insurance Company"
                value={item.insurance_company?.name || 'Unknown Company'}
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
                value={item.id}
                endpoint="backoffice/medicines"
              />
              <DateCrudViewField
                label="From Date"
                value={item.pivot.from_date}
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
              <TextCrudViewField
                label="Disease"
                value={item.name}
              />
              <DateCrudViewField
                label="From Date"
                value={item.pivot.from_date}
              />
            </div>
          )}
          emptyText="No diseases recorded"
        />
      )

    case 'medical-specialty-multi-select':
      return (
        <ArrayCrudViewField
          label={label}
          value={value}
          renderItem={(item) => (
            <RelatedEntityCrudViewField
              label="Medical Specialty"
              nameKey='title'
              value={item.id}
              endpoint="backoffice/medical-specialties"
            />
          )}
          emptyText="No medical specialties recorded"
        />
      )

    case 'clinic-multi-select':
      return (
        <ArrayCrudViewField
          label={label}
          value={value}
          renderItem={(item) => (
            <RelatedEntityCrudViewField
              label="Clinic"
              value={item.id}
              nameKey='title'
              endpoint="backoffice/clinics"
            />
          )}
          emptyText="No clinics recorded"
        />
      )

    case 'roles-multi-select':
      return (
        <BadgesCrudViewField
          label={label}
          value={value}
          labelKey='display_name'
        />
      )

    case 'lab-order-type-select':
      return (
        <LabOrderTypeCrudViewField
          label={label}
          value={value}
        />
      )

    case 'lab-item-select':
      return (
        <LabItemSelectCrudViewField
          label={label}
          value={value}
          labItem={data.lab_item}
        />
      )

    case 'treatment-plan-status-select':
      return (
        <TreatmentPlanStatusCrudViewField
          label={label}
          value={value}
        />
      )

    case 'doctor-role-select':
      return (
        <DoctorRoleCrudViewField
          label={label}
          value={value}
        />
      )

    case 'treatment-plan-doctors':
      return (
        <TreatmentPlanDoctorsViewField
          label={label}
          value={value}
        />
      )

    case 'treatment-plan-procedures':
      return (
        <TreatmentPlanProceduresViewField
          label={label}
          value={value}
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

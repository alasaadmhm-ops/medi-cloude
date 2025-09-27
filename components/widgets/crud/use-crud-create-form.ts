import { CrudRepository } from "@/lib/repositories/crud.repository";
import { Entity } from "@/types";
import { useState, useCallback } from "react";
import { AnyObject, Maybe, ObjectSchema } from "yup";
import { FieldType } from "./CrudFormFields";
import { ValidationError } from "@/lib/api/validation-error";

interface UseCrudFormProps {
  repository: CrudRepository;
  schema: ObjectSchema<Maybe<AnyObject>>;
  fields: Record<string, FieldType>;
  onSuccess?: (apiRes: any) => void;
}

export default function useCrudForm({ 
  repository, 
  schema, 
  fields, 
  onSuccess 
}: UseCrudFormProps) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const getInitialValues = useCallback((item?: Entity<any>) => {
    return Object.entries(fields).reduce((acc, [key, value]) => {
      if (item && item[key] !== undefined) {
        // Handle medical records transformation from backend response to form format
        if (['surgeries', 'medicines', 'sensitivities', 'diseases'].includes(key)) {
          const medicalRecords = item[key] as any[];
          if (Array.isArray(medicalRecords)) {
            acc[key] = medicalRecords.map(record => ({
              [key === 'surgeries' ? 'surgery_id' : 
               key === 'medicines' ? 'medicine_id' : 
               key === 'sensitivities' ? 'sensitivity_id' : 'disease_id']: record.id,
              from_date: record.pivot?.from_date || ''
            }));
          } else {
            acc[key] = [];
          }
        } else {
          acc[key] = item[key];
        }
      } else {
        switch (value) {
          case "text":
          case "textarea":
          case "select":
          case "patient-select":
            acc[key] = "";
            break;
          case "number":
            acc[key] = 0;
            break;
          case "boolean":
            acc[key] = false;
            break;
          default:
            acc[key] = undefined;
        }
      }
      return acc;
    }, {} as Record<string, any>);
  }, [fields]);

  const validateData = useCallback(async (data: Record<string, any>) => {
    try {
      await schema.validate(data, { abortEarly: false });
      setErrors({});
      return true;
    } catch (error: any) {
      const validationErrors: Record<string, string> = {};
      if (error.inner) {
        error.inner.forEach((err: any) => {
          if (err.path) {
            validationErrors[err.path] = err.message;
          }
        });
      }
      setErrors(validationErrors);
      return false;
    }
  }, [schema]);

  const createItem = useCallback(async (data: Record<string, any>) => {
    setLoading(true);
    setErrors({}); // Clear previous errors
    
    try {
      const isValid = await validateData(data);
      if (!isValid) {
        setLoading(false);
        return false;
      }

      const apiRes = await repository.create(data);
      onSuccess?.(apiRes);
      return true;
    } catch (error) {
      console.error('Error creating item:', error);
      
      // Handle server-side validation errors
      if (error instanceof ValidationError) {
        const serverErrors: Record<string, string> = {};
        Object.keys(error.errors).forEach(fieldName => {
          const fieldError = error.getFieldError(fieldName);
          if (fieldError) {
            serverErrors[fieldName] = fieldError;
          }
        });
        setErrors(serverErrors);
        return false;
      }
      
      return false;
    } finally {
      setLoading(false);
    }
  }, [repository, validateData, onSuccess]);

  const updateItem = useCallback(async (id: number, data: Record<string, any>) => {
    setLoading(true);
    setErrors({}); // Clear previous errors
    
    try {
      const isValid = await validateData(data);
      if (!isValid) {
        setLoading(false);
        return false;
      }

      const apiRes = await repository.update(id, data);
      onSuccess?.(apiRes);
      return true;
    } catch (error) {
      console.error('Error updating item:', error);
      
      // Handle server-side validation errors
      if (error instanceof ValidationError) {
        const serverErrors: Record<string, string> = {};
        Object.keys(error.errors).forEach(fieldName => {
          const fieldError = error.getFieldError(fieldName);
          if (fieldError) {
            serverErrors[fieldName] = fieldError;
          }
        });
        setErrors(serverErrors);
        return false;
      }
      
      return false;
    } finally {
      setLoading(false);
    }
  }, [repository, validateData, onSuccess]);

  return {
    loading,
    errors,
    getInitialValues,
    createItem,
    updateItem,
    validateData,
  };
}

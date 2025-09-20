import { CrudRepository } from "@/lib/repositories/crud.repository";
import { Entity } from "@/types";
import { useState, useCallback } from "react";
import { AnyObject, Maybe, ObjectSchema } from "yup";
import { FieldType } from "./CrudFormFields";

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
        acc[key] = item[key];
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
      return false;
    } finally {
      setLoading(false);
    }
  }, [repository, validateData, onSuccess]);

  const updateItem = useCallback(async (id: number, data: Record<string, any>) => {
    setLoading(true);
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

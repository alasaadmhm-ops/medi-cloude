export interface ValidationErrorResponse {
  success: false;
  message: string;
  errors: Record<string, string[]>;
}

export class ValidationError extends Error {
  public readonly status: number;
  public readonly errors: Record<string, string[]>;
  public readonly response: ValidationErrorResponse;

  constructor(response: ValidationErrorResponse, status: number = 422) {
    super(response.message || 'Validation failed');
    this.name = 'ValidationError';
    this.status = status;
    this.errors = response.errors;
    this.response = response;
  }

  /**
   * Get the first error message for a specific field
   */
  getFieldError(fieldName: string): string | undefined {
    const fieldErrors = this.errors[fieldName];
    return fieldErrors && fieldErrors.length > 0 ? fieldErrors[0] : undefined;
  }

  /**
   * Get all error messages for a specific field
   */
  getFieldErrors(fieldName: string): string[] {
    return this.errors[fieldName] || [];
  }

  /**
   * Check if a specific field has errors
   */
  hasFieldError(fieldName: string): boolean {
    return this.errors[fieldName] && this.errors[fieldName].length > 0;
  }

  /**
   * Get all field names that have errors
   */
  getErrorFields(): string[] {
    return Object.keys(this.errors);
  }
}

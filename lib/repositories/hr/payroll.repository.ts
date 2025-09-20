import { CrudRepository } from "../crud.repository";
import { apiClient } from "@/lib/api";
import {
  Payroll,
  GeneratePayrollData,
  PayrollTransaction,
  CreatePayrollTransactionData,
  MarkPayrollAsPaidData,
} from "@/types";

export class PayrollRepository extends CrudRepository<Payroll> {
  constructor() {
    super("hr/payroll");
  }

  async generatePayroll(
    staffId: number,
    data: GeneratePayrollData
  ): Promise<Payroll> {
    const response = await apiClient.post<Payroll>(
      `hr/staff/${staffId}/payroll/generate`,
      data
    );
    return response.data;
  }

  async getStaffPayroll(
    staffId: number,
    pagination: { page: number; perPage: number }
  ): Promise<{ data: Payroll[]; total: number }> {
    const response = await apiClient.get<{
      data: Payroll[];
      total: number;
    }>(`hr/staff/${staffId}/payroll`, {
      params: {
        page: pagination.page,
        per_page: pagination.perPage,
      },
    });
    return response.data;
  }

  async addPayrollTransaction(
    payrollId: number,
    data: CreatePayrollTransactionData
  ): Promise<PayrollTransaction> {
    const response = await apiClient.post<PayrollTransaction>(
      `hr/payroll/${payrollId}/transactions`,
      data
    );
    return response.data;
  }

  async markPayrollAsPaid(
    payrollId: number,
    data: MarkPayrollAsPaidData
  ): Promise<Payroll> {
    const response = await apiClient.post<Payroll>(
      `hr/payroll/${payrollId}/mark-paid`,
      data
    );
    return response.data;
  }

  async getAllPayroll(options?: {
    pagination?: { page: number; perPage: number };
    filters?: {
      staff_id?: number;
      status?: string;
      month?: number;
      year?: number;
    };
  }): Promise<{ data: Payroll[]; total: number }> {
    const params = {
      ...(options?.filters || {}),
      ...(options?.pagination
        ? {
            page: options.pagination.page,
            per_page: options.pagination.perPage,
          }
        : {}),
    };

    const response = await apiClient.get<{ data: Payroll[]; total: number }>(
      "hr/payroll",
      { params }
    );
    return response.data;
  }

  async getPayrollById(payrollId: number): Promise<Payroll> {
    const response = await apiClient.get<Payroll>(`hr/payroll/${payrollId}`);
    return response.data;
  }
}

export const payrollRepository = new PayrollRepository();

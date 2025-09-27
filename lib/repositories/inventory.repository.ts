import { CrudRepository } from "./crud.repository";
import { apiClient } from "@/lib/api";
import {
  Unit,
  ItemCategory,
  Supplier,
  InventoryItem,
  InventoryTransaction,
  SupplyRequest,
  ProcedureItem,
  CreateUnitData,
  UpdateUnitData,
  CreateItemCategoryData,
  UpdateItemCategoryData,
  CreateSupplierData,
  UpdateSupplierData,
  CreateInventoryItemData,
  UpdateInventoryItemData,
  CreateTransactionData,
  UpdateTransactionData,
  CreateSupplyRequestData,
  UpdateSupplyRequestData,
  CreateProcedureItemData,
  UpdateProcedureItemData,
  UpdateInventoryQuantityData,
  ApproveSupplyRequestData,
  DeliverSupplyRequestData,
  RejectSupplyRequestData,
  CancelSupplyRequestData,
  DuplicateItemData
} from "@/types";

export class UnitsRepository extends CrudRepository<Unit> {
  constructor() {
    super("backoffice/units");
  }

  async getAllUnits(): Promise<Unit[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getUnitById(id: number): Promise<Unit> {
    return this.findOne(id);
  }

  async createUnit(data: CreateUnitData): Promise<Unit> {
    return this.create(data);
  }

  async updateUnit(id: number, data: UpdateUnitData): Promise<Unit> {
    return this.update(id, data);
  }

  async deleteUnit(id: number): Promise<void> {
    return this.delete(id);
  }
}

export class ItemCategoriesRepository extends CrudRepository<ItemCategory> {
  constructor() {
    super("backoffice/items-categories");
  }

  async getAllItemCategories(): Promise<ItemCategory[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getItemCategoryById(id: number): Promise<ItemCategory> {
    return this.findOne(id);
  }

  async createItemCategory(data: CreateItemCategoryData): Promise<ItemCategory> {
    return this.create(data);
  }

  async updateItemCategory(id: number, data: UpdateItemCategoryData): Promise<ItemCategory> {
    return this.update(id, data);
  }

  async deleteItemCategory(id: number): Promise<void> {
    return this.delete(id);
  }
}

export class SuppliersRepository extends CrudRepository<Supplier> {
  constructor() {
    super("backoffice/suppliers");
  }

  async getAllSuppliers(): Promise<Supplier[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getSupplierById(id: number): Promise<Supplier> {
    return this.findOne(id);
  }

  async createSupplier(data: CreateSupplierData): Promise<Supplier> {
    return this.create(data);
  }

  async updateSupplier(id: number, data: UpdateSupplierData): Promise<Supplier> {
    return this.update(id, data);
  }

  async deleteSupplier(id: number): Promise<void> {
    return this.delete(id);
  }
}

export class InventoryItemsRepository extends CrudRepository<InventoryItem> {
  constructor() {
    super("inventory/items");
  }

  async getAllItems(): Promise<InventoryItem[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getItemById(id: number): Promise<InventoryItem> {
    return this.findOne(id);
  }

  async createItem(data: CreateInventoryItemData): Promise<InventoryItem> {
    if (!data.is_active) {
      data.is_active = true;
    }
    return this.create(data as any);
  }

  async updateItem(id: number, data: UpdateInventoryItemData): Promise<InventoryItem> {
    return this.update(id, data);
  }

  async deleteItem(id: number): Promise<void> {
    return this.delete(id);
  }

  async getMedicalItems(): Promise<InventoryItem[]> {
    const response = await apiClient.get<InventoryItem[]>("/inventory/items/medical");
    return response.data;
  }

  async getNonMedicalItems(): Promise<InventoryItem[]> {
    const response = await apiClient.get<InventoryItem[]>("/inventory/items/non-medical");
    return response.data;
  }

  async getLowStockItems(): Promise<InventoryItem[]> {
    const response = await apiClient.get<InventoryItem[]>("/inventory/items/low-stock");
    return response.data;
  }

  async searchItems(query: string): Promise<InventoryItem[]> {
    const response = await apiClient.get<InventoryItem[]>(`/inventory/items/search`, {
      params: { query }
    });
    return response.data;
  }

  async toggleItemStatus(id: number): Promise<InventoryItem> {
    const response = await apiClient.patch<InventoryItem>(`/inventory/items/${id}/toggle-status`);
    return response.data;
  }

  async duplicateItem(id: number, data: DuplicateItemData): Promise<InventoryItem> {
    const response = await apiClient.post<InventoryItem>(`/inventory/items/${id}/duplicate`, data);
    return response.data;
  }

  async updateInventoryQuantity(itemId: number, data: UpdateInventoryQuantityData): Promise<void> {
    await apiClient.put(`/inventory/inventory/items/${itemId}/quantity`, data);
  }
}

export class InventoryTransactionsRepository extends CrudRepository<InventoryTransaction> {
  constructor() {
    super("inventory/transactions");
  }

  async getAllTransactions(): Promise<InventoryTransaction[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getTransactionById(id: number): Promise<InventoryTransaction> {
    return this.findOne(id);
  }

  async createTransaction(data: CreateTransactionData): Promise<InventoryTransaction> {
    return this.create(data);
  }

  async updateTransaction(id: number, data: UpdateTransactionData): Promise<InventoryTransaction> {
    return this.update(id, data);
  }

  async deleteTransaction(id: number): Promise<void> {
    return this.delete(id);
  }

  async createPurchaseTransaction(data: CreateTransactionData): Promise<InventoryTransaction> {
    const response = await apiClient.post<InventoryTransaction>("/inventory/transactions/purchase", data);
    return response.data;
  }

  async createUsageTransaction(data: CreateTransactionData): Promise<InventoryTransaction> {
    const response = await apiClient.post<InventoryTransaction>("/inventory/transactions/usage", data);
    return response.data;
  }

  async createAdjustmentTransaction(data: CreateTransactionData): Promise<InventoryTransaction> {
    const response = await apiClient.post<InventoryTransaction>("/inventory/transactions/adjustment", data);
    return response.data;
  }

  async createSupplyTransaction(data: CreateTransactionData): Promise<InventoryTransaction> {
    const response = await apiClient.post<InventoryTransaction>("/inventory/transactions/supply", data);
    return response.data;
  }
}

export class SupplyRequestsRepository extends CrudRepository<SupplyRequest> {
  constructor() {
    super("inventory/supply-requests");
  }

  async getAllSupplyRequests(): Promise<SupplyRequest[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getSupplyRequestById(id: number): Promise<SupplyRequest> {
    return this.findOne(id);
  }

  async createSupplyRequest(data: CreateSupplyRequestData): Promise<SupplyRequest> {
    return this.create(data);
  }

  async updateSupplyRequest(id: number, data: UpdateSupplyRequestData): Promise<SupplyRequest> {
    return this.update(id, data);
  }

  async deleteSupplyRequest(id: number): Promise<void> {
    return this.delete(id);
  }

  async getPendingSupplyRequests(): Promise<SupplyRequest[]> {
    const response = await apiClient.get<SupplyRequest[]>("/inventory/supply-requests/pending");
    return response.data;
  }

  async getAutomaticSupplyRequests(): Promise<SupplyRequest[]> {
    const response = await apiClient.get<SupplyRequest[]>("/inventory/supply-requests/automatic");
    return response.data;
  }

  async approveSupplyRequest(id: number, data?: ApproveSupplyRequestData): Promise<SupplyRequest> {
    const response = await apiClient.patch<SupplyRequest>(`/inventory/supply-requests/${id}/approve`, data);
    return response.data;
  }

  async deliverSupplyRequest(id: number, data: DeliverSupplyRequestData): Promise<SupplyRequest> {
    const response = await apiClient.patch<SupplyRequest>(`/inventory/supply-requests/${id}/deliver`, data);
    return response.data;
  }

  async rejectSupplyRequest(id: number, data: RejectSupplyRequestData): Promise<SupplyRequest> {
    const response = await apiClient.patch<SupplyRequest>(`/inventory/supply-requests/${id}/reject`, data);
    return response.data;
  }

  async cancelSupplyRequest(id: number, data: CancelSupplyRequestData): Promise<SupplyRequest> {
    const response = await apiClient.patch<SupplyRequest>(`/inventory/supply-requests/${id}/cancel`, data);
    return response.data;
  }
}

export class ProcedureItemsRepository extends CrudRepository<ProcedureItem> {
  constructor() {
    super("inventory/procedure-items");
  }

  async getAllProcedureItems(): Promise<ProcedureItem[]> {
    const result = await this.findMany();
    return Array.isArray(result) ? result : result.data;
  }

  async getProcedureItemById(id: number): Promise<ProcedureItem> {
    return this.findOne(id);
  }

  async createProcedureItem(data: CreateProcedureItemData): Promise<ProcedureItem> {
    return this.create(data);
  }

  async updateProcedureItem(id: number, data: UpdateProcedureItemData): Promise<ProcedureItem> {
    return this.update(id, data);
  }

  async deleteProcedureItem(id: number): Promise<void> {
    return this.delete(id);
  }
}

// Export repository instances
export const unitsRepository = new UnitsRepository();
export const itemCategoriesRepository = new ItemCategoriesRepository();
export const suppliersRepository = new SuppliersRepository();
export const inventoryItemsRepository = new InventoryItemsRepository();
export const inventoryTransactionsRepository = new InventoryTransactionsRepository();
export const supplyRequestsRepository = new SupplyRequestsRepository();
export const procedureItemsRepository = new ProcedureItemsRepository();

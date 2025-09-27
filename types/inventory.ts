export interface Unit {
  id: number
  name: string
  symbol: string
  description?: string
  created_at: string
  updated_at: string
}

export interface ItemCategory {
  id: number
  name: string
  description?: string
  created_at: string
  updated_at: string
}

export interface Supplier {
  id: number
  name: string
  contact_info?: string
  address?: string
  email?: string
  phone?: string
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
}

export interface InventoryItem {
  id: number
  type: 'medical' | 'non_medical'
  name: string
  code: string
  items_category_id: number
  unit_id: number
  limit: number
  company_name?: string
  license_number?: string
  license_date?: string
  license_url?: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
  
  // Relations
  category?: ItemCategory
  unit?: Unit
  current_quantity?: number
}

export interface InventoryTransaction {
  id: number
  transaction_type: 'purchase' | 'usage' | 'adjustment' | 'supply'
  item_id: number
  quantity: number
  transaction_date: string
  reference?: string
  price?: number
  notes?: string
  procedure_item_id?: number
  supply_request_id?: number
  created_at: string
  updated_at: string
  
  // Relations
  item?: InventoryItem
  procedure_item?: ProcedureItem
  supply_request?: SupplyRequest
}

export interface SupplyRequest {
  id: number
  item_id: number
  quantity: number
  status: 'pending' | 'approved' | 'delivered' | 'rejected' | 'cancelled'
  type: 'manual' | 'automatic'
  notes?: string
  reason?: string
  price?: number
  created_at: string
  updated_at: string
  
  // Relations
  item?: InventoryItem
}

export interface ProcedureItem {
  id: number
  procedure_id: number
  item_id: number
  quantity: number
  created_at: string
  updated_at: string
  
  // Relations
  item?: InventoryItem
}

// Create/Update data types
export interface CreateUnitData {
  name: string
  symbol: string
  description?: string
}

export interface UpdateUnitData {
  name?: string
  symbol?: string
  description?: string
}

export interface CreateItemCategoryData {
  name: string
  description?: string
}

export interface UpdateItemCategoryData {
  name?: string
  description?: string
}

export interface CreateSupplierData {
  name: string
  contact_info?: string
  address?: string
  email?: string
  phone?: string
  status: 'active' | 'inactive'
}

export interface UpdateSupplierData {
  name?: string
  contact_info?: string
  address?: string
  email?: string
  phone?: string
  status?: 'active' | 'inactive'
}

export interface CreateInventoryItemData {
  type: 'medical' | 'non_medical'
  name: string
  code: string
  items_category_id: number
  unit_id: number
  limit: number
  company_name?: string
  license_number?: string
  license_date?: string
  license_url?: string
  description?: string
  is_active?: boolean
}

export interface UpdateInventoryItemData {
  type?: 'medical' | 'non_medical'
  name?: string
  code?: string
  items_category_id?: number
  unit_id?: number
  limit?: number
  company_name?: string
  license_number?: string
  license_date?: string
  license_url?: string
  description?: string
  is_active?: boolean
}

export interface CreateTransactionData {
  transaction_type: 'purchase' | 'usage' | 'adjustment' | 'supply'
  item_id: number
  quantity: number
  transaction_date: string
  reference?: string
  price?: number
  notes?: string
  procedure_item_id?: number
  supply_request_id?: number
}

export interface UpdateTransactionData {
  transaction_type?: 'purchase' | 'usage' | 'adjustment' | 'supply'
  item_id?: number
  quantity?: number
  transaction_date?: string
  reference?: string
  price?: number
  notes?: string
  procedure_item_id?: number
  supply_request_id?: number
}

export interface CreateSupplyRequestData {
  item_id: number
  quantity: number
  status: 'pending' | 'approved' | 'delivered' | 'rejected' | 'cancelled'
  type: 'manual' | 'automatic'
  notes?: string
}

export interface UpdateSupplyRequestData {
  item_id?: number
  quantity?: number
  notes?: string
}

export interface CreateProcedureItemData {
  procedure_id: number
  item_id: number
  quantity: number
}

export interface UpdateProcedureItemData {
  procedure_id?: number
  item_id?: number
  quantity?: number
}

// Inventory quantity update
export interface UpdateInventoryQuantityData {
  quantity: number
  reason: string
}

// Supply request status updates
export interface ApproveSupplyRequestData {
  // No additional data needed for approval
}

export interface DeliverSupplyRequestData {
  price?: number
  notes?: string
}

export interface RejectSupplyRequestData {
  reason: string
}

export interface CancelSupplyRequestData {
  reason: string
}

// Duplicate item data
export interface DuplicateItemData {
  name: string
  code: string
}

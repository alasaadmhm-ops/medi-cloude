export interface Offer {
  id: number
  name: string
  percentage?: number
  flat?: number
  from_date: string
  to_date: string
  procedure_id?: number
  items_category_id?: number
  item_id?: number
  active: boolean
  created_at: string
  updated_at: string
}

export interface CreateOfferData {
  name: string
  percentage?: number
  flat?: number
  from_date: string
  to_date: string
  procedure_id?: number
  items_category_id?: number
  item_id?: number
  active: boolean
}

export interface UpdateOfferData extends Partial<CreateOfferData> {
  active?: boolean
}

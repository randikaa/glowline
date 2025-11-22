export type UserRole = "admin" | "distributor"

export interface User {
  id: string
  email: string
  role: UserRole
  full_name: string | null
  created_at: string
}

export interface Product {
  id: string
  name: string
  price: number
  stock: number
  image_url: string | null
  created_at: string
  updated_at: string
}

export interface ProductVariant {
  id: string
  product_id: string
  weight: string
  price: number
  stock: number
  created_at: string
}

export interface Quotation {
  id: string
  distributor_id: string
  client_name: string
  client_address: string
  client_company: string
  client_mobile: string
  status: "pending" | "approved" | "rejected"
  discount: number
  total_amount: number | null
  created_at: string
  updated_at: string
}

export interface QuotationItem {
  id: string
  quotation_id: string
  product_id: string
  variant_id: string | null
  quantity: number
  price: number
  created_at: string
}

export interface Sale {
  id: string
  quotation_id: string
  distributor_id: string
  total_amount: number
  commission_amount: number
  sale_date: string
  created_at: string
}

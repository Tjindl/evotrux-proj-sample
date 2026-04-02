// ---------------------------------------------------------------------------
// API response shapes — no `any` types
// ---------------------------------------------------------------------------

export interface User {
  id: number;
  username: string;
  email: string;
  role: "shipper" | "carrier";
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

export interface Shipment {
  id: number;
  shipper: User;
  origin: string;
  destination: string;
  weight_kg: string; // DecimalField serialises as string
  status: "pending" | "active" | "delivered";
  created_at: string;
  payment: Payment | null;
}

export interface ShipmentDetail extends Shipment {
  quotes: Quote[];
}

export interface Quote {
  id: number;
  shipment: number;
  carrier: User;
  amount: string;
  submitted_at: string;
}

export interface Payment {
  id: number;
  shipment: number;
  amount: string;
  status: "unpaid" | "paid";
  paid_at: string | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  detail?: string;
  [field: string]: string | string[] | undefined;
}

export interface ShipmentCreatePayload {
  origin: string;
  destination: string;
  weight_kg: string;
}

export interface QuoteCreatePayload {
  shipment: number;
  amount: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  role: "shipper" | "carrier";
}

export interface LoginPayload {
  username: string;
  password: string;
}

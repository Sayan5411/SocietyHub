export interface User {
  id: string;
  phone: string;
  full_name: string;
  email?: string;
  role: UserRole;
  society_name?: string;
  tower?: string;
  flat_number?: string;
  is_verified: boolean;
  is_active: boolean;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export type UserRole =
  | 'resident'
  | 'supplier'
  | 'technician'
  | 'operations_staff'
  | 'society_admin'
  | 'super_admin';

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginRequest {
  phone: string;
  device_id?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  otp_sent: boolean;
  dev_otp?: string;
}

export interface OTPVerifyRequest {
  phone: string;
  otp: string;
  device_id?: string;
}

export interface OTPVerifyResponse {
  success: boolean;
  message: string;
  access_token?: string;
  refresh_token?: string;
  token_type: string;
  expires_in?: number;
  user?: User;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface Product {
  id: string;
  name: string;
  brand?: string;
  category: string;
  pack_size: string;
  unit: string;
  price: number;
  original_price?: number;
  image_url?: string;
  is_available: boolean;
  description?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;
  items: OrderItem[];
  total_amount: number;
  delivery_address: Address;
  delivery_slot?: DeliverySlot;
  payment_status: PaymentStatus;
  created_at: string;
  updated_at: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'procuring'
  | 'packed'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'pending'
  | 'initiated'
  | 'successful'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total_price: number;
}

export interface Address {
  id: string;
  society_name: string;
  tower?: string;
  flat_number: string;
  landmark?: string;
  is_default: boolean;
}

export interface DeliverySlot {
  id: string;
  start_time: string;
  end_time: string;
  date: string;
  is_available: boolean;
}

export interface ServiceCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  is_active: boolean;
}

export interface ServiceBooking {
  id: string;
  service_category_id: string;
  service_category_name: string;
  description: string;
  images: string[];
  preferred_date: string;
  preferred_time_slot: string;
  status: ServiceBookingStatus;
  technician?: Technician;
  quotation?: ServiceQuotation;
  created_at: string;
  updated_at: string;
}

export type ServiceBookingStatus =
  | 'requested'
  | 'under_review'
  | 'professional_assigned'
  | 'accepted'
  | 'appointment_confirmed'
  | 'technician_arrived'
  | 'inspection_completed'
  | 'quotation_submitted'
  | 'awaiting_approval'
  | 'work_in_progress'
  | 'completed'
  | 'cancelled';

export interface Technician {
  id: string;
  full_name: string;
  phone: string;
  skills: string[];
  rating: number;
  total_jobs: number;
}

export interface ServiceQuotation {
  id: string;
  booking_id: string;
  inspection_fee: number;
  labor_cost: number;
  parts_cost: number;
  total_cost: number;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface StickyNote {
  id: string;
  title: string;
  description: string;
  quantity: string;
  preferred_brand?: string;
  instructions?: string;
  images: string[];
  status: StickyNoteStatus;
  quotation?: Quotation;
  created_at: string;
  updated_at: string;
}

export type StickyNoteStatus =
  | 'submitted'
  | 'under_review'
  | 'supplier_search'
  | 'quotation_ready'
  | 'awaiting_customer_approval'
  | 'confirmed'
  | 'procured'
  | 'out_for_delivery'
  | 'completed'
  | 'unavailable'
  | 'cancelled';

export interface Quotation {
  id: string;
  sticky_note_id: string;
  items: QuotationItem[];
  total_amount: number;
  estimated_delivery_date: string;
  status: 'pending' | 'approved' | 'rejected' | 'partial';
  created_at: string;
  updated_at: string;
}

export interface QuotationItem {
  id: string;
  product_name: string;
  brand?: string;
  pack_size: string;
  unit: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  is_alternative: boolean;
  original_item_id?: string;
}

export interface SavedList {
  id: string;
  name: string;
  items: SavedListItem[];
  created_at: string;
  updated_at: string;
}

export interface SavedListItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit: string;
}

export interface ClusterResponse {
  id: string;
  name: string;
  code: string;
  city: string;
  state: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocietyResponse {
  id: string;
  cluster_id: string;
  name: string;
  display_name?: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  latitude?: number;
  longitude?: number;
  is_active: boolean;
  delivery_cutoff_time: string;
  delivery_start_time: string;
  delivery_end_time: string;
  created_at: string;
  updated_at: string;
}

export interface BuildingResponse {
  id: string;
  society_id: string;
  name: string;
  display_name?: string;
  address_line1?: string;
  floors: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FlatResponse {
  id: string;
  building_id: string;
  flat_number: string;
  floor: number;
  bhk?: number;
  area_sqft?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InvitationCodeResponse {
  id: string;
  society_id: string;
  code: string;
  flat_id?: string;
  created_by?: string;
  max_uses: number;
  used_count: number;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
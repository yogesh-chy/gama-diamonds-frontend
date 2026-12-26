import { apiClient } from "./client";
import type { ProductPriceRange } from "./products";

export interface AdminProduct {
  id: number;
  name: string;
  slug: string;
  sku: string;
  description: string;
  product_code?: string;
  internal_reference?: string;
  category: string;
  category_ref?: number | null;
  subcategory_ref?: number | null;
  subcategory?: string | null;
  base_price: string | number;
  discount_price: string | number | null;
  basePrice?: number;
  discountPrice?: number | null;
  price?: number | ProductPriceRange;
  pricing?: {
    basePrice?: string | number;
  };
  total_stock: number;
  totalStock?: number;
  inventory?: {
    totalStock?: number;
  };
  metal_type?: string | null;
  metal_karat?: string | null;
  diamond_cut?: string | null;

  ring_type?: string;
  ring_style?: string;
  ring_shape?: string;
  band_style?: string;
  band_fit?: string | null;
  band_width?: string;
  ring_profile?: string;
  ring_finish?: string;
  ring_thickness?: string;
  resizable?: string;

  earring_type?: string | null;
  earring_style?: string;
  closure_type?: string;
  drop_length?: string;
  earring_width?: string;
  earring_height?: string;

  necklace_type?: string;
  necklace_style?: string | null;
  chain_type?: string;
  chain_length?: string;
  pendant_included?: string;
  pendant_type?: string;
  pendant_shape?: string;
  pendant_height?: string;
  pendant_width?: string;
  pendant_depth?: string;
  chain_included?: string;
  clasp_type?: string;

  bracelet_type?: string | null;
  bracelet_style?: string;
  bracelet_length?: string;
  bracelet_width?: string;
  bracelet_thickness?: string;
  bangle_type?: string;
  inner_diameter?: string;
  bangle_width?: string;
  bangle_thickness?: string;
  opening_type?: string;
  bangle_size?: string;
  adjustable?: string;

  gemstone_included?: string;
  gemstone_type?: string;
  gemstone_shape?: string;
  gemstone_colour?: string;
  gemstone_carat_weight?: string | number | null;
  gemstone_count?: number | null;
  gemstone_origin?: string;

  height?: string;
  width?: string;
  length?: string;
  depth?: string;
  thickness?: string;
  weight?: string | number | null;

  // Dynamic Jewellery-Specific Dimensions
  ring_size?: string;
  inner_circumference?: string;
  top_height?: string;
  setting_height?: string;
  center_stone_length?: string;
  center_stone_width?: string;
  center_stone_depth?: string;

  chain_width?: string;
  chain_thickness?: string;
  extension_length?: string;
  clasp_dimensions?: string;

  link_length?: string;
  link_width?: string;
  charm_height?: string;
  charm_width?: string;

  earring_depth?: string;
  outer_diameter?: string;
  post_length?: string;
  post_thickness?: string;
  backing_dimensions?: string;

  finish?: string;
  customisation_available?: string;
  engraving_available?: string;
  engraving_character_limit?: number;
  engraving_instructions?: string;
  personalisation_available?: string;

  delivery_type?: string;
  estimated_delivery_time?: string;
  next_day_delivery_available?: string;
  made_to_order?: string;
  production_time?: string;
  shipping_weight?: string | number | null;

  gender?: string;
  occasion?: string;

  seo_title?: string;
  seoTitle?: string;
  seo_description?: string;
  seoDescription?: string;
  seo_keywords?: string;
  seoKeywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string;

  tax_percentage?: string | number;
  low_stock_threshold?: number;
  video_url?: string | null;
  videoUrl?: string | null;
  is_active: boolean;
  is_featured: boolean;
  thumbnail?: string | null;
  styles?: number[];
  stylesDetail?: Array<{ id: number; name: string; slug: string }>;
  collections?: number[];
  collectionsDetail?: Array<{ id: number; name: string; slug: string }>;
  related_products?: number[];
  diamond_type?: number | null;
  diamondTypeDetail?: { id: number; name: string; slug: string } | null;
  brand?: number | null;
  brandDetail?: { id: number; name: string; slug: string } | null;
  diamond_spec?: {
    diamond_origin?: string;
    diamond_shape?: string;
    carat_weight?: string | number;
    center_carat_weight?: string | number | null;
    side_carat_weight?: string | number | null;
    total_carat_weight?: string | number | null;
    number_of_diamonds?: number | null;
    diamond_value?: string | number | null;
    cut_grade?: string | null;
    colour_grade?: string | null;
    clarity_grade?: string | null;
    polish?: string;
    symmetry?: string;
    fluorescence?: string;
    certification_lab?: string;
    certificate_number?: string;
    certificate_url?: string;
  } | null;
  images?: Array<{ id?: number; url: string; publicId?: string; isPrimary?: boolean }>;
  variants?: Array<{
    id?: number;
    sku?: string;
    metal_type?: string;
    metal_karat?: string;
    metal_weight_grams?: string | number | null;
    use_dynamic_pricing?: boolean;
    making_charge?: string | number;
    stone_price?: string | number;
    margin_percent?: string | number;
    price_breakdown?: {
      is_dynamic: boolean;
      metal_weight_grams: number;
      rate_per_gram: number;
      metal_cost: number;
      stone_price: number;
      making_charge: number;
      margin_percent: number;
      total: number;
    } | null;
    size?: string;
    length?: string;
    bangle_size?: string;
    price?: string | number | null;
    compare_at_price?: string | number | null;
    cost_price?: string | number | null;
    stock?: number;
    low_stock_threshold?: number;
    track_inventory?: boolean;
    allow_backorder?: boolean;
    availability?: string;
    is_active?: boolean;
    is_default?: boolean;
    isDefault?: boolean;
    images?: Array<{ id?: number; url: string; publicId?: string; isPrimary?: boolean }>;
  }>;
  sizes?: Array<{ id?: number; size: string; stock: number }>;
  created_at: string;
  updated_at: string;
}

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  subcategories?: AdminSubcategory[];
  created_at?: string;
}

export interface AdminSubcategory {
  id: number;
  category: number;
  category_name?: string;
  name: string;
  slug: string;
  created_at?: string;
}

export interface AdminTaxonomyItem {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export interface AdminOrderItem {
  id: number;
  product: number | null;
  product_name: string;
  product_sku: string;
  product_price: string;
  size: string;
  quantity: number;
  line_total: string;
}

export interface AdminOrder {
  id: number;
  user_id: number;
  user_email: string;
  status: string;
  subtotal: string;
  tax_amount: string;
  total_amount: string;
  address_full_name: string;
  address_phone_number: string;
  address_street: string;
  address_city: string;
  address_state: string;
  address_postal_code: string;
  address_country: string;
  razorpay_order_id: string;
  reservation_expires_at: string | null;
  items: AdminOrderItem[];
  created_at: string;
  updated_at: string;
}

export interface AdminCartItem {
  id: number;
  product: number;
  product_detail?: {
    id: number;
    name: string;
    slug: string;
    sku: string;
    image_url: string | null;
    is_active: boolean;
  };
  size: string;
  quantity: number;
  unit_price: string;
  line_total: string;
}

export interface AdminCart {
  id: number;
  user_id: number;
  user_email: string;
  items: AdminCartItem[];
  total_amount: string;
  total_items: number;
  created_at: string;
  updated_at: string;
}

export interface MetalRatesData {
  success?: boolean;
  currency: string;
  gold_per_gram: Record<string, number>;
  platinum_950_per_gram: number;
  silver_925_per_gram: number;
  gold_markup_percent: number;
  auto_sync_enabled: boolean;
  sync_interval_minutes: number;
  last_synced_at: string | null;
  last_sync_source: string;
  dynamic_variants_count?: number;
  recalculated_variants?: number;
}

export interface AdminUser {
  id: number;
  email: string;
  phone_number: string;
  is_staff: boolean;
  is_email_verified: boolean;
  created_at: string;
  orders_count?: number;
}

type ApiQueryParams = Record<string, string | number | boolean | null | undefined>;

function normalizeListResponse<T>(response: { data?: unknown }): T[] {
  const payload = response?.data;

  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.results)) return record.results as T[];
    if (Array.isArray(record.data)) return record.data as T[];
  }

  return [];
}

export const adminApi = {
  // --- Products ---
  getProducts: (params?: ApiQueryParams) =>
    apiClient.get<{ success: boolean; data: AdminProduct[]; pagination?: unknown }> ("/products/", { params }),

  getProduct: (id: number | string) =>
    apiClient.get<AdminProduct>(`/products/${id}/`),
  
  createProduct: (payload: Partial<AdminProduct>) =>
    apiClient.post<AdminProduct>("/products/", payload),

  updateProduct: (id: number, payload: Partial<AdminProduct>) =>
    apiClient.patch<AdminProduct>(`/products/${id}/`, payload),

  deleteProduct: (id: number) =>
    apiClient.delete(`/products/${id}/`),

  uploadMedia: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post<{ success: boolean; url: string; media_type: "image" | "video"; filename: string }>(
      "/products/upload/",
      formData
    );
  },

  // --- Bulk Operations ---
  bulkImportProducts: async (file: File, mediaZip?: File | null) => {
    const formData = new FormData();
    formData.append("file", file);
    if (mediaZip) {
      formData.append("media_zip", mediaZip);
    }
    return apiClient.post<{
      success: boolean;
      created: number;
      updated: number;
      variants_created: number;
      images_uploaded: number;
      errors: string[];
      warnings: string[];
    }>("/products/bulk-import/", formData);
  },

  exportProductsExcel: async () => {
    const response = await apiClient.get("/products/bulk-export/", {
      responseType: "blob",
    });
    return response.data;
  },

  downloadTemplate: async (format: "xlsx" | "csv" = "xlsx") => {
    const response = await apiClient.get(`/products/download-template/?format=${format}`, {
      responseType: "blob",
    });
    return response.data;
  },

  // --- Categories & Subcategories ---
  getCategories: async () => {
    const res = await apiClient.get("/products/categories/");
    return { ...res, data: normalizeListResponse<AdminCategory>(res) };
  },

  createCategory: (payload: { name: string; slug?: string; description?: string }) =>
    apiClient.post<AdminCategory>("/products/categories/", payload),

  updateCategory: (id: number, payload: Partial<{ name: string; slug: string; description: string }>) =>
    apiClient.patch<AdminCategory>(`/products/categories/${id}/`, payload),

  deleteCategory: (id: number) =>
    apiClient.delete(`/products/categories/${id}/`),

  getSubcategories: async () => {
    const res = await apiClient.get("/products/subcategories/");
    return { ...res, data: normalizeListResponse<AdminSubcategory>(res) };
  },

  createSubcategory: (payload: { category: number; name: string; slug?: string }) =>
    apiClient.post<AdminSubcategory>("/products/subcategories/", payload),

  updateSubcategory: (id: number, payload: Partial<{ category: number; name: string; slug: string }>) =>
    apiClient.patch<AdminSubcategory>(`/products/subcategories/${id}/`, payload),

  deleteSubcategory: (id: number) =>
    apiClient.delete(`/products/subcategories/${id}/`),

  // --- Taxonomies (Styles, Diamond Types, Brands, Collections) ---
  getStyles: async () => {
    const res = await apiClient.get("/products/styles/");
    return { ...res, data: normalizeListResponse<AdminTaxonomyItem>(res) };
  },
  createStyle: (payload: { name: string; slug?: string }) => apiClient.post<AdminTaxonomyItem>("/products/styles/", payload),
  deleteStyle: (id: number) => apiClient.delete(`/products/styles/${id}/`),

  getDiamondTypes: async () => {
    const res = await apiClient.get("/products/diamond-types/");
    return { ...res, data: normalizeListResponse<AdminTaxonomyItem>(res) };
  },
  createDiamondType: (payload: { name: string; slug?: string }) => apiClient.post<AdminTaxonomyItem>("/products/diamond-types/", payload),
  deleteDiamondType: (id: number) => apiClient.delete(`/products/diamond-types/${id}/`),

  getBrands: async () => {
    const res = await apiClient.get("/products/brands/");
    return { ...res, data: normalizeListResponse<AdminTaxonomyItem>(res) };
  },
  createBrand: (payload: { name: string; slug?: string }) => apiClient.post<AdminTaxonomyItem>("/products/brands/", payload),
  deleteBrand: (id: number) => apiClient.delete(`/products/brands/${id}/`),

  getCollections: async () => {
    const res = await apiClient.get("/products/collections/");
    return { ...res, data: normalizeListResponse<AdminTaxonomyItem>(res) };
  },
  createCollection: (payload: { name: string; slug?: string; description?: string }) => apiClient.post<AdminTaxonomyItem>("/products/collections/", payload),
  deleteCollection: (id: number) => apiClient.delete(`/products/collections/${id}/`),

  // --- Orders ---
  getOrders: (params?: { status?: string; search?: string }) =>
    apiClient.get<{ count: number; results: AdminOrder[] } | AdminOrder[]>("/orders/", { params }),

  updateOrderStatus: (id: number, status: string) =>
    apiClient.patch<AdminOrder>(`/orders/${id}/`, { status }),

  // --- Carts ---
  getCarts: (params?: { search?: string }) =>
    apiClient.get<{ count: number; results: AdminCart[] } | AdminCart[]>("/orders/admin/carts/", { params }),

  // --- Users ---
  getUsers: (params?: { search?: string }) =>
    apiClient.get<{ count: number; results: AdminUser[] } | AdminUser[]>("/auth/admin/users/", { params }),

  updateUser: (id: number, payload: Partial<{ is_staff: boolean; phone_number: string }>) =>
    apiClient.patch<AdminUser>(`/auth/admin/users/${id}/`, payload),

  // --- Metal Rates & Dynamic Gold Pricing ---
  getMetalRates: (refresh = false) =>
    apiClient.get<MetalRatesData>(`/products/metal-rates/${refresh ? "?refresh=1" : ""}`),

  updateMetalRates: (payload: Partial<{
    gold_24k_per_gram: number | string;
    platinum_950_per_gram: number | string;
    silver_925_per_gram: number | string;
    gold_markup_percent: number | string;
    auto_sync_enabled: boolean;
    sync_interval_minutes: number;
    currency: string;
  }>) => apiClient.patch<MetalRatesData>("/products/metal-rates/", payload),

  syncMetalRates: () =>
    apiClient.post<MetalRatesData>("/products/metal-rates/sync/", {}),
};

export interface PrintifyShop {
  id: number;
  title: string;
  sales_channel: string;
}

export interface PrintifyBlueprint {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
}

export interface PrintifyVariant {
  id: number;
  title: string;
  price: number;
  is_enabled: boolean;
}

export interface PrintifyImage {
  id: string;
  src: string;
  variant_ids: number[];
  position?: string;
  is_default?: boolean;
}

export interface PrintifyProviderLocation {
  city: string;
  country: string;
}

export interface PrintifyProvider {
  id: number;
  title: string;
  location?: PrintifyProviderLocation;
  description?: string;
  website?: string;
  phone?: string;
  email?: string;
}

export interface PrintifyBlueprintDetails {
  id: number;
  title: string;
  brand: string;
  model: string;
  images: string[];
  print_providers: PrintifyProvider[];
}

export interface PrintifyProduct {
  id: string;
  title: string;
  description: string;
  blueprint_id: number;
  print_provider_id: number;
  variants: PrintifyVariant[];
  images: PrintifyImage[];
  created_at: string;
  updated_at: string;
  visible: boolean;
}

export interface PrintifyProductDetails {
  id: string;
  title: string;
  description: string;
  blueprint_id: number;
  print_provider_id: number;
  variants: PrintifyVariant[];
  images: PrintifyImage[];
  mockups: PrintifyImage[];
  created_at: string;
  updated_at: string;
  visible: boolean;
}

export interface PrintifyUpload {
  id: string;
  file_name: string;
  height: number;
  width: number;
  size: number;
  mime_type: string;
  preview_url: string;
  upload_time: string;
} 
export type ProductStatus = 'ACTIVE' | 'DEPRECATED';

export type RenewalStrategy =
| "EXTEND_IN_PLACE"
| "NEW_KEY_OVERLAP"
| "NEW_KEY_IMMEDIATE"; 

export type FeatureType = "BOOLEAN" | "INTEGER" | "STRING"; 

export interface Product {
  id: string;
  name: string;
  slug: string;
  version: string;
  status: ProductStatus;
  renewalStrategy: RenewalStrategy;
  heartbeatInterval: number;
  offlineGraceWindow: number;
}

export interface Feature {
  id: string;
  productId: string;
  key: string;
  label: string;
  type: FeatureType;
  defaultValue: string | number | boolean | null;
}

export interface Plan {
  id: string;
  productId: string;
  name: string;
  tier: string;
  priceAnnual: number;
  currency: string;
  seatMin: number;
  seatMax: number | null; // null represents unlimited 
  activeFlag: boolean;
}

export interface PlanFeature {
  planId: string;
  featureId: string;
  grantedValue: string | number | boolean;
}

export interface AddOnModule {
  id: string;
  productId: string;
  name: string;
  slug: string;
  priceAnnual: number;
}

export interface AddOnModuleFeature {
  addonId: string;
  featureId: string;
  grantedValue: string | number | boolean;
}

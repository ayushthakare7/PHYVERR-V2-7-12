export type ServiceMode = "all" | "nearby" | "online";

export interface ServicePackage {
  id: string;
  type: string;
  name: string;
  description?: string | null;
  price: number;
  deliveryTime?: number;
  deliveryTimeUnit?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryId: string;
  subcategory: string;
  subcategoryId: string;
  provider: string;
  providerTitle?: string;
  providerBio?: string;
  location: string;
  distanceKm: number | null;
  price: number | null;
  pricingType: "FIXED" | "VARIABLE";
  rating: number | null;
  reviews: number;
  image: string | null;
  avatar: string | null;
  mode: "nearby" | "online";
  serviceType: "PHYSICAL" | "REMOTE";
  badge?: string;
  packages: ServicePackage[];
  tags: string[];
  kycStatus?: string;
}

export interface MarketplaceCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  serviceType: "PHYSICAL" | "REMOTE";
  subcategories: Array<{ id: string; name: string; slug: string; isActive: boolean }>;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

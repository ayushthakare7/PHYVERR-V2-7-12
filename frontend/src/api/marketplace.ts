import { api } from "../lib/api";
import type { ApiEnvelope, MarketplaceCategory, Service } from "../types/service";

interface RawPackage {
  id: string;
  type: string;
  name: string;
  description?: string | null;
  price: string | number;
  deliveryTime?: number;
  deliveryTimeUnit?: string;
}

interface RawService {
  id: string;
  title: string;
  description: string;
  serviceType: "PHYSICAL" | "REMOTE";
  pricingType: "FIXED" | "VARIABLE";
  category: { id: string; name: string; slug: string };
  subcategory: { id: string; name: string; slug: string };
  provider: {
    id: string;
    displayName?: string | null;
    title?: string | null;
    bio?: string | null;
    profileImage?: string | null;
    kycStatus?: string;
  };
  location?: {
    city?: string | null;
    state?: string | null;
    country?: string | null;
  } | null;
  distanceKm?: number | null;
  averageRating?: number | null;
  reviewCount?: number;
  packages?: RawPackage[];
  tags?: Array<{ tag: { name: string } }>;
  gallery?: Array<{ url: string; title?: string | null }>;
}

export interface ServiceSearchParams {
  search?: string;
  categoryId?: string;
  subcategoryId?: string;
  serviceType?: "PHYSICAL" | "REMOTE";
  latitude?: number;
  longitude?: number;
}

export async function fetchCategories(): Promise<MarketplaceCategory[]> {
  const response = await api.get<ApiEnvelope<MarketplaceCategory[]>>("/categories");
  return response.data.data;
}

export async function fetchServices(params: ServiceSearchParams): Promise<Service[]> {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.categoryId) query.set("categoryId", params.categoryId);
  if (params.subcategoryId) query.set("subcategoryId", params.subcategoryId);
  if (params.serviceType) query.set("serviceType", params.serviceType);
  if (params.latitude !== undefined && params.longitude !== undefined) {
    query.set("latitude", String(params.latitude));
    query.set("longitude", String(params.longitude));
  }

  const response = await api.get<ApiEnvelope<{ services: RawService[] }>>(
    `/services/public${query.size ? `?${query.toString()}` : ""}`,
  );

  return response.data.data.services.map((item) => {
    const packages = (item.packages ?? []).map((pkg) => ({
      ...pkg,
      price: Number(pkg.price),
    }));
    const prices = packages.map((pkg) => pkg.price).filter(Number.isFinite);
    const locationParts = [item.location?.city, item.location?.state].filter(Boolean);
    const location = item.serviceType === "REMOTE"
      ? "Available online"
      : item.distanceKm != null
        ? `${item.distanceKm.toFixed(1)} km away`
        : locationParts.join(", ") || "Within provider's service area";

    return {
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category?.name ?? "Services",
      categoryId: item.category?.id ?? "",
      subcategory: item.subcategory?.name ?? "",
      subcategoryId: item.subcategory?.id ?? "",
      provider: item.provider?.displayName || item.provider?.title || "Service provider",
      providerTitle: item.provider?.title || undefined,
      providerBio: item.provider?.bio || undefined,
      location,
      distanceKm: item.distanceKm ?? null,
      price: prices.length ? Math.min(...prices) : null,
      pricingType: item.pricingType,
      rating: item.averageRating ?? null,
      reviews: item.reviewCount ?? 0,
      image: item.gallery?.[0]?.url ?? null,
      avatar: item.provider?.profileImage ?? null,
      mode: item.serviceType === "REMOTE" ? "online" : "nearby",
      serviceType: item.serviceType,
      packages,
      tags: (item.tags ?? []).map((tag) => tag.tag.name),
      kycStatus: item.provider?.kycStatus,
    };
  });
}

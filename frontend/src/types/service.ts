export type ServiceMode = "all" | "nearby" | "online";

export interface Service {
  id: string;
  title: string;
  category: string;
  provider: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  avatar: string;
  mode: "nearby" | "online";
  badge?: string;
}
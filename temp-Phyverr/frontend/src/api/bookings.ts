import { api } from "../lib/api";
import type { ApiEnvelope } from "../types/service";

export interface CreateBookingInput {
  packageId: string;
  scheduledAt?: string;
  clientNotes?: string;
}

export interface CreatedBooking {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string | number;
  currency: string;
}

export async function createBookingRequest(serviceId: string, input: CreateBookingInput) {
  const response = await api.post<ApiEnvelope<{ order: CreatedBooking }>>(
    `/order/services/${encodeURIComponent(serviceId)}/book`,
    input,
  );
  return response.data.data.order;
}

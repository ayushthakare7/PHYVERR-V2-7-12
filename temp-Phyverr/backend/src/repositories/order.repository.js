import prisma from "../db.js";

/**
 * Get everything required to validate a booking.
 */
export const findServiceForBooking = async (serviceId) => {
  return prisma.service.findUnique({
    where: {
      id: serviceId,
    },

    include: {
      provider: true,

      location: true,

      packages: true,

      availability: true,

      requirements: {
        orderBy: {
          sortOrder: "asc",
        },
      },
    },
  });
};


/**
 * Get client profile and saved location.
 */
export const findClientProfileForBooking = async (userId) => {
  return prisma.clientProfile.findUnique({
    where: {
      userId,
    },

    include: {
      location: true,
    },
  });
};


/**
 * Create the Order.
 *
 * Requirement answers should be added here
 * only after matching the exact
 * OrderRequirementAnswer schema.
 */
export const createOrder = async (data) => {
  return prisma.order.create({
    data: {
      orderNumber: data.orderNumber,

      clientId: data.clientId,

      providerId: data.providerId,

      serviceId: data.serviceId,

      packageId: data.packageId,

      source: "SERVICE_BOOKING",

      status: "PENDING_PROVIDER_APPROVAL",

      baseAmount: data.baseAmount,

      inspectionFee: data.inspectionFee,

      discountAmount: data.discountAmount,

      taxAmount: data.taxAmount,

      platformFee: data.platformFee,

      totalAmount: data.totalAmount,

      currency: data.currency,

      clientNotes: data.clientNotes,

      scheduledAt: data.scheduledAt,
    },

    include: {
      service: true,

      package: true,

      requirementAnswers: true,
    },
  });
};


/**
 * Get a client-owned order.
 */
export const findOrderByIdForClient = async (
  orderId,
  clientId
) => {
  return prisma.order.findFirst({
    where: {
      id: orderId,

      clientId,
    },

    include: {
      service: true,

      package: true,

      requirementAnswers: true,

      payments: true,
    },
  });
};
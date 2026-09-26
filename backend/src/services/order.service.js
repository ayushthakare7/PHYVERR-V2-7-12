import * as orderRepository from "../repositories/order.repository.js";


const generateOrderNumber = () => {
  return `PHY-${Date.now()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
};


/**
 * Calculate distance in kilometers.
 */
const calculateDistanceKm = (
  latitude1,
  longitude1,
  latitude2,
  longitude2
) => {
  const earthRadiusKm = 6371;

  const lat1 = Number(latitude1);
  const lon1 = Number(longitude1);

  const lat2 = Number(latitude2);
  const lon2 = Number(longitude2);

  const dLat =
    ((lat2 - lat1) * Math.PI) / 180;

  const dLon =
    ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  const c =
    2 *
    Math.atan2(
      Math.sqrt(a),
      Math.sqrt(1 - a)
    );

  return earthRadiusKm * c;
};


/**
 * Validate physical-service location.
 */
const validateServiceLocation = (
  service,
  clientProfile
) => {
  if (service.serviceType !== "PHYSICAL") {
    return;
  }

  if (!clientProfile?.location) {
    throw new Error(
      "Client location is required for physical services"
    );
  }

  if (!service.location) {
    throw new Error(
      "Service location is not configured"
    );
  }

  const distance = calculateDistanceKm(
    clientProfile.location.latitude,
    clientProfile.location.longitude,
    service.location.latitude,
    service.location.longitude
  );

  const radius = Number(
    service.location.serviceRadiusKm
  );

  if (distance > radius) {
    throw new Error(
      `Service is not available at your location`
    );
  }
};


/**
 * Validate selected package.
 */
const validatePackage = (
  service,
  packageId
) => {
  if (!packageId) {
    throw new Error(
      "Package is required"
    );
  }

  const selectedPackage =
    service.packages.find(
      (item) =>
        item.id === packageId &&
        item.isActive
    );

  if (!selectedPackage) {
    throw new Error(
      "Selected package is invalid or inactive"
    );
  }

  return selectedPackage;
};


/**
 * Validate service availability.
 */
const validateAvailability = (
  service,
  scheduledAt
) => {
  const availability =
    service.availability?.filter(
      (item) => item.isAvailable
    ) || [];

  if (availability.length === 0) {
    throw new Error(
      "Service is currently unavailable"
    );
  }


  /**
   * ALWAYS
   */
  if (
    availability.some(
      (item) => item.type === "ALWAYS"
    )
  ) {
    return;
  }


  /**
   * ON_REQUEST
   */
  if (
    availability.some(
      (item) => item.type === "ON_REQUEST"
    )
  ) {
    if (!scheduledAt) {
      throw new Error(
        "Scheduled time is required"
      );
    }

    return;
  }


  /**
   * SCHEDULED
   */
  if (!scheduledAt) {
    throw new Error(
      "Scheduled time is required"
    );
  }

  const date = new Date(scheduledAt);

  if (Number.isNaN(date.getTime())) {
    throw new Error(
      "Invalid scheduled time"
    );
  }

  const dayOfWeek = date.getDay();

  const currentMinutes =
    date.getHours() * 60 +
    date.getMinutes();


  const matchingRule =
    availability.find((item) => {
      if (
        item.type !== "SCHEDULED" ||
        item.dayOfWeek !== dayOfWeek
      ) {
        return false;
      }

      if (
        !item.startTime ||
        !item.endTime
      ) {
        return false;
      }

      const [
        startHour,
        startMinute,
      ] = item.startTime
        .split(":")
        .map(Number);

      const [
        endHour,
        endMinute,
      ] = item.endTime
        .split(":")
        .map(Number);

      const startMinutes =
        startHour * 60 + startMinute;

      const endMinutes =
        endHour * 60 + endMinute;

      return (
        currentMinutes >= startMinutes &&
        currentMinutes <= endMinutes
      );
    });

  if (!matchingRule) {
    throw new Error(
      "Selected time is outside the provider's availability"
    );
  }
};


/**
 * Create client booking.
 */
export const createOrder = async (
  userId,
  serviceId,
  data
) => {
  /**
   * 1. Find service.
   */
  const service =
    await orderRepository.findServiceForBooking(
      serviceId
    );

  if (!service) {
    throw new Error(
      "Service not found"
    );
  }


  /**
   * 2. Service must be approved.
   */
  if (
    service.approvalStatus !== "AVAILABLE"
  ) {
    throw new Error(
      "This service is not available for booking"
    );
  }


  /**
   * 3. Service must currently be available.
   */
  if (
    service.availabilityStatus !== "AVAILABLE"
  ) {
    throw new Error(
      "This service is currently unavailable"
    );
  }


  /**
   * 4. Provider cannot book own service.
   */
  if (
    service.provider.userId === userId
  ) {
    throw new Error(
      "You cannot book your own service"
    );
  }


  /**
   * 5. Get client profile.
   */
  const clientProfile =
    await orderRepository.findClientProfileForBooking(
      userId
    );

  if (!clientProfile) {
    throw new Error(
      "Client profile not found"
    );
  }


  /**
   * 6. Physical location validation.
   */
  validateServiceLocation(
    service,
    clientProfile
  );


  /**
   * 7. Package validation.
   */
  const selectedPackage =
    validatePackage(
      service,
      data.packageId
    );


  /**
   * 8. Scheduled time.
   */
  const scheduledAt = data.scheduledAt
    ? new Date(data.scheduledAt)
    : null;

  validateAvailability(
    service,
    scheduledAt
  );


  /**
   * 9. Price snapshot.
   */
  const baseAmount =
    Number(selectedPackage.price);

  const inspectionFee = 0;

  const discountAmount = 0;

  const taxAmount = 0;

  const platformFee = 0;

  const totalAmount =
    baseAmount +
    inspectionFee -
    discountAmount +
    taxAmount +
    platformFee;


  /**
   * 10. Create Order.
   *
   * providerId is User.id,
   * NOT ServiceProviderProfile.id.
   */
  const order =
    await orderRepository.createOrder({
      orderNumber:
        generateOrderNumber(),

      clientId: userId,

      providerId:
        service.provider.userId,

      serviceId: service.id,

      packageId:
        selectedPackage.id,

      baseAmount,

      inspectionFee,

      discountAmount,

      taxAmount,

      platformFee,

      totalAmount,

      currency: "INR",

      clientNotes:
        data.clientNotes,

      scheduledAt,
    });


  return order;
};


/**
 * Get client order.
 */
export const getClientOrder = async (
  userId,
  orderId
) => {
  const order =
    await orderRepository.findOrderByIdForClient(
      orderId,
      userId
    );

  if (!order) {
    throw new Error(
      "Order not found"
    );
  }

  return order;
};
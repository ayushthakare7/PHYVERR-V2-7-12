import prisma from "../db.js";


export const createPayment = async (
  data
) => {
  return prisma.payment.create({
    data,
  });
};


export const findPaymentById = async (
  paymentId
) => {
  return prisma.payment.findUnique({
    where: {
      id: paymentId,
    },
  });
};


export const findPaymentByGatewayOrderId =
  async (gatewayOrderId) => {
    return prisma.payment.findFirst({
      where: {
        gatewayOrderId,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  };


export const findPaymentByIdempotencyKey =
  async (idempotencyKey) => {
    return prisma.payment.findUnique({
      where: {
        idempotencyKey,
      },
    });
  };


export const findSuccessfulPaymentByOrderId =
  async (orderId) => {
    return prisma.payment.findFirst({
      where: {
        orderId,

        status: "SUCCESS",
      },

      orderBy: {
        paidAt: "desc",
      },
    });
  };


export const updatePayment = async (
  paymentId,
  data
) => {
  return prisma.payment.update({
    where: {
      id: paymentId,
    },

    data,
  });
};


export const findPaymentsByUserId =
  async (userId) => {
    return prisma.payment.findMany({
      where: {
        userId,
      },

      orderBy: {
        createdAt: "desc",
      },
    });
  };
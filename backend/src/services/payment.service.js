import crypto from "crypto";

import prisma from "../db.js";

import * as paymentRepository
  from "../repositories/payment.repository.js";

import {
  createCashfreeOrder,
  getCashfreeOrder,
  getCashfreePayments,
} from "../utils/cashfree.js";


/**
 * Create payment for an existing order
 */
export const createOrderPayment = async ({
  userId,
  orderId,
  idempotencyKey,
}) => {

  /**
   * ----------------------------------------
   * 1. Idempotency check
   * ----------------------------------------
   */

  const existingPayment =
    await paymentRepository
      .findPaymentByIdempotencyKey(
        idempotencyKey
      );


  if (existingPayment) {

    if (
      existingPayment.userId !== userId
    ) {
      throw new Error(
        "Invalid idempotency key"
      );
    }


    return {
      paymentId:
        existingPayment.id,

      orderId:
        existingPayment.gatewayOrderId,

      paymentSessionId:
        existingPayment.gatewaySessionId,

      amount:
        existingPayment.amount,

      currency:
        existingPayment.currency,

      status:
        existingPayment.status,
    };
  }


  /**
   * ----------------------------------------
   * 2. Get Order
   * ----------------------------------------
   */

  const order =
    await prisma.order.findUnique({
      where: {
        id: orderId,
      },

      include: {
        client: true,
        service: true,
      },
    });


  if (!order) {
    throw new Error(
      "Order not found"
    );
  }


  /**
   * ----------------------------------------
   * 3. Verify client
   * ----------------------------------------
   */

  if (
    order.clientId !== userId
  ) {
    throw new Error(
      "You are not authorized to pay for this order"
    );
  }


  /**
   * ----------------------------------------
   * 4. Prevent duplicate successful payment
   * ----------------------------------------
   */

  const successfulPayment =
    await paymentRepository
      .findSuccessfulPaymentByOrderId(
        order.id
      );


  if (successfulPayment) {
    throw new Error(
      "This order has already been paid"
    );
  }


  /**
   * ----------------------------------------
   * 5. Validate amount
   * ----------------------------------------
   */

  if (
    !order.totalAmount ||
    Number(order.totalAmount) <= 0
  ) {
    throw new Error(
      "Invalid order amount"
    );
  }


  /**
   * ----------------------------------------
   * 6. Generate Cashfree order ID
   * ----------------------------------------
   */

  const gatewayOrderId =
    `PHYVERR_${Date.now()}_${crypto
      .randomBytes(4)
      .toString("hex")}`;


  /**
   * ----------------------------------------
   * 7. Create Cashfree order
   * ----------------------------------------
   */

  const cashfreeOrder =
    await createCashfreeOrder({
      orderId:
        gatewayOrderId,

      amount:
        order.totalAmount,

      currency:
        order.currency,

      customerId:
        order.clientId,

      customerName:
        order.client?.name ||
        "PHYVERR Client",

      customerEmail:
        order.client?.email,

      customerPhone:
        order.client?.phone,

      idempotencyKey,
    });


  /**
   * ----------------------------------------
   * 8. Create local Payment
   * ----------------------------------------
   */

  const payment =
    await paymentRepository
      .createPayment({

        orderId:
          order.id,

        userId:
          userId,

        purpose:
          "ORDER_PAYMENT",

        status:
          "PENDING",

        amount:
          order.totalAmount,

        currency:
          order.currency,

        gateway:
          "CASHFREE",

        gatewayOrderId:
          cashfreeOrder.order_id,

        gatewaySessionId:
          cashfreeOrder.payment_session_id,

        idempotencyKey,
      });


  /**
   * ----------------------------------------
   * 9. Return checkout data
   * ----------------------------------------
   */

  return {
    paymentId:
      payment.id,

    orderId:
      payment.gatewayOrderId,

    paymentSessionId:
      payment.gatewaySessionId,

    amount:
      payment.amount,

    currency:
      payment.currency,

    status:
      payment.status,
  };
};


/**
 * Get payment status
 */
export const getPaymentStatus = async ({
  userId,
  paymentId,
}) => {

  const payment =
    await paymentRepository
      .findPaymentById(
        paymentId
      );


  if (!payment) {
    throw new Error(
      "Payment not found"
    );
  }


  if (
    payment.userId !== userId
  ) {
    throw new Error(
      "You are not authorized to view this payment"
    );
  }


  /**
   * Ask Cashfree for latest status
   * when payment belongs to Cashfree.
   */

  if (
    payment.gateway ===
    "CASHFREE" &&
    payment.gatewayOrderId
  ) {
    const cashfreeOrder =
      await getCashfreeOrder(
        payment.gatewayOrderId
      );


    const cashfreeStatus =
      cashfreeOrder.order_status;


    if (
      cashfreeStatus ===
      "PAID" &&
      payment.status !==
      "SUCCESS"
    ) {

      return updatePaymentSuccess({
        gatewayOrderId:
          payment.gatewayOrderId,
      });
    }
  }


  return payment;
};


/**
 * Handle successful payment
 */
export const updatePaymentSuccess =
  async ({
    gatewayOrderId,
    gatewayPaymentId,
    method,
  }) => {

    const payment =
      await paymentRepository
        .findPaymentByGatewayOrderId(
          gatewayOrderId
        );


    if (!payment) {
      throw new Error(
        "Payment not found"
      );
    }


    /**
     * Never downgrade SUCCESS
     */
    if (
      payment.status ===
      "SUCCESS"
    ) {
      return payment;
    }


    return paymentRepository
      .updatePayment(
        payment.id,
        {
          status:
            "SUCCESS",

          gatewayPaymentId:
            gatewayPaymentId ||
            payment.gatewayPaymentId,

          method:
            method ||
            payment.method ||
            "OTHER",

          paidAt:
            new Date(),

          failureReason:
            null,
        }
      );
  };


/**
 * Handle failed payment
 */
export const updatePaymentFailed =
  async ({
    gatewayOrderId,
    gatewayPaymentId,
    failureReason,
  }) => {

    const payment =
      await paymentRepository
        .findPaymentByGatewayOrderId(
          gatewayOrderId
        );


    if (!payment) {
      throw new Error(
        "Payment not found"
      );
    }


    /**
     * Never downgrade a successful payment
     */
    if (
      payment.status ===
      "SUCCESS"
    ) {
      return payment;
    }


    return paymentRepository
      .updatePayment(
        payment.id,
        {
          status:
            "FAILED",

          gatewayPaymentId:
            gatewayPaymentId ||
            payment.gatewayPaymentId,

          failureReason:
            failureReason ||
            "Cashfree payment failed",
        }
      );
  };


/**
 * Handle webhook payment status
 */
export const processCashfreeWebhook =
  async (payload) => {

    const paymentData =
      payload?.data?.payment;

    const orderData =
      payload?.data?.order;


    const gatewayOrderId =
      orderData?.order_id;


    if (!gatewayOrderId) {
      throw new Error(
        "Cashfree order ID missing"
      );
    }


    const paymentStatus =
      paymentData?.payment_status;


    const gatewayPaymentId =
      paymentData?.cf_payment_id;


    if (
      paymentStatus ===
      "SUCCESS"
    ) {

      return updatePaymentSuccess({
        gatewayOrderId,

        gatewayPaymentId,

        method:
          mapPaymentMethod(
            paymentData
          ),
      });
    }


    if (
      paymentStatus ===
      "FAILED"
    ) {

      return updatePaymentFailed({
        gatewayOrderId,

        gatewayPaymentId,

        failureReason:
          paymentData?.payment_message,
      });
    }


    /**
     * PROCESSING / PENDING
     */
    const payment =
      await paymentRepository
        .findPaymentByGatewayOrderId(
          gatewayOrderId
        );


    if (!payment) {
      throw new Error(
        "Payment not found"
      );
    }


    if (
      payment.status ===
      "SUCCESS"
    ) {
      return payment;
    }


    return paymentRepository
      .updatePayment(
        payment.id,
        {
          status:
            "PROCESSING",

          gatewayPaymentId:
            gatewayPaymentId ||
            payment.gatewayPaymentId,

          method:
            mapPaymentMethod(
              paymentData
            ),
        }
      );
  };


/**
 * Convert Cashfree payment method
 * into PHYVERR PaymentMethod enum.
 */
const mapPaymentMethod = (
  paymentData
) => {

  const group =
    paymentData?.payment_group
      ?.toUpperCase();


  switch (group) {

    case "UPI":
      return "UPI";

    case "CREDIT_CARD":
    case "DEBIT_CARD":
    case "CARD":
      return "CARD";

    case "NET_BANKING":
      return "NET_BANKING";

    case "WALLET":
      return "WALLET";

    case "BANK_TRANSFER":
      return "BANK_TRANSFER";

    default:
      return "OTHER";
  }
};


/**
 * Get Cashfree payments
 */
export const getGatewayPayments =
  async ({
    userId,
    paymentId,
  }) => {

    const payment =
      await paymentRepository
        .findPaymentById(
          paymentId
        );


    if (!payment) {
      throw new Error(
        "Payment not found"
      );
    }


    if (
      payment.userId !== userId
    ) {
      throw new Error(
        "Unauthorized"
      );
    }


    if (
      !payment.gatewayOrderId
    ) {
      throw new Error(
        "Gateway order not found"
      );
    }


    return getCashfreePayments(
      payment.gatewayOrderId
    );
  };

  /**
 * Verify payment directly with Cashfree
 */
export const verifyPaymentWithGateway = async ({
  userId,
  paymentId,
}) => {
  const payment =
    await paymentRepository.findPaymentById(
      paymentId
    );

  if (!payment) {
    throw new Error("Payment not found");
  }

  if (payment.userId !== userId) {
    throw new Error(
      "You are not authorized to verify this payment"
    );
  }

  if (
    payment.gateway !== "CASHFREE" ||
    !payment.gatewayOrderId
  ) {
    throw new Error(
      "Cashfree payment information not found"
    );
  }

  /**
   * Get latest order status from Cashfree
   */
  const cashfreeOrder =
    await getCashfreeOrder(
      payment.gatewayOrderId
    );

  /**
   * Get payment transactions
   */
  const cashfreePayments =
    await getCashfreePayments(
      payment.gatewayOrderId
    );

  /**
   * Find successful transaction
   */
  const successfulTransaction =
    Array.isArray(cashfreePayments)
      ? cashfreePayments.find(
          (item) =>
            item.payment_status === "SUCCESS"
        )
      : null;

  /**
   * Synchronize local payment
   */
  if (successfulTransaction) {
    const updatedPayment =
      await updatePaymentSuccess({
        gatewayOrderId:
          payment.gatewayOrderId,

        gatewayPaymentId:
          successfulTransaction.cf_payment_id,

        method:
          mapPaymentMethod(
            successfulTransaction
          ),
      });

    return {
      payment: updatedPayment,

      gateway: {
        orderStatus:
          cashfreeOrder.order_status,

        payments:
          cashfreePayments,
      },
    };
  }

  /**
   * No successful payment yet
   */
  return {
    payment,

    gateway: {
      orderStatus:
        cashfreeOrder.order_status,

      payments:
        cashfreePayments,
    },
  };
};
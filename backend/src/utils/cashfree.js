import crypto from "crypto";
import { cashfreeConfig } from "../config/cashfree.js";


const getHeaders = (idempotencyKey) => ({
  "Content-Type": "application/json",

  "x-client-id":
    cashfreeConfig.clientId,

  "x-client-secret":
    cashfreeConfig.clientSecret,

  "x-api-version":
    cashfreeConfig.apiVersion,

  ...(idempotencyKey
    ? {
        "x-idempotency-key":
          idempotencyKey,
      }
    : {}),
});


/**
 * Create Cashfree order
 */
export const createCashfreeOrder = async ({
  orderId,
  amount,
  currency,
  customerId,
  customerName,
  customerEmail,
  customerPhone,
  idempotencyKey,
}) => {
  const response = await fetch(
    `${cashfreeConfig.baseUrl}/pg/orders`,
    {
      method: "POST",

      headers: getHeaders(
        idempotencyKey
      ),

      body: JSON.stringify({
        order_id: orderId,

        order_amount: Number(amount),

        order_currency:
          currency || "INR",

        customer_details: {
          customer_id: customerId,

          customer_name:
            customerName,

          customer_email:
            customerEmail,

          customer_phone:
            customerPhone,
        },

        order_meta: {
          return_url:
            `${cashfreeConfig.returnUrl}?order_id=${orderId}`,

          notify_url:
            cashfreeConfig.notifyUrl,
        },
      }),
    }
  );


  const data =
    await response.json();


  if (!response.ok) {
    const error = new Error(
      data?.message ||
      data?.message ||
      "Cashfree order creation failed"
    );

    error.statusCode =
      response.status;

    error.cashfreeResponse = data;

    throw error;
  }


  return data;
};


/**
 * Get Cashfree order
 */
export const getCashfreeOrder = async (
  orderId
) => {
  const response = await fetch(
    `${cashfreeConfig.baseUrl}/pg/orders/${orderId}`,
    {
      method: "GET",

      headers: getHeaders(),
    }
  );


  const data =
    await response.json();


  if (!response.ok) {
    const error = new Error(
      data?.message ||
      "Unable to fetch Cashfree order"
    );

    error.statusCode =
      response.status;

    error.cashfreeResponse = data;

    throw error;
  }


  return data;
};


/**
 * Get Cashfree payments
 */
export const getCashfreePayments = async (
  orderId
) => {
  const response = await fetch(
    `${cashfreeConfig.baseUrl}/pg/orders/${orderId}/payments`,
    {
      method: "GET",

      headers: getHeaders(),
    }
  );


  const data =
    await response.json();


  if (!response.ok) {
    const error = new Error(
      data?.message ||
      "Unable to fetch Cashfree payments"
    );

    error.statusCode =
      response.status;

    error.cashfreeResponse = data;

    throw error;
  }


  return data;
};


/**
 * Verify Cashfree webhook signature
 */
export const verifyCashfreeWebhookSignature = ({
  signature,
  timestamp,
  rawBody,
}) => {
  if (
    !signature ||
    !timestamp ||
    !rawBody
  ) {
    return false;
  }


  const signedPayload =
    `${timestamp}${rawBody}`;


  const expectedSignature =
    crypto
      .createHmac(
        "sha256",
        cashfreeConfig.clientSecret
      )
      .update(signedPayload)
      .digest("base64");


  const expectedBuffer =
    Buffer.from(
      expectedSignature,
      "utf8"
    );

  const receivedBuffer =
    Buffer.from(
      signature,
      "utf8"
    );


  if (
    expectedBuffer.length !==
    receivedBuffer.length
  ) {
    return false;
  }


  return crypto.timingSafeEqual(
    expectedBuffer,
    receivedBuffer
  );
};
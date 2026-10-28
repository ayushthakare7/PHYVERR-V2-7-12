import * as paymentService
  from "../services/payment.service.js";

import {
  verifyCashfreeWebhookSignature,
} from "../utils/cashfree.js";


/**
 * Create order payment
 */
export const createOrderPayment =
  async (req, res) => {

    try {

      const {
        orderId,
      } = req.params;


      const {
        idempotencyKey,
      } = req.body;


      const result =
        await paymentService
          .createOrderPayment({
            userId:
              req.user.id,

            orderId,

            idempotencyKey,
          });


      return res.status(201).json({
        success: true,

        message:
          "Payment order created successfully",

        data:
          result,
      });

    } catch (error) {

      console.error(
        "Create payment error:",
        error
      );


      return res.status(
        error.statusCode || 400
      ).json({
        success: false,

        message:
          error.message ||
          "Unable to create payment order",
      });
    }
  };


/**
 * Get payment
 */
export const getPayment =
  async (req, res) => {

    try {

      const {
        paymentId,
      } = req.params;


      const result =
        await paymentService
          .getPaymentStatus({
            userId:
              req.user.id,

            paymentId,
          });


      return res.status(200).json({
        success: true,

        data:
          result,
      });

    } catch (error) {

      return res.status(400).json({
        success: false,

        message:
          error.message ||
          "Unable to get payment",
      });
    }
  };


/**
 * Cashfree webhook
 */
export const cashfreeWebhook =
  async (req, res) => {

    try {

      const signature =
        req.headers[
          "x-webhook-signature"
        ];

      const timestamp =
        req.headers[
          "x-webhook-timestamp"
        ];


      const rawBody =
        req.rawBody;


      const isValid =
        verifyCashfreeWebhookSignature({
          signature,

          timestamp,

          rawBody,
        });


      if (!isValid) {

        return res.status(401).json({
          success: false,

          message:
            "Invalid webhook signature",
        });
      }


      const payload =
        JSON.parse(rawBody);


      await paymentService
        .processCashfreeWebhook(
          payload
        );


      return res.status(200).json({
        success: true,
      });

    } catch (error) {

      console.error(
        "Cashfree webhook error:",
        error
      );


      /**
       * Return 200 only for a successfully
       * processed webhook.
       */
      return res.status(400).json({
        success: false,

        message:
          error.message ||
          "Webhook processing failed",
      });
    }
  };

  /**
 * Verify payment with Cashfree
 */
export const verifyPayment =
  async (req, res) => {
    try {
      const {
        paymentId,
      } = req.params;

      const result =
        await paymentService
          .verifyPaymentWithGateway({
            userId:
              req.user.id,

            paymentId,
          });

      return res.status(200).json({
        success: true,

        message:
          "Payment verified successfully",

        data: result,
      });

    } catch (error) {
      console.error(
        "Payment verification error:",
        error
      );

      return res.status(
        error.statusCode || 400
      ).json({
        success: false,

        message:
          error.message ||
          "Unable to verify payment",
      });
    }
  };